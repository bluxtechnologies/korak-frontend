"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Copy,
  MessageSquareText,
  Plus,
  RefreshCw,
  Search,
  Wrench,
} from "lucide-react";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { DataTablePagination } from "@/components/shared/DataTablePagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { showToast } from "@/components/ui/sonner";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { getSafeErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import {
  getServiceUnavailableMessage,
  isServiceUnavailableError,
  listSmsActivations,
  type PaginatedMeta,
  type SmsActivation,
  type SmsActivationStatus,
} from "./api";

const STATUS_OPTIONS: Array<{ value: "all" | SmsActivationStatus; label: string }> = [
  { value: "all", label: "All Statuses" },
  { value: "waiting_sms", label: "Waiting SMS" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "expired", label: "Expired" },
  { value: "failed", label: "Failed" },
];

function getStatusBadgeVariant(
  status: SmsActivationStatus
): "default" | "success" | "destructive" | "secondary" | "outline" {
  switch (status) {
    case "completed":
      return "success";
    case "cancelled":
    case "failed":
      return "destructive";
    case "expired":
      return "secondary";
    case "waiting_sms":
    default:
      return "outline";
  }
}

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("en-NG", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export interface VirtualNumbersHistoryViewProps {
  className?: string;
}

/**
 * Recent Activations History Page (/virtual-numbers/history).
 * - Paginated list of past and active SMS activations.
 * - Filters by status and service_code.
 * - Clicking an active (waiting_sms) item opens /virtual-numbers?ref={reference}.
 */
export function VirtualNumbersHistoryView({
  className,
}: VirtualNumbersHistoryViewProps) {
  const router = useRouter();

  const [activations, setActivations] = React.useState<SmsActivation[]>([]);
  const [meta, setMeta] = React.useState<PaginatedMeta>({
    current_page: 1,
    per_page: 15,
    total: 0,
    last_page: 1,
  });

  const [statusFilter, setStatusFilter] = React.useState<"all" | SmsActivationStatus>("all");
  const [serviceCodeInput, setServiceCodeInput] = React.useState("");
  const [appliedServiceCode, setAppliedServiceCode] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [perPage, setPerPage] = React.useState(15);

  const [isLoading, setIsLoading] = React.useState(true);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [maintenanceMessage, setMaintenanceMessage] = React.useState<string | null>(null);
  const [selectedDetail, setSelectedDetail] = React.useState<SmsActivation | null>(null);

  const fetchHistory = React.useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    setMaintenanceMessage(null);

    try {
      const res = await listSmsActivations({
        status: statusFilter === "all" ? undefined : statusFilter,
        service_code: appliedServiceCode.trim() || undefined,
        per_page: perPage,
        page,
      });
      setActivations(res.data);
      setMeta(res.meta);
    } catch (err) {
      if (isServiceUnavailableError(err)) {
        setMaintenanceMessage(
          getServiceUnavailableMessage(
            err,
            "Virtual Numbers is temporarily unavailable for maintenance."
          )
        );
      } else {
        setErrorMessage(
          getSafeErrorMessage(err, "Unable to load activation history.")
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, appliedServiceCode, perPage, page]);

  React.useEffect(() => {
    void fetchHistory();
  }, [fetchHistory]);

  const handleRowClick = (item: SmsActivation) => {
    if (item.status === "waiting_sms") {
      router.push(
        `${ROUTES.VIRTUAL_NUMBERS}?ref=${encodeURIComponent(item.reference)}`
      );
      return;
    }
    setSelectedDetail(item);
  };

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      showToast.success(`${label} Copied`, value);
    } catch {
      showToast.error("Copy Failed", `Could not copy ${label.toLowerCase()}.`);
    }
  };

  return (
    <div
      className={cn("space-y-6", className)}
      data-testid="virtual-numbers-history-view"
    >
      <SubpageHeader
        title="Activation History"
        description="Review past virtual number purchases, received OTP codes, and active lines."
        fallbackHref={ROUTES.VIRTUAL_NUMBERS}
        backLabel="Back to Virtual Numbers"
        actions={
          <Button
            asChild
            size="sm"
            className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 gap-1.5 rounded-[10px] px-4 text-xs font-semibold"
          >
            <Link href={ROUTES.VIRTUAL_NUMBERS}>
              <Plus className="size-3.5" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
              <span>New Virtual Number</span>
            </Link>
          </Button>
        }
      />

      {/* Filters Bar */}
      <Card className="border-border bg-card rounded-[10px] border shadow-none">
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <Select
              value={statusFilter}
              onValueChange={(val) => {
                setStatusFilter(val as "all" | SmsActivationStatus);
                setPage(1);
              }}
            >
              <SelectTrigger
                aria-label="Filter by status"
                className="bg-background h-9 w-44 rounded-[10px] text-xs"
              >
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setAppliedServiceCode(serviceCodeInput.trim().toLowerCase());
                setPage(1);
              }}
              className="flex items-center gap-2"
            >
              <div className="relative w-44 sm:w-52">
                <Search
                  className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2"
                  aria-hidden="true"
                />
                <Input
                  type="text"
                  placeholder="Service code (e.g. wa, tg)"
                  aria-label="Filter by service code"
                  value={serviceCodeInput}
                  onChange={(e) => {
                    const v = e.target.value;
                    setServiceCodeInput(v);
                    if (!v.trim()) {
                      setAppliedServiceCode("");
                      setPage(1);
                    }
                  }}
                  className="h-9 pl-8 text-xs"
                />
              </div>
              <Button
                type="submit"
                variant="outline"
                size="sm"
                className="border-border bg-card h-9 rounded-[10px] px-3 text-xs font-medium"
              >
                Filter
              </Button>
            </form>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void fetchHistory()}
            disabled={isLoading}
            className="h-9 gap-1.5 self-end rounded-[10px] text-xs font-medium sm:self-auto"
          >
            <RefreshCw
              className={cn("size-3.5", isLoading && "animate-spin")}
              strokeWidth={NAV_ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </Button>
        </CardContent>
      </Card>

      {/* 503 Maintenance State */}
      {maintenanceMessage && (
        <Card
          className="border-warning-border bg-warning-surface rounded-[10px] border shadow-none"
          data-testid="history-maintenance-card"
        >
          <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
            <Wrench className="text-warning size-7" aria-hidden="true" />
            <p className="text-foreground text-sm font-semibold">
              {maintenanceMessage}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Error State */}
      {!maintenanceMessage && errorMessage && (
        <Card className="border-border bg-card rounded-[10px] border p-6 text-center shadow-none">
          <AlertCircle className="text-destructive mx-auto mb-2 size-7" aria-hidden="true" />
          <p className="text-foreground text-sm font-semibold">{errorMessage}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void fetchHistory()}
            className="mt-3 rounded-[10px]"
          >
            Try Again
          </Button>
        </Card>
      )}

      {/* History List */}
      {!maintenanceMessage && !errorMessage && (
        <Card className="border-border bg-card overflow-hidden rounded-[10px] border shadow-none">
          {isLoading ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full rounded-[10px]" />
              ))}
            </div>
          ) : activations.length === 0 ? (
            <div className="p-10 text-center">
              <MessageSquareText
                className="text-muted-foreground mx-auto mb-2 size-8"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <p className="text-foreground text-sm font-semibold">
                No activations found
              </p>
              <p className="text-muted-foreground mt-1 text-xs">
                Try clearing your filters or buy a new virtual number.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-xs">
                  <thead className="border-border bg-muted/40 text-muted-foreground border-b">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Service &amp; Country</th>
                      <th className="px-4 py-3 font-semibold">Phone Number</th>
                      <th className="px-4 py-3 font-semibold">OTP Code</th>
                      <th className="px-4 py-3 font-semibold">Amount</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold">Date</th>
                      <th className="px-4 py-3 text-right font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-border divide-y">
                    {activations.map((item) => (
                      <tr
                        key={item.id}
                        onClick={() => handleRowClick(item)}
                        className="hover:bg-muted/40 cursor-pointer transition-colors"
                        data-testid={`activation-row-${item.reference}`}
                      >
                        <td className="px-4 py-3.5">
                          <p className="text-foreground font-semibold">
                            {item.service_name}
                          </p>
                          <p className="text-muted-foreground text-[11px]">
                            {item.country_name} · {item.reference}
                          </p>
                        </td>
                        <td className="text-foreground px-4 py-3.5 font-mono font-medium">
                          {item.phone_number}
                        </td>
                        <td className="px-4 py-3.5 font-mono font-bold">
                          {item.sms_code ? (
                            <span className="text-primary-text">{item.sms_code}</span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="text-foreground px-4 py-3.5 font-semibold">
                          {item.amount_formatted}
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge
                            variant={getStatusBadgeVariant(item.status)}
                            className="rounded-[10px] text-[11px]"
                          >
                            {item.status_label}
                          </Badge>
                        </td>
                        <td className="text-muted-foreground px-4 py-3.5">
                          {formatDate(item.created_at)}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          {item.status === "waiting_sms" ? (
                            <span className="text-primary-text inline-flex items-center gap-1 font-semibold">
                              <span>Open Console</span>
                              <ArrowRight className="size-3.5" aria-hidden="true" />
                            </span>
                          ) : (
                            <span className="text-muted-foreground font-medium">
                              View
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="divide-border divide-y md:hidden">
                {activations.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleRowClick(item)}
                    className="hover:bg-muted/40 flex w-full flex-col gap-2 p-4 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-foreground text-sm font-semibold">
                          {item.service_name} · {item.country_name}
                        </p>
                        <p className="text-muted-foreground font-mono text-xs">
                          {item.phone_number}
                        </p>
                      </div>
                      <Badge
                        variant={getStatusBadgeVariant(item.status)}
                        className="rounded-[10px] text-[11px]"
                      >
                        {item.status_label}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-foreground font-mono font-bold">
                        {item.sms_code ? `OTP: ${item.sms_code}` : item.reference}
                      </span>
                      <span className="text-foreground font-semibold">
                        {item.amount_formatted}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              <div className="border-border border-t px-4 py-2">
                <DataTablePagination
                  currentPage={meta.current_page}
                  lastPage={meta.last_page}
                  perPage={meta.per_page}
                  total={meta.total}
                  onPageChange={setPage}
                  onPerPageChange={(nextPerPage) => {
                    setPerPage(nextPerPage);
                    setPage(1);
                  }}
                />
              </div>
            </>
          )}
        </Card>
      )}

      {/* Detail Modal for Completed / Closed Activations */}
      <Dialog
        open={Boolean(selectedDetail)}
        onOpenChange={(open) => {
          if (!open) setSelectedDetail(null);
        }}
      >
        <DialogContent className="border-border bg-card max-w-md rounded-[10px] p-6">
          {selectedDetail && (
            <>
              <DialogHeader>
                <DialogTitle className="text-foreground text-base font-bold">
                  {selectedDetail.service_name} ({selectedDetail.country_name})
                </DialogTitle>
                <DialogDescription className="font-mono text-xs">
                  {selectedDetail.reference} · {selectedDetail.status_label}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-3 py-2 text-xs">
                <div className="border-border bg-muted/40 flex items-center justify-between rounded-[10px] border p-3">
                  <div>
                    <p className="text-muted-foreground">Phone Number</p>
                    <p className="text-foreground font-mono text-sm font-bold">
                      {selectedDetail.phone_number}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      void handleCopy("Phone Number", selectedDetail.phone_number)
                    }
                    className="h-8 gap-1 rounded-[10px] text-xs"
                  >
                    <Copy className="size-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </Button>
                </div>

                {selectedDetail.sms_code && (
                  <div className="border-success-border bg-success-surface flex items-center justify-between rounded-[10px] border p-3">
                    <div>
                      <p className="text-success font-medium">OTP Code</p>
                      <p className="text-foreground font-mono text-lg font-extrabold">
                        {selectedDetail.sms_code}
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() =>
                        void handleCopy("OTP Code", selectedDetail.sms_code!)
                      }
                      className="bg-primary text-primary-foreground h-8 gap-1 rounded-[10px] text-xs"
                    >
                      <Copy className="size-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </Button>
                  </div>
                )}

                {selectedDetail.sms_text && (
                  <div className="border-border bg-background rounded-[10px] border p-3">
                    <p className="text-muted-foreground text-[10px] font-semibold uppercase">
                      SMS Message
                    </p>
                    <p className="text-foreground mt-1 font-mono leading-relaxed">
                      {selectedDetail.sms_text}
                    </p>
                  </div>
                )}

                <div className="text-muted-foreground flex items-center justify-between pt-1">
                  <span>Amount: {selectedDetail.amount_formatted}</span>
                  <span>{formatDate(selectedDetail.created_at)}</span>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
