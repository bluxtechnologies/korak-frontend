"use client";

import * as React from "react";
import { Download, Smartphone, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NAV_ICON_STROKE_WIDTH } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { useOptionalPwaInstall } from "./PwaInstallProvider";

export interface PwaInstallBannerProps {
  className?: string;
}

/**
 * Subtle, dismissible "Add to Home Screen" prompt card displayed inside the Dashboard.
 * Automatically hides when:
 * - Already installed / running in standalone mode
 * - Browser cannot offer install (neither beforeinstallprompt nor iOS Safari)
 * - Dismissed within the 7-day snooze window
 */
export function PwaInstallBanner({ className }: PwaInstallBannerProps) {
  const pwa = useOptionalPwaInstall();

  if (!pwa || pwa.isInstalled || pwa.isBannerDismissed || !pwa.canOfferInstall) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Install Korak Digitals app"
      data-testid="pwa-install-banner"
      className={cn(
        "border-border bg-card flex flex-col gap-3 rounded-[10px] border px-4 py-3 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <div className="flex min-w-0 items-start gap-3 sm:items-center">
        <div className="bg-butter text-charcoal border-primary/30 dark:bg-primary/15 dark:text-primary flex size-9 shrink-0 items-center justify-center rounded-[10px] border">
          <Smartphone
            className="size-4.5"
            strokeWidth={NAV_ICON_STROKE_WIDTH}
            aria-hidden="true"
          />
        </div>
        <div className="min-w-0 space-y-0.5">
          <p className="text-foreground text-sm font-semibold leading-tight">
            Add Korak to your home screen
          </p>
          <p className="text-muted-foreground text-xs leading-relaxed">
            Launch Korak Digitals in one tap for faster airtime, data, and
            wallet access.
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
        <Button
          type="button"
          size="sm"
          onClick={() => void pwa.promptInstall()}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-8.5 rounded-[10px] px-3.5 text-xs font-semibold"
        >
          <Download
            className="mr-1.5 size-3.5"
            strokeWidth={NAV_ICON_STROKE_WIDTH}
            aria-hidden="true"
          />
          <span>{pwa.isIOS ? "How to Install" : "Install App"}</span>
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={pwa.dismissBanner}
          aria-label="Dismiss install prompt for 7 days"
          className="text-muted-foreground hover:text-foreground size-8.5 rounded-[10px]"
        >
          <X
            className="size-4"
            strokeWidth={NAV_ICON_STROKE_WIDTH}
            aria-hidden="true"
          />
        </Button>
      </div>
    </div>
  );
}
