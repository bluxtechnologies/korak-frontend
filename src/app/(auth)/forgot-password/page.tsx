import type { Metadata } from "next";
import { PulseRippleBadge } from "@/components/landing/MotionEffects";
import { ForgotPasswordForm } from "@/features/auth/ForgotPasswordForm";
import { AuthGuestGuard } from "@/features/auth/AuthGuestGuard";

export const metadata: Metadata = {
  title: "Forgot password",
  description: "Reset your Korak Digitals account password.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthGuestGuard>
      <div className="mb-6 space-y-2.5 text-left">
        <PulseRippleBadge>Account Recovery</PulseRippleBadge>
        <div className="space-y-1">
          <h1 className="text-foreground text-2xl font-extrabold tracking-tight sm:text-[28px]">
            Forgot password
          </h1>
          <p className="text-muted-foreground text-sm">
            Enter your email and we&apos;ll send you instructions to reset your password.
          </p>
        </div>
      </div>

      <ForgotPasswordForm />
    </AuthGuestGuard>
  );
}
