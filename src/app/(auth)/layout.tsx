import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogoImage } from "@/components/shared/BrandLogo";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { AuthPageTransition } from "@/components/layout/AuthPageTransition";
import { AnimatedMeshBackdrop } from "@/components/landing/MotionEffects";
import { ROUTES } from "@/config/navigation";

export const metadata: Metadata = {
  title: {
    template: "%s — Korak Digitals",
    default: "Korak Digitals",
  },
  description: "Sign in to manage your Korak Digitals account.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-background text-foreground sm:items-center sm:justify-center sm:px-6 sm:py-10">
      {/* Continuous Animated Gradient Mesh & Ambient Gold Glows */}
      <AnimatedMeshBackdrop intensity="normal" />

      {/* Centered Frosted Glass Auth Card */}
      <div className="relative z-10 flex min-h-[100dvh] w-full flex-col justify-between bg-background/85 px-5 pt-[max(env(safe-area-inset-top),1.25rem)] pb-[max(env(safe-area-inset-bottom),2rem)] backdrop-blur-xl sm:min-h-0 sm:max-w-[540px] sm:rounded-[24px] sm:border sm:border-border/80 sm:bg-card/85 sm:p-10 sm:shadow-[0_24px_60px_rgba(0,0,0,0.08)] dark:sm:shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
        {/* Subtle luminous top hairline on card */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute inset-x-0 top-0 h-px rounded-t-[24px] bg-gradient-to-r from-transparent via-primary/50 to-transparent"
        />

        {/* Top Bar: Brand Logo + Theme Toggle */}
        <header className="relative z-10 flex items-center justify-between gap-4">
          <Link
            href={ROUTES.HOME}
            className="focus-visible:ring-ring inline-flex items-center rounded-md transition-opacity duration-200 hover:opacity-90 focus-visible:ring-2 focus-visible:outline-none"
            aria-label="Korak Digitals home"
          >
            <BrandLogoImage
              className="h-10 w-auto sm:h-11"
              priority
              alt="Korak Digitals"
            />
            <span className="sr-only">Korak Digitals</span>
          </Link>

          <ThemeToggle className="border-border/80 bg-background/80 hover:bg-muted/80 size-10 rounded-full border backdrop-blur-md transition-[background-color,box-shadow] duration-200 hover:shadow-xs sm:size-9" />
        </header>

        {/* Form Stage */}
        <main className="relative z-10 mx-auto my-auto w-full py-8 sm:py-6">
          <AuthPageTransition>{children}</AuthPageTransition>
        </main>

        {/* Mobile bottom accent */}
        <div className="h-2 sm:hidden" aria-hidden="true" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-primary sm:hidden"
        />
      </div>
    </div>
  );
}
