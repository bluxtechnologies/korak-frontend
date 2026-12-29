import type { Metadata } from "next";
import { Suspense } from "react";
import { PulseRippleBadge } from "@/components/landing/MotionEffects";
import { ResetPasswordForm } from "@/features/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset password",
  description: "Set a new password for your Korak Digitals account.",
};

export default function ResetPasswordPage() {
  return (
    <>
      <div className="mb-6 space-y-2.5 text-center">
        <div className="flex justify-center">
          <PulseRippleBadge>Password Security</PulseRippleBadge>
        </div>
        <div className="space-y-1">
          <h1 className="text-foreground text-2xl font-extrabold tracking-tight sm:text-[28px]">
            Reset password
          </h1>
          <p className="text-muted-foreground text-sm">
            Enter and confirm your new password below.
          </p>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="h-48 animate-pulse rounded-md bg-muted/30" />
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </>
  );
}
