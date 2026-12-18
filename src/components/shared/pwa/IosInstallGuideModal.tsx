"use client";

import * as React from "react";
import { PlusSquare, Share, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { NAV_ICON_STROKE_WIDTH } from "@/config/navigation";

export interface IosInstallGuideModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Step-by-step Safari instructions modal for iOS / iPadOS users, since iOS Safari
 * does not expose the native beforeinstallprompt event.
 */
export function IosInstallGuideModal({
  open,
  onOpenChange,
}: IosInstallGuideModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="border-border bg-background max-w-md rounded-[10px] p-6"
        data-testid="ios-install-guide-modal"
      >
        <DialogHeader className="space-y-2 text-left">
          <div className="bg-butter text-charcoal border-primary/30 dark:bg-primary/15 dark:text-primary flex size-10 items-center justify-center rounded-[10px] border">
            <Smartphone
              className="size-5"
              strokeWidth={NAV_ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
          </div>
          <DialogTitle className="text-foreground text-lg font-semibold tracking-tight">
            Add Korak to Home Screen
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm leading-relaxed">
            Install Korak Digitals on your iPhone or iPad for faster access to
            airtime, data bundles, and your wallet.
          </DialogDescription>
        </DialogHeader>

        <ol className="space-y-3 py-2">
          <li className="border-border bg-muted/40 flex items-start gap-3 rounded-[10px] border p-3.5">
            <div className="bg-background border-border text-primary flex size-8 shrink-0 items-center justify-center rounded-[10px] border">
              <Share
                className="size-4"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            </div>
            <div className="space-y-0.5 text-sm">
              <p className="text-foreground font-semibold">
                1. Tap the Share button
              </p>
              <p className="text-muted-foreground text-xs leading-relaxed">
                Look for the square icon with an upward arrow in Safari&apos;s
                bottom (or top) toolbar.
              </p>
            </div>
          </li>

          <li className="border-border bg-muted/40 flex items-start gap-3 rounded-[10px] border p-3.5">
            <div className="bg-background border-border text-primary flex size-8 shrink-0 items-center justify-center rounded-[10px] border">
              <PlusSquare
                className="size-4"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            </div>
            <div className="space-y-0.5 text-sm">
              <p className="text-foreground font-semibold">
                2. Tap &ldquo;Add to Home Screen&rdquo;
              </p>
              <p className="text-muted-foreground text-xs leading-relaxed">
                Scroll down the share sheet, select{" "}
                <strong className="text-foreground font-medium">
                  Add to Home Screen
                </strong>
                , then tap{" "}
                <strong className="text-foreground font-medium">Add</strong>.
              </p>
            </div>
          </li>
        </ol>

        <DialogFooter className="pt-1">
          <Button
            type="button"
            onClick={() => onOpenChange(false)}
            className="bg-primary text-primary-foreground hover:bg-primary/90 h-10 w-full rounded-[10px] text-sm font-semibold sm:w-auto sm:px-6"
          >
            Got it
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
