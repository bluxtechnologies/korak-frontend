"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ChevronRight,
  Headphones,
  LifeBuoy,
  Loader2,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  X,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { RippleSpans, useRipple } from "@/components/ui/ripple";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { formatDate } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { getTickets, type SupportTicket, type TicketStatus } from "./api";
import { queryClient } from "./hooks/useSupportTickets";
import { NewTicketForm } from "./NewTicketForm";

export interface SupportViewProps {
  initialTickets?: SupportTicket[];
  className?: string;
}

type FilterTab = "all" | TicketStatus;

const STATUS_TABS: { key: FilterTab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "open", label: "Open" },
  { key: "in_progress", label: "In Progress" },
  { key: "resolved", label: "Resolved" },
  { key: "closed", label: "Closed" },
];

export function getStatusBadge(status: TicketStatus) {
  switch (status) {
    case "open":
      return (
        <span className="border-primary/30 bg-butter text-charcoal dark:bg-primary/15 dark:text-primary inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold">
          <span className="bg-primary size-1.5 rounded-full" />
          Open
        </span>
      );
    case "in_progress":
      return (
        <span className="border-warning-border bg-warning-surface text-warning inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold">
          <Loader2 className="size-3 animate-spin" aria-hidden="true" />
          In Progress
        </span>
      );
    case "resolved":
      return (
        <span className="border-success-border bg-success-surface text-success inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold">
          <CheckCircle2 className="size-3" aria-hidden="true" />
          Resolved
        </span>
      );
    case "closed":
      return (
        <span className="border-border bg-muted text-muted-foreground inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold">
          <XCircle className="size-3" aria-hidden="true" />
          Closed
        </span>
      );
  }
}

function getCategoryLabel(category: SupportTicket["category"]): string {
  const map: Record<SupportTicket["category"], string> = {
    billing: "Billing",
    order: "Order",
    vpn: "VPN",
    airtime_data: "Airtime & Data",
    account: "Account",
    general: "General",
  };
  return map[category] ?? category;
}

/**
 * SupportView — app-like Help Center with KORAK charcoal hero card,
 * bottom-sheet New Ticket modal, single-row status filters, and tappable conversation rows.
 */
export function SupportView({ initialTickets, className }: SupportViewProps) {
  const router = useRouter();
  const [tickets, setTickets] = React.useState<SupportTicket[]>(
    initialTickets ?? []
  );
  const [isLoading, setIsLoading] = React.useState(!initialTickets);
  const [error, setError] = React.useState<unknown | null>(null);
  const [isRetrying, setIsRetrying] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<FilterTab>("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [showNewTicket, setShowNewTicket] = React.useState(false);

  const fetchTickets = React.useCallback(async () => {
    try {
      const data = await getTickets({ per_page: 50 });
      setTickets(data);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
      setIsRetrying(false);
    }
  }, []);

  React.useEffect(() => {
    let ignore = false;
    if (!initialTickets) {
      getTickets({ per_page: 50 })
        .then((data) => {
          if (!ignore) {
            setTickets(data);
            setError(null);
            setIsLoading(false);
          }
        })
        .catch((err) => {
          if (!ignore) {
            setError(err);
            setIsLoading(false);
          }
        });
    }
    return () => {
      ignore = true;
    };
  }, [initialTickets]);

  React.useEffect(() => {
    const unsubscribe = queryClient.subscribe((invalidatedKey) => {
      const isTicketsKey =
        Array.isArray(invalidatedKey) &&
        invalidatedKey.length > 0 &&
        invalidatedKey[0] === "support-tickets";
      if (isTicketsKey) {
        void fetchTickets();
      }
    });
    return unsubscribe;
  }, [fetchTickets]);

  const handleRetry = () => {
    setIsRetrying(true);
    setIsLoading(true);
    setError(null);
    void fetchTickets();
  };

  const handleTicketCreated = (ticket: SupportTicket) => {
    setTickets((prev) => [ticket, ...prev]);
    setShowNewTicket(false);
    router.push(`${ROUTES.SUPPORT}/${ticket.id}`);
  };

  const filtered = React.useMemo(() => {
    let list = tickets;
    if (activeTab !== "all") {
      list = list.filter((t) => t.status === activeTab);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (t) =>
          t.reference.toLowerCase().includes(q) ||
          t.subject.toLowerCase().includes(q) ||
          getCategoryLabel(t.category).toLowerCase().includes(q)
      );
    }
    return list;
  }, [tickets, activeTab, searchQuery]);

  const counts = React.useMemo(
    () => ({
      all: tickets.length,
      open: tickets.filter((t) => t.status === "open").length,
      in_progress: tickets.filter((t) => t.status === "in_progress").length,
      resolved: tickets.filter((t) => t.status === "resolved").length,
      closed: tickets.filter((t) => t.status === "closed").length,
    }),
    [tickets]
  );

  const activeCount = counts.open + counts.in_progress;
  const unreadCount = tickets.filter((t) => t.has_unread_reply).length;

  return (
    <div className={cn("space-y-5", className)} data-testid="support-view">
      {/* 1. Standardised Subpage Header */}
      <SubpageHeader
        title="Support"
        fallbackHref={ROUTES.MENU}
        backLabel="Back to Menu"
        rightAction={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleRetry}
            disabled={isLoading}
            aria-label="Refresh support tickets"
            className="text-muted-foreground hover:text-foreground size-10 rounded-full"
          >
            <RefreshCw
              className={cn("size-4.5", isLoading && "animate-spin")}
              strokeWidth={NAV_ICON_STROKE_WIDTH}
            />
          </Button>
        }
      />

      {/* 2. Signature KORAK Charcoal Help Center Hero Card */}
      <section className="bg-charcoal relative overflow-hidden rounded-2xl p-5 text-white shadow-sm sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 size-44 rounded-full border border-white/6"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-4 -right-4 size-28 rounded-full border border-primary/15"
        />

        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="bg-primary/15 text-primary inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold">
              <Headphones
                className="size-3.5"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <span>Help Center</span>
            </span>

            {unreadCount > 0 ? (
              <span className="bg-primary text-primary-foreground inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold">
                {unreadCount} unread {unreadCount === 1 ? "reply" : "replies"}
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white/85 tabular-nums">
                {activeCount} active · {counts.resolved + counts.closed} closed
              </span>
            )}
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1">
              <h2 className="text-lg font-bold tracking-tight text-white sm:text-xl">
                How can we help you?
              </h2>
              <p className="text-xs leading-relaxed text-white/70 sm:text-sm">
                Open a ticket and chat directly with our support team.
              </p>
            </div>

            <Button
              type="button"
              onClick={() => setShowNewTicket(true)}
              className="h-11 shrink-0 gap-2 rounded-xl px-5 text-xs font-semibold sm:text-sm"
              data-testid="new-ticket-btn"
            >
              <Plus
                className="size-4"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <span>New Ticket</span>
            </Button>
          </div>
        </div>
      </section>

      {/* 3. Single-Row Status Filter Strip & Search */}
      <div className="space-y-3">
        <div
          role="tablist"
          aria-label="Filter tickets by status"
          className="no-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-0.5"
        >
          {STATUS_TABS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={activeTab === key}
              onClick={() => setActiveTab(key)}
              className={cn(
                "shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                activeTab === key
                  ? "bg-primary text-primary-foreground shadow-2xs"
                  : "border-border/80 bg-card text-muted-foreground hover:text-foreground border"
              )}
            >
              {label} ({counts[key]})
            </button>
          ))}
        </div>

        <div className="relative">
          <Search
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2"
            strokeWidth={NAV_ICON_STROKE_WIDTH}
            aria-hidden="true"
          />
          <Input
            type="search"
            placeholder="Search by reference, subject, or category…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="border-border/80 bg-card placeholder:text-muted-foreground focus-visible:ring-primary/35 h-11 rounded-xl pr-9 pl-10 text-xs shadow-2xs sm:text-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </div>

      {/* 4. Loading Skeleton */}
      {isLoading && (
        <div
          className="border-border/80 bg-card divide-border/60 divide-y rounded-2xl border px-4"
          data-testid="support-loading-skeleton"
          aria-busy="true"
        >
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3.5 py-4">
              <Skeleton className="size-10 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-44" />
                <Skeleton className="h-3 w-64" />
              </div>
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          ))}
        </div>
      )}

      {/* 5. Error State */}
      {Boolean(error) && !isLoading && (
        <ErrorState
          title="Unable to load tickets"
          message="We could not retrieve your support tickets right now. Please try again."
          onRetry={handleRetry}
          isRetrying={isRetrying}
          className="my-6"
        />
      )}

      {/* 6. Empty State */}
      {!isLoading && !error && filtered.length === 0 && (
        <div className="border-border/80 bg-card rounded-2xl border shadow-2xs">
          <EmptyState
            icon={LifeBuoy}
            title={
              searchQuery || activeTab !== "all"
                ? "No tickets match your filter"
                : "No support tickets yet"
            }
            description={
              searchQuery || activeTab !== "all"
                ? "Try a different search term or status filter."
                : "When you submit a ticket, your conversations with support will appear here."
            }
            bordered={false}
            className="py-12"
            action={
              searchQuery || activeTab !== "all" ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery("");
                    setActiveTab("all");
                  }}
                >
                  Reset filters
                </Button>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setShowNewTicket(true)}
                  className="rounded-xl text-xs font-semibold"
                >
                  Open a Ticket
                </Button>
              )
            }
          />
        </div>
      )}

      {/* 7. App-Style Ticket Conversation List */}
      {!isLoading && !error && filtered.length > 0 && (
        <div
          className="border-border/80 bg-card divide-border/60 overflow-hidden divide-y rounded-2xl border shadow-2xs"
          data-testid="ticket-list"
        >
          {filtered.map((ticket) => (
            <TicketConversationRow key={ticket.id} ticket={ticket} />
          ))}
        </div>
      )}

      {/* 8. New Ticket Bottom-Sheet / Centred Modal */}
      <Dialog open={showNewTicket} onOpenChange={setShowNewTicket}>
        <DialogContent
          className="sm:max-w-lg"
          data-testid="new-ticket-modal"
        >
          <DialogHeader className="space-y-0 text-left">
            <div className="flex items-center gap-2.5 pr-8">
              <div className="bg-butter text-charcoal dark:bg-primary/15 dark:text-primary flex size-9 shrink-0 items-center justify-center rounded-xl">
                <Headphones
                  className="size-4.5"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              </div>
              <div>
                <DialogTitle className="text-foreground text-base font-bold tracking-tight">
                  Submit a new ticket
                </DialogTitle>
                <DialogDescription className="text-muted-foreground text-xs">
                  Tell us what went wrong and our team will reply shortly.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <NewTicketForm
            onSuccess={handleTicketCreated}
            onCancel={() => setShowNewTicket(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TicketConversationRow({ ticket }: { ticket: SupportTicket }) {
  const { ripples, triggerRipple } = useRipple(420);
  const isActive = ticket.status === "open" || ticket.status === "in_progress";

  return (
    <Link
      href={`${ROUTES.SUPPORT}/${ticket.id}`}
      onPointerDown={(e) => triggerRipple(e)}
      data-testid={`ticket-row-${ticket.id}`}
      className={cn(
        "group hover:bg-muted/40 focus-visible:ring-ring relative flex items-center justify-between gap-3 overflow-hidden px-4 py-3.5 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none",
        ticket.has_unread_reply && "bg-primary/[0.03]"
      )}
    >
      <RippleSpans
        ripples={ripples}
        className="korak-nav-ripple bg-charcoal/10 dark:bg-primary/20 pointer-events-none absolute z-0 rounded-full"
      />

      <div className="relative z-10 flex min-w-0 flex-1 items-start gap-3">
        <div
          className={cn(
            "relative mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl",
            ticket.has_unread_reply || isActive
              ? "bg-butter text-charcoal dark:bg-primary/15 dark:text-primary"
              : "bg-muted text-muted-foreground"
          )}
        >
          <MessageSquare
            className="size-4.5"
            strokeWidth={NAV_ICON_STROKE_WIDTH}
            aria-hidden="true"
          />
          {ticket.has_unread_reply && (
            <span
              aria-label="Unread reply"
              className="bg-primary ring-card absolute -top-0.5 -right-0.5 size-2.5 rounded-full ring-2"
            />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-foreground truncate text-sm font-semibold">
              {ticket.subject}
            </p>
          </div>

          {ticket.latest_message_preview && (
            <p className="text-muted-foreground mt-0.5 truncate text-xs">
              {ticket.latest_message_preview}
            </p>
          )}

          <p className="text-muted-foreground mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px]">
            <span className="font-mono font-semibold">{ticket.reference}</span>
            <span aria-hidden="true">·</span>
            <span>{getCategoryLabel(ticket.category)}</span>
            <span aria-hidden="true">·</span>
            <span>
              {formatDate(ticket.updated_at, {
                month: "short",
                day: "numeric",
              })}
            </span>
          </p>
        </div>
      </div>

      <div className="relative z-10 flex shrink-0 items-center gap-2">
        {getStatusBadge(ticket.status)}
        <ChevronRight
          className="text-muted-foreground size-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
          strokeWidth={NAV_ICON_STROKE_WIDTH}
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}
