import { Suspense } from "react";
import { BottomNav } from "@/components/BottomNav";
import { MiniPlayer } from "@/components/MiniPlayer";
import { SinglePlayback } from "@/components/SinglePlayback";
import { ViewCounter } from "@/components/ViewCounter";
import { isDemo } from "@/lib/config";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      {isDemo && (
        <p className="bg-purple/25 px-4 py-1.5 text-center text-xs text-soft">
          Mode démo : créateurs et prix d&apos;exemple
        </p>
      )}
      <SinglePlayback />
      <ViewCounter demo={isDemo} />
      <main className="mx-auto w-full max-w-md px-5 pb-40 pt-5">{children}</main>
      <Suspense>
        <MiniPlayer />
      </Suspense>
      <Suspense>
        <BottomNav />
      </Suspense>
    </>
  );
}
