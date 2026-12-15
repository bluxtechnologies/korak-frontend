import type { Metadata } from "next";
import { Suspense } from "react";
import { ConnectionLostView } from "@/components/shared/network";

export const metadata: Metadata = {
  title: "Connection Lost",
  description:
    "Your internet connection appears to be offline or unusually slow. Retry to return to Korak Digitals.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ConnectionLostPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-background flex min-h-screen items-center justify-center p-6">
          <div className="bg-muted/40 h-72 w-full max-w-md animate-pulse rounded-[10px]" />
        </div>
      }
    >
      <ConnectionLostView />
    </Suspense>
  );
}
