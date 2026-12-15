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
    <div className="bg-background text-foreground min-h-screen">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* Left column: Clean form container on cool blue-grey / deep navy canvas with subtle ambient burgundy glow */}
        <main className="relative flex flex-col justify-between overflow-hidden p-6 sm:p-10 lg:p-12 xl:p-16">
          {/* Subtle animated ambient burgundy aura behind form column */}
          <div
            aria-hidden="true"
            className="animate-auth-orb-pulse bg-primary/[0.07] dark:bg-primary/[0.16] pointer-events-none absolute -top-28 -left-24 size-80 rounded-full blur-3xl"
          />
          <div
            aria-hidden="true"
            className="animate-auth-orb-drift bg-primary/[0.05] dark:bg-primary/[0.12] pointer-events-none absolute -right-24 -bottom-28 size-72 rounded-full blur-3xl"
          />

          {/* Top-right compact theme toggle */}
          <div className="absolute top-4 right-4 z-20 sm:top-6 sm:right-6">
            <ThemeToggle className="border-border bg-card/90 hover:bg-muted/80 size-9 rounded-[10px] border backdrop-blur-xs transition-all duration-200 hover:shadow-xs" />
          </div>

          {/* Centered form column (400px, left-aligned content) */}
          <div className="relative z-10 mx-auto my-auto w-full max-w-[400px] space-y-7 pt-8 lg:pt-0">
            <div>
              <Link
                href={ROUTES.HOME}
                className="focus-visible:ring-ring inline-flex items-center rounded-md transition-opacity duration-200 hover:opacity-90 focus-visible:ring-2 focus-visible:outline-none"
                aria-label="Korak Digitals home"
              >
                <BrandLogoImage className="h-7 w-auto" priority alt="Korak Digitals" />
                <span className="sr-only">Korak Digitals</span>
              </Link>
            </div>

            <AuthPageTransition>{children}</AuthPageTransition>
          </div>

          {/* Minimal legal & copyright footer */}
          <footer className="text-muted-foreground relative z-10 mt-8 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs">
            <Link
              href={ROUTES.PRIVACY}
              className="hover:text-foreground transition-colors"
            >
              Privacy Policy
            </Link>
            <span aria-hidden="true">&middot;</span>
            <Link
              href={ROUTES.TERMS}
              className="hover:text-foreground transition-colors"
            >
              Terms
            </Link>
            <span aria-hidden="true">&middot;</span>
            <span>&copy; 2026 Korak Digitals</span>
          </footer>
        </main>

        {/* Right column: Full-bleed solid Korak burgundy Brand Panel with layered animated glows */}
        <section
          aria-label="Platform overview"
          className="bg-primary text-primary-foreground relative hidden flex-col justify-between overflow-hidden p-12 lg:flex xl:p-16"
        >
          {/* Layered animated ambient glows for rich luminous depth */}
          <div
            aria-hidden="true"
            className="animate-auth-orb-pulse pointer-events-none absolute -top-24 -right-24 size-[26rem] rounded-full bg-rose-300/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="animate-auth-ambient-sweep pointer-events-none absolute top-1/2 left-1/2 size-[30rem] rounded-full bg-white/10 blur-[100px]"
          />
          <div
            aria-hidden="true"
            className="animate-auth-orb-drift pointer-events-none absolute -bottom-32 -left-24 size-[26rem] rounded-full bg-black/25 blur-3xl"
          />
          {/* Subtle radial dot mesh accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.9) 1px, transparent 0)",
              backgroundSize: "28px 28px",
            }}
          />

          <div className="relative z-10 flex h-full flex-col justify-between">
            <AuthHeroShowcase />
          </div>
        </section>
      </div>
    </div>
  );
}
