"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { addComment, toggleLike, togglePlaylist, toggleRepost } from "@/app/actions";
import type { Comment } from "@/lib/types";
import { readDemo, useDemo, writeDemo } from "./demo-store";
import { dropFromQueue } from "./playlist-player";
import { ReportButton } from "./ReportButton";

type Props = {
  postId: string;
  shareUrl: string;
  title: string;
  likeCount: number;
  initialLiked: boolean;
  repostCount: number;
  initialReposted: boolean;
  canRepost: boolean;
  comments: Comment[];
  demo: boolean;
  signedIn: boolean;
  /** Son ou vidéo : peut aller dans « Ma playlist ». */
  playable?: boolean;
  initialInPlaylist?: boolean;
  /** « rail » : colonne d'icônes à droite de la vidéo, façon TikTok, commentaires en panneau. */
  variant?: "row" | "rail";
};

const NONE_BOOL: Record<string, boolean> = {};
const NO_IDS: string[] = [];
const NONE_COMMENTS: Record<string, Comment[]> = {};

export function PostActions({
  postId, shareUrl, title, likeCount, initialLiked, repostCount, initialReposted, canRepost, comments, demo, signedIn, variant = "row", playable = false, initialInPlaylist = false,
}: Props) {
  const router = useRouter();
  const demoLikes = useDemo("likes", NONE_BOOL);
  const demoPlaylist = useDemo("playlist", NO_IDS);
  const [serverInPlaylist, setServerInPlaylist] = useState(initialInPlaylist);
  const demoReposts = useDemo("reposts", NONE_BOOL);
  const demoComments = useDemo("comments", NONE_COMMENTS);
  const [serverLiked, setServerLiked] = useState(initialLiked);
  const [serverReposted, setServerReposted] = useState(initialReposted);
  const [extraComments, setExtraComments] = useState<Comment[]>([]);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();

  const liked = demo ? Boolean(demoLikes[postId]) : serverLiked;
  const saved = demo ? demoPlaylist.includes(postId) : serverInPlaylist;
  const allComments = [...comments, ...(demo ? demoComments[postId] ?? [] : extraComments)];
  const likes = likeCount + (liked && !initialLiked ? 1 : 0) - (!liked && initialLiked ? 1 : 0);
  const reposted = demo ? Boolean(demoReposts[postId]) : serverReposted;
  const reposts = repostCount + (reposted && !initialReposted ? 1 : 0) - (!reposted && initialReposted ? 1 : 0);
  const canAct = demo || signedIn;

  function like() {
    if (demo) {
      const all = readDemo("likes", NONE_BOOL);
      writeDemo("likes", { ...all, [postId]: !all[postId] });
      return;
    }
    setServerLiked(!serverLiked);
    start(async () => setServerLiked((await toggleLike(postId)).liked));
  }

  function repost() {
    if (demo) {
      const all = readDemo("reposts", NONE_BOOL);
      writeDemo("reposts", { ...all, [postId]: !all[postId] });
      return;
    }
    setServerReposted(!serverReposted);
    start(async () => setServerReposted((await toggleRepost(postId)).reposted));
  }

  function save() {
    if (saved) dropFromQueue(postId);
    if (demo) {
      const all = readDemo("playlist", NO_IDS);
      writeDemo("playlist", all.includes(postId) ? all.filter((id) => id !== postId) : [...all, postId]);
      return;
    }
    if (!signedIn) {
      router.push("/connexion");
      return;
    }
    setServerInPlaylist(!serverInPlaylist);
    start(async () => setServerInPlaylist((await togglePlaylist(postId)).inPlaylist));
  }

  const [shareOpen, setShareOpen] = useState(false);

  function absoluteUrl() {
    return new URL(shareUrl, window.location.origin).toString();
  }

  async function copyLink() {
    await navigator.clipboard?.writeText(absoluteUrl()).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  /** Feuille de partage du téléphone (Instagram, Snapchat, TikTok… selon les applis installées). */
  async function nativeShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title: `${title} sur UTUZIC`, url: absoluteUrl() });
      } catch {
        // partage annulé
      }
      return;
    }
    await copyLink();
  }

  function send(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setText("");
    if (demo) {
      const all = readDemo("comments", NONE_COMMENTS);
      const c: Comment = { id: `local-${Date.now()}`, authorHandle: null, authorName: "Toi", body, createdAt: new Date().toISOString() };
      writeDemo("comments", { ...all, [postId]: [...(all[postId] ?? []), c] });
      return;
    }
    start(async () => {
      const c = await addComment(postId, body);
      if (c) setExtraComments((prev) => [...prev, c]);
    });
  }

  const btn = "inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2 text-sm";

  // Double appui sur la vidéo (fil plein écran) : j'aime, jamais « je n'aime plus », comme sur TikTok.
  useEffect(() => {
    if (variant !== "rail") return;
    function onLike(e: Event) {
      if ((e as CustomEvent<string>).detail !== postId || liked || !canAct) return;
      like();
    }
    window.addEventListener("utuzic:like", onLike);
    return () => window.removeEventListener("utuzic:like", onLike);
  });

  function shareSheet() {
    const text = `${title} sur UTUZIC`;
    const enc = (v: string) => encodeURIComponent(v);
    const targets: { label: string; color: string; glyph: string; dark?: boolean; href: (url: string) => string }[] = [
      { label: "WhatsApp", color: "#25D366", href: (url) => `https://wa.me/?text=${enc(`${text} ${url}`)}`, glyph: "W" },
      { label: "Snapchat", color: "#FFFC00", href: (url) => `https://www.snapchat.com/scan?attachmentUrl=${enc(url)}`, glyph: "S", dark: true },
      { label: "X", color: "#000", href: (url) => `https://x.com/intent/post?text=${enc(text)}&url=${enc(url)}`, glyph: "X" },
      { label: "Facebook", color: "#1877F2", href: (url) => `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`, glyph: "f" },
      { label: "Telegram", color: "#229ED9", href: (url) => `https://t.me/share/url?url=${enc(url)}&text=${enc(text)}`, glyph: "T" },
      { label: "SMS", color: "#34C759", href: (url) => `sms:?&body=${enc(`${text} ${url}`)}`, glyph: "✉" },
    ];
    const tile = "flex flex-col items-center gap-1.5 text-[11px] text-soft";
    const round = "flex size-13 items-center justify-center rounded-full text-lg font-bold";
    return (
      <CommentSheet open={shareOpen} onClose={() => setShareOpen(false)} title="Partager">
        {canRepost && (
          canAct ? (
            <button
              type="button"
              onClick={repost}
              aria-pressed={reposted}
              className={`flex min-h-14 items-center gap-3 rounded-2xl px-4 text-left ${reposted ? "bg-purple/20 text-neon" : "bg-surface-2 text-ink"}`}
            >
              <RepostIcon size={24} />
              <span className="flex-1">
                <span className="block text-sm font-bold">{reposted ? "Republié sur ton profil" : "Republier"}</span>
                <span className="block text-xs text-soft">{reposted ? "Appuie pour annuler" : "Tes abonnés le verront dans leur fil"}</span>
              </span>
              <span className="text-xs text-mute">{compactCount(reposts)}</span>
            </button>
          ) : (
            <Link href="/connexion" className="flex min-h-14 items-center gap-3 rounded-2xl bg-surface-2 px-4 text-sm font-bold">
              <RepostIcon size={24} /> Republier (connexion)
            </Link>
          )
        )}
        <p className="text-xs font-semibold uppercase tracking-wide text-mute">Envoyer sur</p>
        <ul className="-mx-5 flex gap-4 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
          <li>
            <button type="button" onClick={copyLink} className={tile}>
              <span className={`${round} bg-ink text-night`}>🔗</span>
              {copied ? "Copié ✓" : "Copier le lien"}
            </button>
          </li>
          <li>
            <button type="button" onClick={nativeShare} className={tile}>
              <span className={`${round} bg-gradient-to-tr from-[#feda75] via-[#d62976] to-[#4f5bd5] text-white`}>◎</span>
              Instagram
            </button>
          </li>
          {targets.map((t) => (
            <li key={t.label}>
              <button
                type="button"
                onClick={() => {
                  const href = t.href(absoluteUrl());
                  if (href.startsWith("sms:")) window.location.href = href;
                  else window.open(href, "_blank", "noopener,noreferrer");
                }}
                className={tile}
              >
                <span className={`${round} ${t.dark ? "text-black" : "text-white"}`} style={{ background: t.color }}>{t.glyph}</span>
                {t.label}
              </button>
            </li>
          ))}
          <li>
            <button type="button" onClick={nativeShare} className={tile}>
              <span className={`${round} bg-surface-2 text-ink`}>⋯</span>
              Autres
            </button>
          </li>
        </ul>
        <div className="border-t border-line pt-1">
          <ReportButton target="work" targetId={postId} label="cette publication" demo={demo} signedIn={signedIn} asRow />
        </div>
      </CommentSheet>
    );
  }

  if (variant === "rail") {
    const base = "flex flex-col items-center gap-0.5 text-[12px] font-semibold [filter:drop-shadow(0_1px_3px_rgba(0,0,0,0.7))]";
    const rail = `${base} text-white`;
    const heart = (
      <svg width="32" height="32" viewBox="0 0 24 24" fill={liked ? "currentColor" : "rgba(255,255,255,0.12)"} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 20s-7-4.4-9.2-8.6C1.2 8.2 3 4.5 6.6 4.5c2.1 0 3.5 1.2 4.4 2.6.9-1.4 2.3-2.6 4.4-2.6 3.6 0 5.4 3.7 3.8 6.9C19 15.6 12 20 12 20z" />
      </svg>
    );
    return (
      <div className="flex flex-col items-center gap-4">
        {canAct ? (
          <button type="button" onClick={like} aria-pressed={liked} aria-label={liked ? "Je n'aime plus" : "J'aime"} className={`${base} ${liked ? "text-rec" : "text-white"}`}>
            {heart}
            <span className="text-white">{compactCount(likes)}</span>
          </button>
        ) : (
          <Link href="/connexion" aria-label="Se connecter pour aimer" className={rail}>{heart}<span>{compactCount(likes)}</span></Link>
        )}
        <button type="button" onClick={() => setOpen(true)} aria-label={`Commentaires (${allComments.length})`} className={rail}>
          <svg width="30" height="30" viewBox="0 0 24 24" fill="rgba(255,255,255,0.12)" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 5h16v11H9l-5 4z" />
          </svg>
          <span>{compactCount(allComments.length)}</span>
        </button>
        {playable && (
          <button type="button" onClick={save} aria-pressed={saved} aria-label={saved ? "Retirer de ma playlist" : "Ajouter à ma playlist"} className={`${base} ${saved ? "text-neon" : "text-white"}`}>
            <PlaylistIcon size={30} added={saved} />
            <span className="text-white">Playlist</span>
          </button>
        )}
        <button type="button" onClick={() => setShareOpen(true)} aria-label="Partager ou republier" className={`${base} ${reposted ? "text-neon" : "text-white"}`}>
          <ShareIcon size={30} />
          <span className="text-white">{reposts > 0 ? compactCount(reposts) : "Partager"}</span>
        </button>
        {shareSheet()}
        <CommentSheet open={open} onClose={() => setOpen(false)} count={allComments.length}>
          {commentsPanel()}
        </CommentSheet>
      </div>
    );
  }

  function commentsPanel() {
    return (
      <>
        {allComments.length === 0 && <p className="text-[13px] text-mute">Sois le premier à commenter.</p>}
        <ul className="flex flex-col gap-2.5">
          {allComments.map((c) => (
            <li key={c.id} className="text-sm leading-snug">
              {c.authorHandle ? (
                <Link href={`/c/${c.authorHandle}`} className="font-semibold">{c.authorName}</Link>
              ) : (
                <span className="font-semibold">{c.authorName}</span>
              )}{" "}
              <span className="text-soft">{c.body}</span>
            </li>
          ))}
        </ul>
        {canAct ? (
          <form onSubmit={send} className="flex gap-2">
            <label htmlFor={`cs-${postId}`} className="sr-only">Ton commentaire</label>
            <input
              id={`cs-${postId}`}
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={500}
              placeholder="Ajoute un commentaire…"
              className="min-h-11 min-w-0 flex-1 rounded-2xl border border-line-strong bg-night px-3.5 text-sm"
            />
            <button type="submit" disabled={pending || !text.trim()} className="grad-blue min-h-11 shrink-0 rounded-2xl px-4 text-sm font-semibold text-white disabled:opacity-50">
              Publier
            </button>
          </form>
        ) : (
          <Link href="/connexion" className="text-[13px] text-neon">Connecte-toi pour commenter</Link>
        )}
      </>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="-mx-2 flex items-center">
        {canAct ? (
          <button type="button" onClick={like} aria-pressed={liked} aria-label={liked ? "Je n'aime plus" : "J'aime"} className={`${btn} ${liked ? "text-rec" : "text-soft"}`}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill={liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 20s-7-4.4-9.2-8.6C1.2 8.2 3 4.5 6.6 4.5c2.1 0 3.5 1.2 4.4 2.6.9-1.4 2.3-2.6 4.4-2.6 3.6 0 5.4 3.7 3.8 6.9C19 15.6 12 20 12 20z" />
            </svg>
            <span>{likes.toLocaleString("fr-FR")}</span>
          </button>
        ) : (
          <Link href="/connexion" className={`${btn} text-soft`} aria-label="Se connecter pour aimer">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 20s-7-4.4-9.2-8.6C1.2 8.2 3 4.5 6.6 4.5c2.1 0 3.5 1.2 4.4 2.6.9-1.4 2.3-2.6 4.4-2.6 3.6 0 5.4 3.7 3.8 6.9C19 15.6 12 20 12 20z" />
            </svg>
            <span>{likes.toLocaleString("fr-FR")}</span>
          </Link>
        )}
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Commentaires" className={`${btn} text-soft`}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 5h16v11H9l-5 4z" />
          </svg>
          <span>{allComments.length}</span>
        </button>
        <button type="button" onClick={() => setShareOpen(true)} aria-label="Partager ou republier" className={`${btn} ${reposted ? "text-neon" : "text-soft"}`}>
          <ShareIcon size={22} />
          {reposts > 0 && <span>{reposts.toLocaleString("fr-FR")}</span>}
        </button>
        {playable && (
          <button type="button" onClick={save} aria-pressed={saved} aria-label={saved ? "Retirer de ma playlist" : "Ajouter à ma playlist"} className={`${btn} ml-auto ${saved ? "text-neon" : "text-soft"}`}>
            <PlaylistIcon size={22} added={saved} />
          </button>
        )}
      </div>
      {shareSheet()}

      {!open && allComments.length > 0 && (
        <button type="button" onClick={() => setOpen(true)} className="self-start text-left text-[13px] text-soft">
          <span className="font-semibold text-ink">{allComments[allComments.length - 1].authorName}</span> {allComments[allComments.length - 1].body}
          {allComments.length > 1 && <span className="block text-mute">Voir les {allComments.length} commentaires</span>}
        </button>
      )}

      {open && (
        <div className="flex flex-col gap-2.5 border-t border-line pt-3">
          {allComments.length === 0 && <p className="text-[13px] text-mute">Sois le premier à commenter.</p>}
          <ul className="flex flex-col gap-2">
            {allComments.map((c) => (
              <li key={c.id} className="text-[13px] leading-snug">
                {c.authorHandle ? (
                  <Link href={`/c/${c.authorHandle}`} className="font-semibold">{c.authorName}</Link>
                ) : (
                  <span className="font-semibold">{c.authorName}</span>
                )}{" "}
                <span className="text-soft">{c.body}</span>
              </li>
            ))}
          </ul>
          {canAct ? (
            <form onSubmit={send} className="flex gap-2">
              <label htmlFor={`c-${postId}`} className="sr-only">Ton commentaire</label>
              <input
                id={`c-${postId}`}
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={500}
                placeholder="Ajoute un commentaire…"
                className="min-h-11 flex-1 rounded-2xl border border-line-strong bg-night px-3.5 text-sm"
              />
              <button type="submit" disabled={pending || !text.trim()} className="grad-blue min-h-11 rounded-2xl px-4 text-sm font-semibold text-white disabled:opacity-50">
                Publier
              </button>
            </form>
          ) : (
            <Link href="/connexion" className="text-[13px] text-neon">Connecte-toi pour commenter</Link>
          )}
        </div>
      )}
    </div>
  );
}

function compactCount(n: number) {
  if (n < 1000) return String(n);
  return (n / 1000).toLocaleString("fr-FR", { maximumFractionDigits: n < 10_000 ? 1 : 0 }) + "\u00a0k";
}

/** Panneau des commentaires qui monte du bas de l'écran. */
function CommentSheet({ open, onClose, count = 0, title, children }: { open: boolean; onClose: () => void; count?: number; title?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-label={title ?? "Commentaires"}
      className="m-0 mt-auto max-h-[75svh] w-full max-w-none rounded-t-3xl border-t border-line bg-surface p-0 text-ink backdrop:bg-black/50 sm:mx-auto sm:max-w-md"
    >
      <div className="flex flex-col gap-3 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold">{title ?? `${count} commentaire${count > 1 ? "s" : ""}`}</h2>
          <button type="button" onClick={onClose} aria-label="Fermer" className="flex size-10 items-center justify-center rounded-full text-soft">✕</button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

function PlaylistIcon({ size, added }: { size: number; added: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 6h12M3 11h12M3 16h7" />
      {added ? <path d="M14 17l2.5 2.5L21 14" /> : <path d="M18 13v7M14.5 16.5h7" />}
    </svg>
  );
}

function RepostIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17 2l3 3-3 3M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3M20 13v2a4 4 0 0 1-4 4H4" />
    </svg>
  );
}

function ShareIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13.5 4.5v4C7 9 4 13.5 3 19c2.5-3.5 5.8-5 10.5-5v4.2L21 11.3z" />
    </svg>
  );
}
