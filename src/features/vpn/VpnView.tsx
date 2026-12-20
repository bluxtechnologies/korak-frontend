"use client";

import * as React from "react";
import {
  Server,
  Activity,
  Lock,
  Globe2,
  Gauge,
  AlertCircle,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { ROUTES } from "@/config/navigation";
import { getSafeErrorMessage } from "@/lib/api/errors";
import {
  type VpnServerNode,
  type VpnSubscription,
  type VpnSessionLog,
  getVpnNodes,
  getActiveVpnSubscription,
  getVpnSessionLogs,
} from "./api";
import { motion } from "motion/react";
import { VpnActiveConsole } from "./VpnActiveConsole";
import { VpnNodeSelectorCard } from "./VpnNodeSelectorCard";
import { VpnLogsView } from "./VpnLogsView";

interface VpnViewProps {
  initialTab?: "manager" | "logs";
  initialNodes?: VpnServerNode[];
  initialSubscription?: VpnSubscription | null;
  initialLogs?: VpnSessionLog[];
  userBalance?: number;
}

export function VpnView({
  initialTab = "manager",
  initialNodes = [],
  initialSubscription = null,
  initialLogs = [],
  userBalance = 150000,
}: VpnViewProps) {
  const [activeTab, setActiveTab] = React.useState<"manager" | "logs">(
    initialTab
  );
  const [nodes, setNodes] = React.useState<VpnServerNode[]>(initialNodes);
  const [subscription, setSubscription] =
    React.useState<VpnSubscription | null>(initialSubscription);
  const [logs, setLogs] = React.useState<VpnSessionLog[]>(initialLogs);
  const [isLoading, setIsLoading] = React.useState(
    initialNodes.length === 0 && !initialSubscription
  );
  const [loadError, setLoadError] = React.useState<string | null>(null);

  const loadData = React.useCallback(async () => {
    setLoadError(null);
    setIsLoading(true);
    try {
      const [fetchedNodes, fetchedSub, fetchedLogs] = await Promise.all([
        getVpnNodes(),
        getActiveVpnSubscription(),
        getVpnSessionLogs(),
      ]);
      setNodes(fetchedNodes);
      setSubscription(fetchedSub);
      setLogs(fetchedLogs);
    } catch (err: unknown) {
      setLoadError(
        getSafeErrorMessage(
          err,
          "Unable to load VPN service right now. Please try again."
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (initialNodes.length === 0 && !initialSubscription) {
      void Promise.resolve().then(() => loadData());
    }
  }, [initialNodes.length, initialSubscription, loadData]);

  return (
    <div className="space-y-6">
      {/* Standardised Subpage Header */}
      <SubpageHeader
        title="Dedicated VPN Service"
        description="Provision dedicated 10 Gbps WireGuard & OpenVPN tunnels with static residential egress IPs."
        fallbackHref={ROUTES.SERVICES}
        backLabel="Back to Services"
      />

      {/* Tab Switcher with Spring Sliding Pill Indicator */}
      <div className="flex justify-center">
        <div className="inline-flex items-center p-1 bg-muted rounded-lg border border-border shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("manager")}
            className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              activeTab === "manager"
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {activeTab === "manager" && (
              <motion.span
                layoutId="vpnActiveTabPill"
                className="absolute inset-0 rounded-md bg-card shadow-xs"
                transition={{ type: "spring", stiffness: 450, damping: 35 }}
              />
            )}
            <Server className="size-3.5 relative z-10" />
            <span className="relative z-10">VPN Console</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("logs")}
            className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              activeTab === "logs"
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {activeTab === "logs" && (
              <motion.span
                layoutId="vpnActiveTabPill"
                className="absolute inset-0 rounded-md bg-card shadow-xs"
                transition={{ type: "spring", stiffness: 450, damping: 35 }}
              />
            )}
            <Activity className="size-3.5 relative z-10" />
            <span className="relative z-10">Session Logs</span>
          </button>
        </div>
      </div>

      {loadError && (
        <Alert
          variant="destructive"
          className="flex flex-wrap items-center justify-between gap-3"
          data-testid="vpn-error-alert"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span className="text-xs sm:text-sm">{loadError}</span>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={loadData}>
            Try again
          </Button>
        </Alert>
      )}

      {/* Main Tab Content */}
      {activeTab === "manager" ? (
        <div className="space-y-6">
          {/* Active Subscription Console (if any) */}
          {subscription && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Active Dedicated Tunnel
                </span>
              </div>
              <VpnActiveConsole
                subscription={subscription}
                onSubscriptionUpdated={setSubscription}
              />
            </div>
          )}

          {/* Provision New Node Card */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                {subscription ? "Provision Additional Node" : "Select Node & Activate"}
              </span>
            </div>
            <VpnNodeSelectorCard
              nodes={nodes}
              userBalance={userBalance}
              onSubscriptionCreated={(newSub) => {
                setSubscription(newSub);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          </div>

          {/* Value Props & Trust Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-border">
            <div className="rounded-xl border border-border bg-card p-4 flex items-start gap-3">
              <div className="size-8 rounded-lg bg-butter text-charcoal dark:bg-primary/15 dark:text-primary flex items-center justify-center shrink-0">
                <Globe2 className="size-4" />
              </div>
              <div>
                <h2 className="text-xs font-semibold text-foreground">
                  Static Residential Egress
                </h2>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Single-tenant IP address not shared with any other customer, preventing CAPTCHAs.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-4 flex items-start gap-3">
              <div className="size-8 rounded-lg bg-butter text-charcoal dark:bg-primary/15 dark:text-primary flex items-center justify-center shrink-0">
                <Gauge className="size-4" />
              </div>
              <div>
                <h2 className="text-xs font-semibold text-foreground">
                  10 Gbps Unthrottled Ports
                </h2>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Ultra-low ping ChaCha20-Poly1305 encryption tuned for high throughput.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-4 flex items-start gap-3">
              <div className="size-8 rounded-lg bg-butter text-charcoal dark:bg-primary/15 dark:text-primary flex items-center justify-center shrink-0">
                <Lock className="size-4" />
              </div>
              <div>
                <h2 className="text-xs font-semibold text-foreground">
                  Strict Zero-Logs Policy
                </h2>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  RAM-only diskless servers ensure zero session payload or browsing telemetry is stored.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <VpnLogsView initialLogs={logs} />
      )}
    </div>
  );
}
