"use client";

import * as React from "react";
import { toast } from "sonner";
import { Laptop, Smartphone, Tablet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/formatters";
import { revokeOtherSessions, type ActiveSession } from "./api";

export interface ActiveSessionsCardProps {
  sessions: ActiveSession[];
  onSessionsRevoked?: () => void;
  className?: string;
}

const DEVICE_ICONS = {
  desktop: Laptop,
  mobile: Smartphone,
  tablet: Tablet,
};

/**
 * ActiveSessionsCard (F13.3).
 * Lists active sessions and allows customers to sign out other devices,
 * with destructive confirmation per Doc 05 §4 & Doc 08 §3.
 */
export function ActiveSessionsCard({
  sessions: initialSessions,
  onSessionsRevoked,
  className,
}: ActiveSessionsCardProps) {
  const [revokedIds, setRevokedIds] = React.useState<string[]>([]);
  const [isConfirmOpen, setIsConfirmOpen] = React.useState(false);
  const [isRevoking, setIsRevoking] = React.useState(false);

  const sessions = initialSessions.filter((s) => !revokedIds.includes(s.id));
  const otherSessionsCount = sessions.filter((s) => !s.is_current).length;

  const handleRevokeOthers = async () => {
    setIsRevoking(true);
    try {
      await revokeOtherSessions();
      toast.success("All other active sessions have been signed out.");
      setRevokedIds((prev) => [
        ...prev,
        ...initialSessions.filter((s) => !s.is_current).map((s) => s.id),
      ]);
      setIsConfirmOpen(false);
      onSessionsRevoked?.();
    } catch {
      toast.error("Failed to sign out other sessions. Please try again.");
    } finally {
      setIsRevoking(false);
    }
  };

  return (
    <>
      <Card
        className={cn(
          "rounded-[16px] border-border bg-card shadow-none overflow-hidden",
          className
        )}
        data-testid="active-sessions-card"
      >
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 sm:p-5 pb-4 space-y-2 sm:space-y-0 border-b border-border/60">
          <div>
            <CardTitle className="text-sm sm:text-base font-bold text-foreground">
              Active Sessions
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground mt-0.5">
              Devices currently signed in to your Korak Digitals account
            </CardDescription>
          </div>

          {otherSessionsCount > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsConfirmOpen(true)}
              className="rounded-[10px] text-destructive hover:bg-destructive-surface hover:text-destructive text-xs h-8 self-start sm:self-auto"
              data-testid="revoke-others-button"
            >
              Sign out other sessions
            </Button>
          )}
        </CardHeader>

        <CardContent className="p-4 sm:p-5 divide-y divide-border/60">
          {sessions.map((session) => {
            const Icon = DEVICE_ICONS[session.device_type] ?? Laptop;

            return (
              <div
                key={session.id}
                className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                data-testid={`session-item-${session.id}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    aria-hidden="true"
                    className="flex size-10 shrink-0 items-center justify-center rounded-[12px] border border-border bg-muted/50 text-muted-foreground"
                  >
                    <Icon className="size-4.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-xs font-semibold text-foreground truncate">
                        {session.browser}
                      </p>
                      {session.is_current && (
                        <Badge variant="success">Current Session</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">
                      {session.ip_address}
                      {session.location ? ` • ${session.location}` : ""}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[11px] font-medium text-muted-foreground block">
                    {session.is_current
                      ? "Active now"
                      : `Last active ${formatDate(session.last_active_at, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}`}
                  </span>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Destructive Confirm Dialog per F13 requirement */}
      <ConfirmDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title="Sign out other active sessions?"
        description="Are you sure you want to sign out all other devices? Any session on other phones, laptops, or browsers will be terminated immediately. You will remain signed in on this current browser."
        confirmText="Sign out other sessions"
        variant="destructive"
        isLoading={isRevoking}
        onConfirm={handleRevokeOthers}
      />
    </>
  );
}
