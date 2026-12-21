import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/PageContainer";
import { VpnView } from "@/features/vpn";

export const metadata: Metadata = {
  title: "My VPN Orders | Korak Digitals",
  description:
    "View your VPN subscription orders and securely reveal encrypted credentials with audit logging.",
};

export default function VpnLogsPage() {
  return (
    <PageContainer>
      <VpnView initialTab="orders" />
    </PageContainer>
  );
}
