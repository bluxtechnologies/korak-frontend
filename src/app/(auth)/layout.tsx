import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogoImage } from "@/components/shared/BrandLogo";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { AuthHeroShowcase } from "@/components/layout/AuthHeroShowcase";
import { AuthPageTransition } from "@/components/layout/AuthPageTransition";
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
    <div className="bg-background md:korak-auth-canvas text-foreground min-h-[100dvh]">
      <div className="mx-auto flex min-h-[100dvh] w-full flex-col justify-between md:max-w-[540px] md:justify-center md:px-6 md:py-10 lg:max-w-[1120px] lg:px-8">
        <div className="relative grid w-full flex-1 bg-background md:flex-none md:overflow-hidden md:rounded-[20px] md:border md:border-border md:bg-card md:shadow-lg lg:min-h-[680px] lg:grid-cols-2">
          <main className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden px-5 pt-[max(env(safe-area-inset-top),1.25rem)] pb-[max(env(safe-area-inset-bottom),2rem)] sm:px-8 md:min-h-0 md:overflow-visible md:p-10 lg:p-12">
            {/* Mobile-only ambient golden-yellow glow, subtle pattern & concentric ripple rings */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden md:hidden"
            >
              {/* Soft golden ambient glow top-right */}
              <div className="animate-auth-orb-pulse absolute -top-24 -right-20 size-72 rounded-full bg-primary/15 blur-3xl dark:bg-primary/12" />
              {/* Soft warm butter glow bottom-left */}
              <div className="animate-auth-orb-drift absolute -bottom-28 -left-20 size-72 rounded-full bg-butter/60 blur-3xl dark:bg-primary/10" />
              {/* Subtle geometric dot matrix pattern */}
              <svg
                className="absolute inset-0 h-full w-full opacity-[0.045] dark:opacity-[0.06]"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <pattern
                    id="korak-auth-mobile-dots"
                    width="24"
                    height="24"
                    patternUnits="userSpaceOnUse"
                  >
                    <circle cx="2" cy="2" r="1.25" fill="currentColor" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#korak-auth-mobile-dots)" />
              </svg>
              {/* Delicate concentric ripple rings anchored top-right */}
              <svg
                viewBox="0 0 240 240"
                className="korak-glow-breathe absolute -top-12 -right-12 size-56 text-primary/25 dark:text-primary/20"
                fill="none"
              >
                <circle cx="120" cy="120" r="52" stroke="currentColor" strokeWidth="1" />
                <circle cx="120" cy="120" r="82" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
                <circle cx="120" cy="120" r="112" stroke="currentColor" strokeWidth="1" strokeOpacity="0.6" />
              </svg>
            </div>

            {/* Compact app-native top header on mobile; clean top row on tablet/desktop */}
            <header className="relative z-10 flex items-center justify-between gap-4">
              <Link
                href={ROUTES.HOME}
                className="focus-visible:ring-ring inline-flex items-center rounded-md transition-opacity duration-200 hover:opacity-90 focus-visible:ring-2 focus-visible:outline-none"
                aria-label="Korak Digitals home"
              >
                <BrandLogoImage
                  className="h-10 w-auto sm:h-12"
                  priority
                  alt="Korak Digitals"
                />
                <span className="sr-only">Korak Digitals</span>
              </Link>

              <ThemeToggle className="border-border bg-card hover:bg-muted/80 size-10 rounded-lg border transition-[background-color,box-shadow] duration-200 hover:shadow-xs md:size-9" />
            </header>

            {/* Form Stage */}
            <div className="relative z-10 mx-auto my-auto w-full max-w-[420px] py-8 md:max-w-[400px] md:py-6">
              <AuthPageTransition>{children}</AuthPageTransition>
            </div>

            {/* Spacer to balance vertical centering on mobile & subtle mobile bottom accent */}
            <div className="h-2 md:hidden" aria-hidden="true" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-primary md:hidden"
            />
          </main>

          {/* Desktop split-screen brand panel */}
          <section
            aria-label="Platform overview"
            className="korak-auth-panel text-white relative hidden overflow-hidden p-12 lg:flex xl:p-16"
          >
            <div
              aria-hidden="true"
              className="animate-auth-orb-pulse pointer-events-none absolute -top-20 -right-16 size-80 rounded-full bg-primary/10 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="animate-auth-orb-drift pointer-events-none absolute -bottom-24 -left-16 size-80 rounded-full bg-butter/5 blur-3xl"
            />
            <div className="relative z-10 flex h-full w-full flex-col">
              <AuthHeroShowcase />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
