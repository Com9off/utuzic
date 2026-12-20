const GRADIENTS = ["grad-blue", "grad-red"];

function initials(name: string) {
  const parts = name.replace(/[^\p{L}\p{N} ]/gu, "").trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? parts[0]?.[1] ?? "")).toUpperCase();
}

export function Avatar({ name, url, size = 48 }: { name: string; url?: string | null; size?: number }) {
  const grad = GRADIENTS[[...name].reduce((n, ch) => n + ch.charCodeAt(0), 0) % 2];
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="" width={size} height={size} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />;
  }
  return (
    <span
      aria-hidden="true"
      className={`${grad} inline-flex shrink-0 items-center justify-center rounded-full font-display font-bold text-white`}
      style={{ width: size, height: size, fontSize: size * 0.34 }}
    >
      {initials(name)}
    </span>
  );
}
