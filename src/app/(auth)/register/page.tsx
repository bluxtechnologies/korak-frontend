import type { Metadata } from "next";
import Link from "next/link";
import { ROUTES } from "@/config/navigation";
import { PulseRippleBadge } from "@/components/landing/MotionEffects";
import { RegisterForm } from "@/features/auth/RegisterForm";
import { AuthGuestGuard } from "@/features/auth/AuthGuestGuard";

export const metadata: Metadata = {
  title: "Create account",
  description:
    "Create your Korak Digitals account to get started with airtime, data, VPN, and social media services.",
};

export default function RegisterPage() {
  return (
    <AuthGuestGuard>
      {/* Page heading */}
      <div className="mb-6 space-y-2.5 text-left">
        <PulseRippleBadge>Get Started</PulseRippleBadge>
        <div className="space-y-1">
          <h1 className="text-foreground text-2xl font-extrabold tracking-tight text-balance sm:text-[28px]">
            Create account
          </h1>
          <p className="text-muted-foreground text-sm text-pretty">
            Join Korak Digitals and get access to airtime, data, VPN, and everyday digital services.
          </p>
        </div>
      </div>

      <RegisterForm />

      {/* Sign-in link */}
      <p className="text-muted-foreground mt-6 text-center text-sm">
        Already have an account?{" "}
        <Link
          href={ROUTES.LOGIN}
          className="text-primary-text hover:opacity-80 focus-visible:ring-ring rounded-sm font-semibold underline-offset-4 transition-colors hover:underline focus-visible:ring-1 focus-visible:outline-none"
        >
          Sign in
        </Link>
      </p>
    </AuthGuestGuard>
  );
}
