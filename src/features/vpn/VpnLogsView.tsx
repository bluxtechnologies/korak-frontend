"use client";

import * as React from "react";
import {
  Download,
  Search,
  Activity,
  FileSpreadsheet,
  Globe2,
  Clock,
  ArrowDownLeft,
  ArrowUpRight,
  AlertCircle,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { getSafeErrorMessage } from "@/lib/api/errors";
import { type VpnSessionLog, getVpnSessionLogs } from "./api";

interface VpnLogsViewProps {
  initialLogs?: VpnSessionLog[];
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hrs}h ${mins}m`;
}

export function VpnLogsView({ initialLogs = [] }: VpnLogsViewProps) {
  const [logs, setLogs] = React.useState<VpnSessionLog[]>(initialLogs);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [loading, setLoading] = React.useState(initialLogs.length === 0);
  const [loadError, setLoadError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (initialLogs.length === 0) {
      getVpnSessionLogs()
        .then((data) => {
          setLogs(data);
          setLoadError(null);
        })
        .catch((err: unknown) => {
          setLoadError(
            getSafeErrorMessage(
              err,
              "Unable to load VPN session logs right now. Please try again."
            )
          );
        })
        .finally(() => setLoading(false));
    }
  }, [initialLogs.length]);

  const filteredLogs = React.useMemo(() => {
    if (!searchTerm.trim()) return logs;
    const term = searchTerm.toLowerCase();
    return logs.filter(
      (log) =>
        log.session_id.toLowerCase().includes(term) ||
        log.node_name.toLowerCase().includes(term) ||
        log.egress_ip.toLowerCase().includes(term) ||
        log.status.toLowerCase().includes(term)
    );
  }, [logs, searchTerm]);

  const handleExportCsv = () => {
    try {
      const headers = [
        "Session ID",
        "Node",
        "Egress IP",
        "Protocol",
        "Connected At",
        "Duration Minutes",
        "Bytes Sent",
        "Bytes Received",
        "Status",
      ];
      const rows = logs.map((log) => [
        log.session_id,
        `"${log.node_name}"`,
        log.egress_ip,
        log.protocol,
        log.connected_at,
        log.duration_minutes,
        log.bytes_sent,
        log.bytes_received,
        log.status,
      ]);

      const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join(
        "\n"
      );
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `vpn-sessions-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success("VPN audit logs exported to CSV");
    } catch {
      toast.error("Failed to export logs");
    }
  };

  return (
    <div className="space-y-4">
      {loadError && (
        <Alert variant="destructive" className="flex items-start gap-2" data-testid="vpn-logs-error">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span className="text-xs sm:text-sm">{loadError}</span>
        </Alert>
      )}

      {/* Top search & export bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by session ID, node, or IP..."
            className="pl-9 h-9 text-xs"
          />
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleExportCsv}
          className="text-xs font-medium flex items-center gap-1.5 h-9 shrink-0"
        >
          <FileSpreadsheet className="size-3.5 text-primary-text" />
          Export Audit Logs (.csv)
        </Button>
      </div>

      {/* Logs Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/60 text-muted-foreground font-medium">
                <th className="py-3 px-4 font-semibold">Session ID</th>
                <th className="py-3 px-4 font-semibold">Node & Endpoint</th>
                <th className="py-3 px-4 font-semibold">Dedicated Egress IP</th>
                <th className="py-3 px-4 font-semibold">Duration</th>
                <th className="py-3 px-4 font-semibold">Traffic (Sent / Rcvd)</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Connected At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-muted-foreground">
                    Loading session audit logs...
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-muted-foreground">
                    No VPN connection sessions found.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const isActive = log.status === "active";
                  return (
                    <tr
                      key={log.id}
                      className="hover:bg-muted/40 transition-colors"
                    >
                      {/* Session ID */}
                      <td className="py-3 px-4 font-mono font-medium text-foreground">
                        {log.session_id}
                      </td>

                      {/* Node & Endpoint */}
                      <td className="py-3 px-4">
                        <div className="font-semibold text-foreground">
                          {log.node_name}
                        </div>
                        <div className="text-[11px] font-mono text-muted-foreground truncate">
                          {log.server_endpoint}
                        </div>
                      </td>

                      {/* Dedicated IP */}
                      <td className="py-3 px-4 font-mono text-muted-foreground">
                        {log.egress_ip}
                      </td>

                      {/* Duration */}
                      <td className="py-3 px-4 font-mono text-muted-foreground flex items-center gap-1.5 pt-4">
                        <Clock className="size-3 text-muted-foreground" />
                        {formatDuration(log.duration_minutes)}
                      </td>

                      {/* Traffic */}
                      <td className="py-3 px-4 font-mono text-[11px]">
                        <div className="flex items-center gap-1 text-success">
                          <ArrowDownLeft className="size-3" />
                          <span>{formatBytes(log.bytes_received)}</span>
                        </div>
                        <div className="flex items-center gap-1 text-muted-foreground mt-0.5">
                          <ArrowUpRight className="size-3" />
                          <span>{formatBytes(log.bytes_sent)}</span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                            isActive
                              ? "bg-success-surface text-success border-success-border"
                              : "bg-muted text-muted-foreground border-border"
                          }`}
                        >
                          {isActive && (
                            <span className="size-1.5 rounded-full bg-success animate-pulse" />
                          )}
                          <span className="capitalize">{log.status}</span>
                        </span>
                      </td>

                      {/* Connected At */}
                      <td className="py-3 px-4 text-muted-foreground text-[11px]">
                        {new Date(log.connected_at).toLocaleString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
