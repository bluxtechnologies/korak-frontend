"use client";

import * as React from "react";
import { toast } from "sonner";
import { ShieldCheck, Smartphone, Loader2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { getSafeErrorMessage } from "@/lib/api/errors";
import { toggleDeviceVerification } from "./api";

export interface DeviceVerificationCardProps {
  /** Initial enabled state from customer profile */
  enabled?: boolean;
  /** Callback fired after verification setting is successfully toggled */
  onStatusChanged?: (enabled: boolean) => void;
  className?: string;
}

/**
 * DeviceVerificationCard.
 * Opt-in toggle allowing customers to enable or disable email OTP challenges
 * for unrecognized devices and browsers per Backend Handoff.
 */
export function DeviceVerificationCard({
  enabled: initialEnabled = false,
  onStatusChanged,
  className,
}: DeviceVerificationCardProps) {
  const [overrideState, setOverrideState] = React.useState<{
    base: boolean;
    value: boolean;
  } | null>(null);
  const [isLoading, setIsLoading] = React.useState<boolean>(false);

  const enabled =
    overrideState && overrideState.base === initialEnabled
      ? overrideState.value
      : initialEnabled;

  const setEnabled = (value: boolean) => {
    setOverrideState({ base: initialEnabled, value });
  };

  const handleToggle = async (checked: boolean) => {
    setIsLoading(true);
    // Optimistically update
    setEnabled(checked);

    try {
      const updated = await toggleDeviceVerification(checked);
      const newStatus = updated.device_verification_enabled ?? checked;
      setEnabled(newStatus);
      toast.success(
        newStatus
          ? "Device verification enabled. You will receive an OTP when logging in from new devices."
          : "Device verification disabled."
      );
      onStatusChanged?.(newStatus);
    } catch (err: unknown) {
      // Revert switch state on error
      setEnabled(!checked);
      const safeMessage = getSafeErrorMessage(
        err,
        "Failed to update security settings."
      );
      toast.error(safeMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card
      className={cn(
        "rounded-[16px] border-border bg-card shadow-none overflow-hidden",
        className
      )}
      data-testid="device-verification-card"
    >
      <CardHeader className="p-4 sm:p-5 pb-4 border-b border-border/60">
        <div className="flex items-start sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-[12px] border border-primary/20 bg-primary/10 text-primary-text"
            >
              <Smartphone className="size-4.5" />
            </div>
            <div className="min-w-0">
              <CardTitle className="text-sm sm:text-base font-bold text-foreground flex items-center gap-2 flex-wrap">
                <span>Device Verification (OTP)</span>
                <Badge
                  variant={enabled ? "success" : "secondary"}
                  className="text-[10px] font-semibold tracking-tight uppercase"
                >
                  {enabled ? "Active" : "Disabled"}
                </Badge>
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground mt-0.5">
                Require an email verification code whenever you log in from an unrecognized device or browser
              </CardDescription>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 pt-0.5 sm:pt-0">
            {isLoading && (
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" aria-hidden="true" />
            )}
            <Switch
              id="device-verification-toggle"
              aria-label="Toggle device verification"
              checked={enabled}
              disabled={isLoading}
              onCheckedChange={handleToggle}
              data-testid="device-verification-switch"
            />
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-5 pt-4 text-xs text-muted-foreground">
        <div className="flex items-start gap-2.5 rounded-[12px] bg-muted/40 p-3">
          <ShieldCheck className="h-4 w-4 text-primary-text shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            When turned <strong>ON</strong>, any login from a new computer, phone, or browser will send a secure 6-digit confirmation code to your email address before granting access.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
