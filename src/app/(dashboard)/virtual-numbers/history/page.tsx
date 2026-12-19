import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/PageContainer";
import { VirtualNumbersHistoryView } from "@/features/virtual-numbers";

export const metadata: Metadata = {
  title: "Activation History — Virtual Numbers",
  description:
    "View recent and active virtual number SMS activations and received verification codes.",
};

export default function VirtualNumbersHistoryPage() {
  return (
    <PageContainer>
      <VirtualNumbersHistoryView />
    </PageContainer>
  );
}
