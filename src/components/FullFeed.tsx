"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { categoryLabel, type Post } from "@/lib/types";
import { Avatar } from "./Avatar";
import { useDemoFollows } from "./demo-store";
import { FollowButton } from "./FollowButton";
import { PostActions } from "./PostActions";
import { ProBadge } from "./ProBadge";

type Tab = "abonnements" | "pour-toi" | "en-feu";
const TABS: { key: Tab; label: string }[] = [
  { key: "abonnements", label: "Abonnements" },
  { key: "pour-toi", label: "Pour toi" },
  { key: "en-feu", label: "En feu" },
];

type Props = {
  pourToi: Post[];
  enFeu: { post: Post; rank: number }[];
  /** En démo : toutes les publications, filtrées ici selon les abonnements gardés dans le téléphone. */
  abonnements: Post[];
  likedIds: string[];
  repostedIds: string[];
  followedIds: string[];
  viewerId: string | null;
  demo: boolean;
  signedIn: boolean;
};

/** Accueil façon TikTok : une publication par écran, on glisse vers le haut pour passer à la suivante. */
export function FullFeed({ pourToi, enFeu, abonnements, likedIds, repostedIds, followedIds, viewerId, demo, signedIn }: Props) {
  const [tab, setTab] = useState<Tab>("pour-toi");
  const [soundOn, setSoundOn] = useState(false);
  const demoFollows = useDemoFollows();
  const scroller = useRef<HTMLDivElement>(null);

  const followed = new Set(demo ? Object.keys(demoFollows) : followedIds);
  const liked = new Set(likedIds);
  const reposted = new Set(repostedIds);
  const heat = new Map(enFeu.slice(0, 10).map((t) => [t.post.id, t.rank]));

  const posts =
    tab === "en-feu" ? enFeu.map((t) => t.post) : tab === "abonnements" ? abonnements.filter((p) => followed.has(p.author.id)) : pourToi;

  function choose(t: Tab) {
    setTab(t);
    scroller.current?.scrollTo({ top: 0 });
  }

  return (
    <div className="fixed inset-x-0 top-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-10 bg-black">
      <nav aria-label="Fils" className="absolute inset-x-0 top-0 z-20 flex justify-center gap-5 bg-gradient-to-b from-black/70 to-transparent px-4 pb-6 pt-[max(0.75rem,env(safe-area-inset-top))]">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => choose(t.key)}
            aria-current={tab === t.key ? "true" : undefined}
            className={`relative min-h-10 text-[15px] font-semibold [filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.8))] ${tab === t.key ? "text-white" : "text-white/60"}`}
          >
            {t.key === "en-feu" ? "🔥 En feu" : t.label}
            {tab === t.key && <span aria-hidden="true" className="absolute inset-x-2 -bottom-0.5 h-[3px] rounded-full bg-white" />}
          </button>
        ))}
      </nav>

      <div ref={scroller} className="h-full snap-y snap-mandatory overflow-y-auto overscroll-contain [scrollbar-width:none]">
        {posts.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-8 text-center">
            <p className="font-display text-xl font-bold text-white">
              {tab === "abonnements" ? "Tu ne suis encore personne" : "Rien ici pour l'instant"}
            </p>
            <p className="text-sm text-white/70">
              {tab === "abonnements" ? "Suis des artistes depuis « Pour toi » : leurs prises arriveront ici." : "Les premières prises arrivent bientôt."}
            </p>
            {tab === "abonnements" && (
              <button type="button" onClick={() => choose("pour-toi")} className="grad-blue mt-2 min-h-11 rounded-2xl px-5 font-semibold text-white">
                Voir « Pour toi »
              </button>
            )}
          </div>
        ) : (
          posts.map((p) => (
            <Slide
              key={`${tab}-${p.id}`}
              post={p}
              heatRank={heat.get(p.id)}
              following={followed.has(p.author.id)}
              liked={liked.has(p.id)}
              reposted={reposted.has(p.id)}
              viewerId={viewerId}
              demo={demo}
              signedIn={signedIn}
              soundOn={soundOn}
              onSound={() => setSoundOn(true)}
              onMute={() => setSoundOn(false)}
            />
          ))
        )}
      </div>
    </div>
  );
}

function Slide({
  post, heatRank, following, liked, reposted, viewerId, demo, signedIn, soundOn, onSound, onMute,
}: {
  post: Post;
  heatRank?: number;
  following: boolean;
  liked: boolean;
  reposted: boolean;
  viewerId: string | null;
  demo: boolean;
  signedIn: boolean;
  soundOn: boolean;
  onSound: () => void;
  onMute: () => void;
}) {
  const box = useRef<HTMLElement>(null);
  const media = useRef<HTMLVideoElement & HTMLAudioElement>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(true);
  const [more, setMore] = useState(false);
  const [hearts, setHearts] = useState<{ id: number; x: number; y: number }[]>([]);
  const lastTap = useRef(0);
  const single = useRef<number | undefined>(undefined);
  const a = post.author;
  const playable = (post.kind === "video" || post.kind === "audio") && post.fileUrl;

  // Lecture automatique quand la publication occupe l'écran, pause quand on passe à la suivante.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting && e.intersectionRatio > 0.6), { threshold: [0, 0.6, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const m = media.current;
    if (!m) return;
    if (!visible) {
      m.pause();
      return;
    }
    // Un son seul ne démarre qu'une fois le son activé ; une vidéo démarre muette, comme sur TikTok.
    if (post.kind === "audio" && !soundOn) return;
    m.muted = !soundOn;
    void m.play().catch(() => setPaused(true));
  }, [visible, soundOn, post.kind]);

  // Comme sur TikTok : un appui met en pause (ou relance), deux appuis rapides = j'aime avec un cœur.
  // Le navigateur exige un premier appui pour avoir le son : ce premier appui active le son.
  function tap(e: React.MouseEvent) {
    const now = Date.now();
    const r = e.currentTarget.getBoundingClientRect();
    if (now - lastTap.current < 300) {
      window.clearTimeout(single.current);
      lastTap.current = 0;
      const id = now;
      setHearts((h) => [...h, { id, x: e.clientX - r.left, y: e.clientY - r.top }]);
      window.setTimeout(() => setHearts((h) => h.filter((x) => x.id !== id)), 900);
      window.dispatchEvent(new CustomEvent("utuzic:like", { detail: post.id }));
      return;
    }
    lastTap.current = now;
    const m = media.current;
    if (!m) return;
    if (!soundOn) {
      // Le son doit être activé pendant l'appui lui-même, sinon le téléphone le bloque.
      onSound();
      m.muted = false;
      void m.play().catch(() => setPaused(true));
      return;
    }
    single.current = window.setTimeout(() => {
      if (m.paused) void m.play().catch(() => setPaused(true));
      else m.pause();
    }, 260);
  }

  return (
    <article
      ref={box}
      aria-label={`${post.title}, par ${a.displayName}`}
      className="relative h-full snap-start snap-always overflow-hidden"
      data-work-id={post.id}
      data-work-kind={post.kind}
    >
      {/* Le média */}
      <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(120%_80%_at_50%_30%,#2a0f4d,#07060b_70%)]">
        {post.kind === "video" && post.fileUrl && (
          <video
            ref={media}
            src={`${post.fileUrl}#t=0.1`}
            playsInline
            loop
            muted
            preload="metadata"
            onPlay={() => setPaused(false)}
            onPause={() => setPaused(true)}
            className="h-full w-full object-contain"
          />
        )}
        {post.kind === "audio" && (
          <div className="flex w-[78%] max-w-sm flex-col items-center gap-5">
            <div className={`grad-red flex aspect-square w-full items-end rounded-3xl p-5 shadow-[0_30px_80px_-20px_rgba(224,22,79,0.6)] ${!paused ? "animate-[pulse_2.4s_ease-in-out_infinite]" : ""}`}>
              <span className="font-display text-2xl font-bold leading-tight text-white">{post.title}</span>
            </div>
            {post.fileUrl && (
              <audio ref={media} src={post.fileUrl} loop preload="none" onPlay={() => setPaused(false)} onPause={() => setPaused(true)} />
            )}
          </div>
        )}
        {post.kind === "image" && post.fileUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.fileUrl} alt={post.title} className="max-h-full w-full object-contain" />
        )}
        {!post.fileUrl && post.kind !== "audio" && (
          <span className="px-8 text-center font-display text-2xl font-bold text-white">{post.title}</span>
        )}
      </div>

      {/* Toucher l'écran : un appui pause / reprise, deux appuis j'aime */}
      <button
          type="button"
          onClick={tap}
          aria-label={!playable ? "Deux appuis pour aimer" : !soundOn ? "Activer le son" : paused ? "Lire" : "Mettre en pause"}
          className="absolute inset-0 z-[1] flex items-center justify-center"
        >
          {playable && soundOn && paused && (
            <span aria-hidden="true" className="flex size-20 items-center justify-center rounded-full bg-black/40 backdrop-blur">
              <svg width="30" height="30" viewBox="0 0 16 16" fill="#fff"><path d="M4 2.5v11l9.5-5.5z" /></svg>
            </span>
          )}
          {hearts.map((h) => (
            <svg
              key={h.id}
              aria-hidden="true"
              width="96"
              height="96"
              viewBox="0 0 24 24"
              fill="#ff1414"
              className="pointer-events-none absolute animate-[heartpop_0.9s_ease-out_forwards]"
              style={{ left: h.x - 48, top: h.y - 48 }}
            >
              <path d="M12 20s-7-4.4-9.2-8.6C1.2 8.2 3 4.5 6.6 4.5c2.1 0 3.5 1.2 4.4 2.6.9-1.4 2.3-2.6 4.4-2.6 3.6 0 5.4 3.7 3.8 6.9C19 15.6 12 20 12 20z" />
            </svg>
          ))}
        </button>
      {playable && !soundOn && (
        <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-20 z-[2] -translate-x-1/2 whitespace-nowrap rounded-full bg-black/55 px-3.5 py-1.5 text-[13px] font-semibold text-white backdrop-blur">
          🔇 Touche pour le son
        </span>
      )}
      {playable && soundOn && (
        <button
          type="button"
          onClick={onMute}
          aria-label="Couper le son"
          className="absolute left-3 top-16 z-[2] flex size-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M11 5L6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
          </svg>
        </button>
      )}

      {/* Bas de l'écran : qui, quoi */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] bg-gradient-to-t from-black/85 via-black/40 to-transparent pb-4 pl-4 pr-20 pt-24">
        <div className="pointer-events-auto flex flex-col gap-1.5 text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.6)]">
          {heatRank && (
            <Link href="/en-feu" className="self-start rounded-full bg-gradient-to-r from-blood to-[#ff6a3d] px-2.5 py-1 text-[11px] font-bold [text-shadow:none]">
              🔥 En feu · n°{heatRank} cette semaine
            </Link>
          )}
          <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <Link href={`/c/${a.handle}`} className="break-words text-[17px] font-bold leading-tight">{a.displayName}</Link>
            <ProBadge pro={a.isPro} />
          </span>
          <span className="text-xs text-white/75">{categoryLabel(a.category)} · {a.city}</span>
          {post.kind !== "audio" && <span className="text-[15px] font-semibold leading-snug">{post.title}</span>}
          {post.caption && (
            <button type="button" onClick={() => setMore(!more)} className={`text-left text-sm leading-snug text-white/90 ${more ? "" : "line-clamp-2"}`}>
              {post.caption}
            </button>
          )}
          <span className="flex flex-wrap gap-x-2 gap-y-0.5 text-[13px] font-semibold">
            {post.genre && <Link href={`/decouvrir?style=${encodeURIComponent(post.genre)}`}>#{post.genre}</Link>}
            {post.credits.map((c) => (
              <Link key={`${c.role}-${c.handle}`} href={`/c/${c.handle}`} className="text-white/85">
                {c.role} @{c.handle}
              </Link>
            ))}
          </span>
          {post.source && (
            <a href={post.source.url} target="_blank" rel="noopener noreferrer" className="line-clamp-1 text-[11px] text-white/65">
              ♪ {post.source.label}
            </a>
          )}
        </div>
      </div>

      {/* Colonne de droite, façon TikTok */}
      <div className="absolute bottom-4 right-2 z-[3] flex flex-col items-center gap-4">
        <div className="relative mb-2">
          <Link href={`/c/${a.handle}`} aria-label={`Profil de ${a.displayName}`} className="block rounded-full border-2 border-white">
            <Avatar name={a.displayName} url={a.avatarUrl} size={48} />
          </Link>
          {a.id !== viewerId && (
            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2">
              <FollowButton mini creatorId={a.id} creatorName={a.displayName} followersCount={a.followersCount} initialFollowing={following} demo={demo} />
            </div>
          )}
        </div>
        <PostActions
          variant="rail"
          postId={post.id}
          shareUrl={`/c/${a.handle}#post-${post.id}`}
          title={post.title}
          likeCount={post.likeCount}
          initialLiked={liked}
          repostCount={post.repostCount}
          initialReposted={reposted}
          canRepost={a.id !== viewerId}
          comments={post.comments}
          demo={demo}
          signedIn={signedIn}
        />
      </div>
    </article>
  );
}
