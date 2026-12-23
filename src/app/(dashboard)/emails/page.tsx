import type { Metadata } from "next";
import { Suspense } from "react";
import { PageContainer } from "@/components/layout/PageContainer";
import { DisposableEmailsView } from "@/features/emails";

export const metadata: Metadata = {
  title: "Disposable Emails | Korak Digitals",
  description:
    "Allocate instant temporary email addresses for website and app OTP verification.",
};

export default function DisposableEmailsPage() {
  return (
    <PageContainer className="py-4 sm:py-8">
      <Suspense fallback={null}>
        <DisposableEmailsView />
      </Suspense>
    </PageContainer>
  );
}
