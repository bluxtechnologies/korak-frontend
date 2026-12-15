import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogoImage } from "@/components/shared/BrandLogo";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { AuthHeroShowcase } from "@/components/layout/AuthHeroShowcase";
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
        {/* Left column: Clean form container on cool blue-grey / deep navy canvas */}
        <main className="relative flex flex-col justify-between p-6 sm:p-10 lg:p-12 xl:p-16">
          {/* Top-right compact theme toggle */}
          <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
            <ThemeToggle className="border-border bg-card hover:bg-muted/80 size-9 rounded-[10px] border" />
          </div>

          {/* Centered form column (400px, left-aligned content matching reference) */}
          <div className="mx-auto my-auto w-full max-w-[400px] space-y-7 pt-8 lg:pt-0">
            <div>
              <Link
                href={ROUTES.HOME}
                className="focus-visible:ring-ring inline-flex items-center rounded-md focus-visible:ring-2 focus-visible:outline-none"
                aria-label="Korak Digitals home"
              >
                <BrandLogoImage className="h-7 w-auto" priority alt="Korak Digitals" />
                <span className="sr-only">Korak Digitals</span>
              </Link>
            </div>

            <div>{children}</div>
          </div>

          {/* Minimal legal & copyright footer */}
          <footer className="text-muted-foreground mt-8 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs">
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

        {/* Right column: Full-bleed solid crimson Brand Panel (Desktop only) */}
        <section
          aria-label="Platform overview"
          className="bg-primary text-primary-foreground relative hidden flex-col justify-between overflow-hidden p-12 lg:flex xl:p-16"
        >
          {/* Subtle atmospheric circular highlights matching reference depth */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-white/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 -left-24 size-96 rounded-full bg-black/15 blur-3xl"
          />

          <div className="relative z-10 flex h-full flex-col justify-between">
            <AuthHeroShowcase />
          </div>
        </section>
      </div>
    </div>
  );
}
