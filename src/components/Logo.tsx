/** Logo REC : point rouge qui clignote + UTUZIC en police machine à écrire. */
export function Logo({ size = "md", rec = false }: { size?: "sm" | "md" | "lg"; rec?: boolean }) {
  const text = { sm: "text-xl", md: "text-2xl", lg: "text-[44px]" }[size];
  const dot = { sm: "size-2.5", md: "size-3", lg: "size-5" }[size];
  return (
    <span className={`inline-flex items-center gap-2 font-mono font-bold leading-none text-white ${text}`}>
      <span aria-hidden="true" className={`rec-dot rounded-full bg-rec ${dot}`} />
      <span>UTUZIC</span>
      {rec && <span className="self-end text-[13px] font-normal text-soft">REC</span>}
    </span>
  );
}
