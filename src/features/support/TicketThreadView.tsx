"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  Headphones,
  Loader2,
  Send,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { ErrorState } from "@/components/shared/ErrorState";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { formatDate } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { showToast } from "@/components/ui/sonner";
import {
  getTicket,
  replyToTicket,
  type SupportTicketDetail,
  type TicketMessage,
} from "./api";
import { queryClient, SUPPORT_QUERY_KEYS } from "./hooks/useSupportTickets";
import { getStatusBadge } from "./SupportView";

export interface TicketThreadViewProps {
  ticketId: string;
  initialData?: SupportTicketDetail;
  className?: string;
}

function getCategoryLabel(category: SupportTicketDetail["category"]): string {
  const map: Record<SupportTicketDetail["category"], string> = {
    billing: "Billing & Payments",
    order: "Orders & Deliveries",
    vpn: "VPN",
    airtime_data: "Airtime & Data",
    account: "Account & Security",
    general: "General Enquiry",
  };
  return map[category] ?? category;
}

function MessageBubble({ message }: { message: TicketMessage }) {
  const isAdmin = message.author === "admin";

  return (
    <div
      className={cn(
        "flex items-end gap-2.5",
        isAdmin ? "flex-row" : "flex-row-reverse"
      )}
      data-testid={`message-${message.id}`}
    >
      {/* Compact Avatar */}
      <div
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold",
          isAdmin
            ? "bg-charcoal text-primary dark:bg-primary/15"
            : "bg-butter text-charcoal dark:bg-muted dark:text-foreground"
        )}
        aria-hidden="true"
      >
        {isAdmin ? (
          <Headphones className="size-4" strokeWidth={NAV_ICON_STROKE_WIDTH} />
        ) : (
          <UserRound className="size-4" strokeWidth={NAV_ICON_STROKE_WIDTH} />
        )}
      </div>

      {/* Chat Bubble */}
      <div
        className={cn(
          "flex max-w-[82%] flex-col gap-1",
          isAdmin ? "items-start" : "items-end"
        )}
      >
        <div
          className={cn(
            "rounded-2xl px-4 py-3 text-sm leading-relaxed break-words shadow-2xs",
            isAdmin
              ? "border-border/80 bg-card text-foreground rounded-bl-sm border"
              : "bg-primary text-primary-foreground rounded-br-sm"
          )}
        >
          {message.body}
        </div>
        <div className="text-muted-foreground flex items-center gap-1.5 px-1 text-[11px]">
          <span className="font-medium">{message.author_name}</span>
          <span aria-hidden="true">·</span>
          <span>
            {formatDate(message.created_at, {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * TicketThreadView — app-style support conversation screen with KORAK charcoal
 * ticket header, chat bubbles, and a sleek reply composer.
 */
export function TicketThreadView({
  ticketId,
  initialData,
  className,
}: TicketThreadViewProps) {
  const [ticket, setTicket] = React.useState<SupportTicketDetail | null>(
    initialData ?? null
  );
  const [isLoading, setIsLoading] = React.useState(!initialData);
  const [error, setError] = React.useState<unknown | null>(null);
  const [isRetrying, setIsRetrying] = React.useState(false);

  const [replyBody, setReplyBody] = React.useState("");
  const [isSending, setIsSending] = React.useState(false);
  const [replyError, setReplyError] = React.useState<string | undefined>();

  const bottomRef = React.useRef<HTMLDivElement>(null);

  const fetchTicket = React.useCallback(async () => {
    try {
      const data = await getTicket(ticketId);
      if (data) {
        setTicket((prev) => {
          if (!prev) return data;
          const existingIds = new Set(data.messages.map((m) => m.id));
          const missing = prev.messages.filter((m) => !existingIds.has(m.id));
          return {
            ...data,
            messages: [...data.messages, ...missing],
          };
        });
      }
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
      setIsRetrying(false);
    }
  }, [ticketId]);

  React.useEffect(() => {
    let ignore = false;
    if (!initialData) {
      getTicket(ticketId)
        .then((data) => {
          if (!ignore) {
            setTicket(data);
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
  }, [initialData, ticketId]);

  React.useEffect(() => {
    const unsubscribe = queryClient.subscribe((invalidatedKey) => {
      const isCurrentTicketKey =
        Array.isArray(invalidatedKey) &&
        invalidatedKey.length >= 2 &&
        invalidatedKey[0] === "support-ticket" &&
        invalidatedKey[1] === ticketId;
      if (isCurrentTicketKey) {
        void fetchTicket();
      }
    });
    return unsubscribe;
  }, [ticketId, fetchTicket]);

  // Scroll to bottom when messages load / change
  React.useEffect(() => {
    if (ticket?.messages.length) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [ticket?.messages.length]);

  const handleRetry = () => {
    setIsRetrying(true);
    setIsLoading(true);
    setError(null);
    void fetchTicket();
  };

  const handleSendReply = async () => {
    if (!replyBody.trim()) {
      setReplyError("Please enter a message before sending.");
      return;
    }
    setReplyError(undefined);
    setIsSending(true);
    try {
      const newMessage = await replyToTicket(ticketId, {
        message: replyBody.trim(),
      });
      setTicket((prev) =>
        prev
          ? { ...prev, messages: [...prev.messages, newMessage] }
          : prev
      );
      setReplyBody("");
      queryClient.invalidateQueries({
        queryKey: SUPPORT_QUERY_KEYS.ticket(ticketId),
      });
      queryClient.invalidateQueries({
        queryKey: SUPPORT_QUERY_KEYS.tickets(),
      });
      showToast.success("Reply sent", {
        description: "Your message has been sent to our support team.",
      });
    } catch {
      setReplyError("Failed to send reply. Please try again.");
    } finally {
      setIsSending(false);
    }
  };

  const isClosed =
    ticket?.status === "resolved" || ticket?.status === "closed";

  return (
    <div
      className={cn("mx-auto max-w-2xl space-y-5", className)}
      data-testid="ticket-thread-view"
    >
      {/* 1. Clean Subpage Header */}
      <SubpageHeader
        title="Support Ticket"
        fallbackHref={ROUTES.SUPPORT}
        backLabel="Back to Support"
      />

      {/* 2. Loading Skeleton */}
      {isLoading && (
        <div className="space-y-4" data-testid="thread-loading-skeleton">
          <Skeleton className="h-28 w-full rounded-2xl" />
          <div className="space-y-4 py-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className={cn("flex gap-2.5", i % 2 === 1 && "flex-row-reverse")}
              >
                <Skeleton className="size-8 shrink-0 rounded-full" />
                <Skeleton className="h-16 w-2/3 rounded-2xl" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Error State */}
      {Boolean(error) && !isLoading && (
        <ErrorState
          title="Unable to load ticket"
          message="We could not load this support ticket. Please try again."
          onRetry={handleRetry}
          isRetrying={isRetrying}
          className="my-6"
        />
      )}

      {/* 4. Ticket Header Card + Chat Conversation + Composer */}
      {!isLoading && !error && ticket && (
        <>
          {/* Compact KORAK Charcoal Ticket Summary */}
          <section className="bg-charcoal relative overflow-hidden rounded-2xl p-4 text-white shadow-sm sm:p-5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 -right-10 size-36 rounded-full border border-white/6"
            />
            <div className="relative z-10 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-white/75">
                  <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono font-semibold text-white">
                    {ticket.reference}
                  </span>
                  <span>{getCategoryLabel(ticket.category)}</span>
                </div>
                {getStatusBadge(ticket.status)}
              </div>

              <h2 className="text-base font-bold tracking-tight text-white sm:text-lg">
                {ticket.subject}
              </h2>

              <p className="text-[11px] text-white/65">
                Opened {formatDate(ticket.created_at)}
              </p>
            </div>
          </section>

          {/* Chat Conversation Stream */}
          <div
            className="space-y-4 py-1"
            data-testid="message-thread"
          >
            {ticket.messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Reply Composer or Closed Banner */}
          {isClosed ? (
            <div
              className="border-border/80 bg-card flex items-start gap-3 rounded-2xl border p-4 text-xs text-muted-foreground shadow-2xs"
              data-testid="ticket-closed-banner"
            >
              <AlertCircle
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <p className="leading-relaxed">
                This ticket has been marked as {ticket.status} and is closed for
                further replies. If you still need help, please{" "}
                <Link
                  href={ROUTES.SUPPORT}
                  className="text-primary-text font-semibold underline underline-offset-2"
                >
                  create a new ticket
                </Link>
                .
              </p>
            </div>
          ) : (
            <div className="border-border/80 bg-card space-y-2.5 rounded-2xl border p-3.5 shadow-2xs sm:p-4">
              <Textarea
                value={replyBody}
                onChange={(e) => {
                  setReplyBody(e.target.value);
                  if (replyError) setReplyError(undefined);
                }}
                placeholder="Type your reply…"
                maxLength={2000}
                className="border-border/70 bg-muted/35 min-h-[84px] resize-none rounded-xl text-sm leading-relaxed"
                aria-label="Reply message"
                disabled={isSending}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                    e.preventDefault();
                    void handleSendReply();
                  }
                }}
              />

              {replyError && (
                <p className="text-destructive flex items-center gap-1.5 text-xs">
                  <AlertCircle className="size-3.5 shrink-0" />
                  <span>{replyError}</span>
                </p>
              )}

              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground font-mono text-[11px] tabular-nums">
                  {replyBody.length}/2000
                </span>

                <Button
                  type="button"
                  onClick={() => void handleSendReply()}
                  disabled={isSending || !replyBody.trim()}
                  className="h-10 gap-1.5 rounded-xl px-4 text-xs font-semibold sm:text-sm"
                  aria-label="Send reply"
                  data-testid="send-reply-btn"
                >
                  {isSending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Send
                      className="size-4"
                      strokeWidth={NAV_ICON_STROKE_WIDTH}
                    />
                  )}
                  <span>{isSending ? "Sending…" : "Send Reply"}</span>
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
