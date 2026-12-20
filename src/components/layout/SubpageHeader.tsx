"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { RippleSpans, useRipple } from "@/components/ui/ripple";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { cn } from "@/lib/utils";

export interface SubpageHeaderProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Page title rendered visually centred inside the header bar */
  title: React.ReactNode;
  /** Optional short contextual description below the header bar */
  description?: React.ReactNode;
  /** Safe fallback destination when browser history is unavailable */
  fallbackHref?: string;
  /** Accessible label for the back button */
  backLabel?: string;
  /** Optional right-side slot (kept compact; defaults to a balancing spacer) */
  rightAction?: React.ReactNode;
  /** Optional secondary action row rendered cleanly below the description */
  actions?: React.ReactNode;
  /** Whether to prefer router.back() when browser history exists */
  useHistoryBack?: boolean;
}

/**
 * Standardised App-Style Subpage Header.
 * - Left: Lucide ArrowLeft back button with safe fallback href.
 * - Centre: Visually centred page title within the header width.
 * - Optional short description & secondary action row underneath.
 */
export function SubpageHeader({
  title,
  description,
  fallbackHref = ROUTES.OVERVIEW,
  backLabel = "Go back",
  rightAction,
  actions,
  useHistoryBack = true,
  className,
  ...props
}: SubpageHeaderProps) {
  const { ripples, triggerRipple } = useRipple(420);

  const handleBackClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!useHistoryBack) return;
    if (typeof window !== "undefined" && window.history.length > 1) {
      e.preventDefault();
      window.history.back();
    }
  };

  return (
    <header
      className={cn("space-y-2.5", className)}
      data-testid="subpage-header"
      {...props}
    >
      <div className="grid min-h-11 grid-cols-[2.5rem_minmax(0,1fr)_2.5rem] items-center gap-3">
        <Link
          href={fallbackHref}
          onClick={handleBackClick}
          onPointerDown={(e) => triggerRipple(e)}
          aria-label={backLabel}
          className="border-border/80 bg-card text-foreground hover:bg-muted/80 focus-visible:ring-ring relative inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border shadow-2xs transition-[background-color,border-color,transform] duration-200 active:scale-[0.96] focus-visible:ring-2 focus-visible:outline-none"
        >
          <RippleSpans ripples={ripples} className="korak-nav-ripple bg-charcoal/15 dark:bg-primary/25 pointer-events-none absolute z-0 rounded-full" />
          <ArrowLeft
            className="relative z-10 size-5"
            strokeWidth={NAV_ICON_STROKE_WIDTH}
            aria-hidden="true"
          />
        </Link>

        <h1 className="text-foreground truncate text-center text-lg font-bold tracking-tight sm:text-xl">
          {title}
        </h1>

        {rightAction ? (
          <div className="flex items-center justify-end">{rightAction}</div>
        ) : (
          <div className="size-10 shrink-0" aria-hidden="true" />
        )}
      </div>

      {description && (
        <p className="text-muted-foreground mx-auto hidden max-w-xl text-center text-xs leading-relaxed sm:block sm:text-sm">
          {description}
        </p>
      )}

      {actions && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          {actions}
        </div>
      )}
    </header>
  );
}
