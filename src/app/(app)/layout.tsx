import { Suspense } from "react";
import { BottomNav } from "@/components/BottomNav";
import { isDemo } from "@/lib/config";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      {isDemo && (
        <p className="bg-purple/25 px-4 py-1.5 text-center text-xs text-soft">
          Mode démo : créateurs et prix d&apos;exemple
        </p>
      )}
      <main className="mx-auto w-full max-w-md px-5 pb-28 pt-5">{children}</main>
      <Suspense>
        <BottomNav />
      </Suspense>
    </>
  );
}
