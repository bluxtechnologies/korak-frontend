import type { Metadata } from "next";
import { connection } from "next/server";
import { PageContainer } from "@/components/layout/PageContainer";
import {
  getVpnNodes,
  getActiveVpnSubscription,
  getVpnSessionLogs,
} from "@/features/vpn/api";
import { VpnView } from "@/features/vpn";

export const metadata: Metadata = {
  title: "VPN Session Logs & Audit | Korak Digitals",
  description:
    "Review connection sessions, bandwidth usage, and audit logs for your dedicated VPN tunnels.",
};

export default async function VpnLogsPage() {
  await connection();
  const [nodesRes, subRes, logsRes] = await Promise.allSettled([
    getVpnNodes(),
    getActiveVpnSubscription(),
    getVpnSessionLogs(),
  ]);
  const nodes = nodesRes.status === "fulfilled" ? nodesRes.value : [];
  const subscription = subRes.status === "fulfilled" ? subRes.value : null;
  const logs = logsRes.status === "fulfilled" ? logsRes.value : [];

  return (
    <PageContainer>
      <VpnView
        initialTab="logs"
        initialNodes={nodes}
        initialSubscription={subscription}
        initialLogs={logs}
      />
    </PageContainer>
  );
}
