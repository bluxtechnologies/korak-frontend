"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, RefreshCw, Wallet, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { cn } from "@/lib/utils";

export interface ServiceUnavailableProps {
  /** Headline displayed prominently (from backend `unavailable_headline`) */
  headline?: string;
  /** Maintenance body message (from backend `maintenance_message` or `message`) */
  message?: string | null;
  /** Status badge label (defaults to "Scheduled Maintenance") */
  badgeLabel?: string;
  /** Optional retry callback */
  onRetry?: () => void;
  /** Pending state while retrying */
  isRetrying?: boolean;
  /** Optional test ID override */
  testId?: string;
  className?: string;
}

export function ServiceUnavailable({
  headline = "Service Unavailable",
  message = "This service is currently undergoing scheduled maintenance. Please check back shortly.",
  badgeLabel = "Scheduled Maintenance",
  onRetry,
  isRetrying = false,
  testId = "service-unavailable",
  className,
}: ServiceUnavailableProps) {
  return (
    <div
      className={cn(
        "flex min-h-[55vh] w-full items-center justify-center py-8",
        className
      )}
      data-testid={testId}
      role="status"
      aria-live="polite"
    >
      <Card className="border-border bg-card w-full max-w-lg rounded-[10px] border shadow-none">
        <CardContent className="flex flex-col items-center p-6 text-center sm:p-10">
          <div className="bg-warning-surface border-warning-border text-warning mb-4 flex size-14 items-center justify-center rounded-[10px] border">
            <Wrench
              className="size-6"
              strokeWidth={NAV_ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
          </div>

          <Badge
            variant="outline"
            className="border-warning-border bg-warning-surface text-warning mb-3 rounded-md px-2.5 py-0.5 text-[11px] font-semibold"
          >
            {badgeLabel}
          </Badge>

          <h1 className="text-foreground text-xl font-bold tracking-tight sm:text-2xl">
            {headline}
          </h1>

          <p className="text-muted-foreground mt-2.5 max-w-md text-sm leading-relaxed">
            {message ||
              "This service is currently undergoing scheduled maintenance. Please check back shortly."}
          </p>

          <div className="mt-6 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center sm:justify-center">
            <Button
              asChild
              className="bg-primary text-primary-foreground hover:bg-primary/90 h-10 gap-2 rounded-[10px] px-5 text-xs font-semibold shadow-none"
            >
              <Link href={ROUTES.OVERVIEW}>
                <ArrowLeft
                  className="size-3.5"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <span>Back to Home</span>
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              className="border-border bg-card hover:bg-muted/60 h-10 gap-2 rounded-[10px] px-4 text-xs font-semibold shadow-none"
            >
              <Link href={ROUTES.WALLET}>
                <Wallet
                  className="size-3.5"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <span>Check Wallet</span>
              </Link>
            </Button>

            {onRetry && (
              <Button
                type="button"
                variant="outline"
                onClick={onRetry}
                disabled={isRetrying}
                className="border-border bg-card hover:bg-muted/60 h-10 gap-2 rounded-[10px] px-4 text-xs font-semibold shadow-none"
              >
                <RefreshCw
                  className={cn("size-3.5", isRetrying && "animate-spin")}
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <span>{isRetrying ? "Checking..." : "Retry"}</span>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
