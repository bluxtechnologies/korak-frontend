"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  Mail,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { showToast } from "@/components/ui/sonner";
import { ROUTES } from "@/config/navigation";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import {
  getEmailActivations,
  getEmailErrorDetails,
  reorderEmailActivation,
  type EmailActivation,
  type EmailActivationStatus,
} from "./api";

const STATUS_FILTERS: {
  value: "all" | EmailActivationStatus;
  label: string;
}[] = [
  { value: "all", label: "All" },
  { value: "waiting_email", label: "Waiting Email" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
];

function getStatusVariant(
  status: EmailActivationStatus
): "default" | "secondary" | "destructive" | "outline" | "success" | "warning" {
  switch (status) {
    case "completed":
      return "success";
    case "waiting_email":
      return "warning";
    case "cancelled":
    case "failed":
      return "destructive";
    default:
      return "secondary";
  }
}

export interface DisposableEmailsHistoryViewProps {
  initialItems?: EmailActivation[];
  className?: string;
}

export function DisposableEmailsHistoryView({
  initialItems,
  className,
}: DisposableEmailsHistoryViewProps) {
  const router = useRouter();
  const [items, setItems] = React.useState<EmailActivation[]>(
    initialItems ?? []
  );
  const [statusFilter, setStatusFilter] = React.useState<
    "all" | EmailActivationStatus
  >("all");
  const [batchFilter, setBatchFilter] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(!initialItems);
  const [error, setError] = React.useState<string | null>(null);
  const [reorderingRef, setReorderingRef] = React.useState<string | null>(null);

  const loadHistory = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await getEmailActivations({
        status: statusFilter === "all" ? undefined : statusFilter,
        batch_reference: batchFilter.trim() || undefined,
        per_page: 25,
      });
      setItems(res.data);
    } catch (err) {
      setError(
        getEmailErrorDetails(err, "Unable to load email activation history.")
          .message
      );
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, batchFilter]);

  React.useEffect(() => {
    if (!initialItems) {
      void loadHistory();
    }
  }, [initialItems, loadHistory]);

  const handleReorder = async (ref: string) => {
    setReorderingRef(ref);
    try {
      const created = await reorderEmailActivation(ref);
      showToast.success(
        "Email Reordered",
        `New activation ${created.reference} is ready.`
      );
      router.push(
        `${ROUTES.DISPOSABLE_EMAILS}?ref=${encodeURIComponent(created.reference)}`
      );
    } catch (err) {
      showToast.error(
        "Reorder Failed",
        getEmailErrorDetails(err, "Unable to reorder email activation.").message
      );
    } finally {
      setReorderingRef(null);
    }
  };

  return (
    <div
      className={cn("mx-auto w-full max-w-xl space-y-5", className)}
      data-testid="disposable-emails-history-view"
    >
      <div className="flex items-start justify-between gap-3">
        <SubpageHeader
          title="Email History"
          description="View your disposable email activations and verification codes."
          fallbackHref={ROUTES.DISPOSABLE_EMAILS}
          backLabel="Back to Emails"
          className="flex-1"
        />
      </div>

      {/* Filters Card */}
      <div className="rounded-[16px] border border-border/80 bg-card/90 p-4 space-y-3 backdrop-blur-md">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {STATUS_FILTERS.map((f) => {
            const active = statusFilter === f.value;
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => setStatusFilter(f.value)}
                className={cn(
                  "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/50 text-muted-foreground hover:text-foreground"
                )}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void loadHistory();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            placeholder="Filter by batch reference (e.g. EMLB-...)"
            aria-label="Filter by batch reference"
            className="h-9 flex-1 rounded-[10px] border border-border bg-background/80 px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
          <Button
            type="submit"
            variant="outline"
            size="sm"
            className="h-9 rounded-[10px] text-xs"
          >
            Filter
          </Button>
        </form>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 rounded-[16px]" />
          <Skeleton className="h-24 rounded-[16px]" />
        </div>
      ) : error ? (
        <div className="rounded-[16px] border border-destructive/25 bg-destructive/10 p-4 text-xs text-destructive flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" />
            <span>{error}</span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadHistory()}
            className="rounded-[8px] h-8 text-xs"
          >
            <RefreshCw className="size-3.5 mr-1" />
            Retry
          </Button>
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Mail}
          title="No disposable emails yet"
          description="When you allocate temporary emails for verification, they will appear here."
          action={
            <Button asChild size="sm" className="rounded-full">
              <Link href={ROUTES.DISPOSABLE_EMAILS}>Get Disposable Email</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-[16px] border border-border/80 bg-card/90 p-4 space-y-2.5 backdrop-blur-md"
              data-testid={`email-history-item-${item.reference}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-foreground">
                      {item.site}
                    </span>
                    <Badge variant={getStatusVariant(item.status)}>
                      {item.status_label}
                    </Badge>
                  </div>
                  <p className="font-mono text-xs text-foreground mt-1 break-all">
                    {item.email_address}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {item.reference}
                    {item.batch_reference ? ` · ${item.batch_reference}` : ""} ·{" "}
                    {formatDate(item.created_at, {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>

                <span className="font-mono text-xs font-bold text-foreground shrink-0">
                  {formatCurrency(item.amount_kobo, "NGN")}
                </span>
              </div>

              {item.verification_code && (
                <div className="rounded-[10px] bg-emerald-500/5 border border-emerald-500/20 px-3 py-2 flex items-center justify-between text-xs">
                  <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                    OTP Code
                  </span>
                  <span className="font-mono font-bold text-foreground">
                    {item.verification_code}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                {item.is_open ? (
                  <Button
                    asChild
                    size="sm"
                    className="h-8 rounded-[10px] text-xs gap-1"
                  >
                    <Link
                      href={`${ROUTES.DISPOSABLE_EMAILS}?ref=${encodeURIComponent(item.reference)}`}
                    >
                      <span>Open Live Inbox</span>
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={reorderingRef === item.reference}
                    onClick={() => void handleReorder(item.reference)}
                    className="h-8 rounded-[10px] text-xs gap-1.5"
                  >
                    {reorderingRef === item.reference ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <RotateCcw className="size-3.5" />
                    )}
                    <span>Reorder</span>
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
