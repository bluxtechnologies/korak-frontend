import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/PageContainer";
import { VpnView } from "@/features/vpn";

export const metadata: Metadata = {
  title: "VPN Subscriptions | Korak Digitals",
  description:
    "Purchase instant VPN subscriptions with encrypted credential delivery or automated email activation.",
};

export default function VpnPage() {
  return (
    <PageContainer>
      <VpnView initialTab="plans" />
    </PageContainer>
  );
}
