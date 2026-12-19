import type { Metadata } from "next";
import { Suspense } from "react";
import { PageContainer } from "@/components/layout/PageContainer";
import { Skeleton } from "@/components/ui/skeleton";
import { VirtualNumbersView } from "@/features/virtual-numbers";

export const metadata: Metadata = {
  title: "Virtual Numbers",
  description:
    "Purchase instant temporary virtual numbers for SMS OTP verification across global platforms.",
};

export default function VirtualNumbersPage() {
  return (
    <PageContainer>
      <Suspense
        fallback={
          <div className="space-y-4">
            <Skeleton className="h-12 w-full rounded-[10px]" />
            <Skeleton className="h-72 w-full rounded-[10px]" />
          </div>
        }
      >
        <VirtualNumbersView />
      </Suspense>
    </PageContainer>
  );
}
