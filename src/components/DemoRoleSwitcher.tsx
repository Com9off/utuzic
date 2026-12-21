"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { setDemoRole } from "@/app/actions";
import { DEMO_ROLES, type DemoRole } from "@/lib/demo-role";

/** Démo : essayer l'appli avec chaque type de compte. */
export function DemoRoleSwitcher({ current }: { current: DemoRole }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  function choose(role: DemoRole) {
    start(async () => {
      await setDemoRole(role);
      router.refresh();
    });
  }
  return (
    <fieldset className={`rounded-2xl border border-dashed border-neon/50 p-3 ${pending ? "opacity-60" : ""}`}>
      <legend className="px-1 text-[11px] font-semibold uppercase tracking-wider text-neon">Démo · essayer en tant que</legend>
      <div className="grid grid-cols-4 gap-1.5">
        {DEMO_ROLES.map((r) => (
          <button
            key={r.key}
            type="button"
            onClick={() => choose(r.key)}
            aria-pressed={current === r.key}
            className={`flex min-h-14 flex-col items-center justify-center rounded-xl px-1 text-center ${
              current === r.key ? "bg-purple text-white" : "bg-surface text-ink"
            }`}
          >
            <span className="text-[12px] font-bold leading-tight">{r.label}</span>
            <span className={`text-[9.5px] leading-tight ${current === r.key ? "text-white/80" : "text-mute"}`}>{r.hint}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}
