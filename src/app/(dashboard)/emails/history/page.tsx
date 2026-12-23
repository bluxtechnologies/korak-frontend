import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/PageContainer";
import { DisposableEmailsHistoryView } from "@/features/emails";

export const metadata: Metadata = {
  title: "Email Activation History | Korak Digitals",
  description:
    "Review past and active disposable email activations and verification codes.",
};

export default function DisposableEmailsHistoryPage() {
  return (
    <PageContainer className="py-4 sm:py-8">
      <DisposableEmailsHistoryView />
    </PageContainer>
  );
}
