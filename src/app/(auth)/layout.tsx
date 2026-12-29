import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogoImage } from "@/components/shared/BrandLogo";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { AuthAmbientCanvas } from "@/components/layout/AuthAmbientCanvas";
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
  const year = new Date().getFullYear();

  return (
    <AuthAmbientCanvas>
      {/* Auth Shell: transparent over ambient pattern on mobile, elevated card on sm+ */}
      <div className="relative z-10 flex min-h-[100dvh] w-full flex-col justify-between bg-transparent px-4 pt-[max(env(safe-area-inset-top),1.25rem)] pb-[max(env(safe-area-inset-bottom),1.5rem)] sm:min-h-0 sm:max-w-[520px] sm:rounded-2xl sm:border sm:border-border sm:bg-card/95 sm:p-10 sm:shadow-[0_12px_36px_rgba(0,0,0,0.06)] sm:backdrop-blur-md dark:sm:shadow-[0_12px_36px_rgba(0,0,0,0.35)]">
        {/* Subtle luminous top hairline on desktop card */}
        <div
          aria-hidden="true"
          className="via-primary/60 pointer-events-none absolute inset-x-0 top-0 hidden h-px rounded-t-2xl bg-gradient-to-r from-transparent to-transparent sm:block"
        />

        {/* Top Bar: Brand Logo + Theme Toggle */}
        <header className="relative z-10 flex items-center justify-between gap-4">
          <Link
            href={ROUTES.HOME}
            className="focus-visible:ring-ring inline-flex items-center rounded-lg transition-opacity duration-200 hover:opacity-90 focus-visible:ring-2 focus-visible:outline-none"
            aria-label="Korak Digitals home"
          >
            <BrandLogoImage
              className="h-10 w-auto sm:h-11"
              priority
              alt="Korak Digitals"
            />
            <span className="sr-only">Korak Digitals</span>
          </Link>

          <ThemeToggle className="border-border bg-card/85 hover:bg-muted size-10 rounded-full border shadow-2xs backdrop-blur-sm transition-[background-color,box-shadow] duration-200 hover:shadow-xs sm:size-9" />
        </header>

        {/* Main Stage — crisp translucent surface on mobile so background pattern & glows shine around it */}
        <main className="relative z-10 mx-auto my-auto w-full py-6 sm:py-6">
          <div className="border-border/80 bg-card/85 relative overflow-hidden rounded-2xl border p-6 shadow-[0_8px_28px_rgba(0,0,0,0.05)] backdrop-blur-sm sm:overflow-visible sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none sm:backdrop-blur-none dark:bg-card/85 dark:sm:bg-transparent">
            <div
              aria-hidden="true"
              className="via-primary/55 pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent to-transparent sm:hidden"
            />
            <AuthPageTransition>{children}</AuthPageTransition>
          </div>
        </main>

        {/* Compact Mobile Footer */}
        <footer className="text-muted-foreground relative z-10 pt-2 text-center text-[11px] sm:hidden">
          © {year} Korak Digitals · Make every move easier.
        </footer>
      </div>
    </AuthAmbientCanvas>
  );
}
