"use client";

import * as React from "react";
import { toast } from "sonner";
import { Shield, Trash2, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/shared/EmptyState";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/formatters";
import { revokeTrustedDevice, type TrustedDevice } from "./api";

export interface TrustedDevicesCardProps {
  devices: TrustedDevice[];
  onDeviceRevoked?: (deviceId: string) => void;
  className?: string;
}

/**
 * TrustedDevicesCard (F13.4).
 * Lists recognized customer devices and provides verified revocation
 * with destructive confirmation per Doc 04 §5 and Doc 08 §4.
 */
export function TrustedDevicesCard({
  devices: initialDevices,
  onDeviceRevoked,
  className,
}: TrustedDevicesCardProps) {
  const [revokedDeviceIds, setRevokedDeviceIds] = React.useState<string[]>([]);
  const [targetDevice, setTargetDevice] = React.useState<TrustedDevice | null>(
    null
  );
  const [isRevoking, setIsRevoking] = React.useState(false);

  const devices = initialDevices.filter(
    (d) => !revokedDeviceIds.includes(d.id)
  );

  const handleRevoke = async () => {
    if (!targetDevice) return;

    setIsRevoking(true);
    try {
      await revokeTrustedDevice(targetDevice.id);
      toast.success(`Revoked trust for ${targetDevice.device_name}.`);
      setRevokedDeviceIds((prev) => [...prev, targetDevice.id]);
      onDeviceRevoked?.(targetDevice.id);
      setTargetDevice(null);
    } catch {
      toast.error("Failed to revoke device. Please try again.");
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
        data-testid="trusted-devices-card"
      >
        <CardHeader className="p-4 sm:p-5 pb-4 border-b border-border/60">
          <CardTitle className="text-sm sm:text-base font-bold text-foreground">
            Trusted Devices
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground mt-0.5">
            Recognized browsers and devices that bypass the secondary OTP verification prompt
          </CardDescription>
        </CardHeader>

        <CardContent className="p-4 sm:p-5 pt-0">
          {devices.length === 0 ? (
            <EmptyState
              icon={Shield}
              title="No trusted devices"
              description="You have no saved trusted devices. Each login from an unrecognised browser will prompt for an email OTP."
              bordered={false}
              className="py-10"
            />
          ) : (
            <div className="divide-y divide-border/60">
              {devices.map((device) => (
                <div
                  key={device.id}
                  className="flex items-center justify-between gap-3 py-3.5 first:pt-4 last:pb-0"
                  data-testid={`trusted-device-${device.id}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      aria-hidden="true"
                      className="flex size-10 shrink-0 items-center justify-center rounded-[12px] border border-border bg-muted/50 text-muted-foreground"
                    >
                      <Smartphone className="size-4.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground truncate">
                        {device.device_name}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">
                        {device.ip_address} • Trusted on{" "}
                        {formatDate(device.trusted_at, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setTargetDevice(device)}
                    className="rounded-[10px] text-muted-foreground hover:text-destructive hover:bg-destructive-surface h-8 px-2.5 text-xs gap-1.5 shrink-0"
                    aria-label={`Revoke ${device.device_name}`}
                  >
                    <Trash2 className="size-3.5" />
                    <span>Revoke</span>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Destructive Confirm Dialog per F13 requirement */}
      <ConfirmDialog
        open={Boolean(targetDevice)}
        onOpenChange={(open) => {
          if (!open) setTargetDevice(null);
        }}
        title="Revoke trusted device?"
        description={
          targetDevice
            ? `Are you sure you want to revoke trust for "${targetDevice.device_name}"? The next time you sign in from this device, you will be required to enter an OTP verification code sent to your email.`
            : ""
        }
        confirmText="Revoke device"
        variant="destructive"
        isLoading={isRevoking}
        onConfirm={handleRevoke}
      />
    </>
  );
}
