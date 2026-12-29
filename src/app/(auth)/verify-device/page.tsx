import type { Metadata } from "next";
import { Suspense } from "react";
import { PulseRippleBadge } from "@/components/landing/MotionEffects";
import { VerifyDeviceForm } from "@/features/auth/VerifyDeviceForm";

export const metadata: Metadata = {
  title: "Verify Device",
  description: "Verify your unrecognised device with the one-time code sent to your email.",
};

export default function VerifyDevicePage() {
  return (
    <>
      <div className="mb-6 space-y-2.5 text-center">
        <div className="flex justify-center">
          <PulseRippleBadge>Device Security</PulseRippleBadge>
        </div>
        <div className="space-y-1">
          <h1 className="text-foreground text-2xl font-extrabold tracking-tight sm:text-[28px]">
            Verify device
          </h1>
          <p className="text-muted-foreground text-sm">
            Confirm your identity to finish signing in.
          </p>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="h-48 animate-pulse rounded-md bg-muted/30" />
        }
      >
        <VerifyDeviceForm />
      </Suspense>
    </>
  );
}
