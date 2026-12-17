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
    <div className="korak-auth-canvas text-foreground min-h-screen">
      <div className="mx-auto flex min-h-screen w-full max-w-[1120px] items-center px-4 py-6 sm:px-8 sm:py-10">
        <div className="border-border/80 bg-card grid w-full overflow-hidden rounded-[28px] border shadow-[var(--shadow-floating)] lg:min-h-[680px] lg:grid-cols-2">
          <main className="relative flex flex-col justify-between p-6 sm:p-10 lg:p-12">
            <div className="bg-primary text-primary-foreground -mx-6 -mt-6 mb-6 py-5 pr-16 pl-6 lg:hidden">
              <p className="text-base font-semibold tracking-tight">
                Everything digital. One platform.
              </p>
              <p className="mt-1 text-sm text-white/80">
                Your everyday connectivity and digital services, brought together
                in one place.
              </p>
            </div>

            <div className="absolute top-4 right-4 z-20 sm:top-6 sm:right-6">
              <ThemeToggle className="border-border bg-card/90 hover:bg-muted/80 size-9 rounded-[10px] border transition-[background-color,box-shadow] duration-150 hover:shadow-xs" />
            </div>

            <div className="relative z-10 mx-auto my-auto w-full max-w-[400px] space-y-7 lg:pt-0">
              <div>
                <Link
                  href={ROUTES.HOME}
                  className="focus-visible:ring-ring inline-flex items-center rounded-md transition-opacity duration-200 hover:opacity-90 focus-visible:ring-2 focus-visible:outline-none"
                  aria-label="Korak Digitals home"
                >
                  <BrandLogoImage
                    className="h-9 w-auto"
                    priority
                    alt="Korak Digitals"
                  />
                  <span className="sr-only">Korak Digitals</span>
                </Link>
              </div>

              <AuthPageTransition>{children}</AuthPageTransition>
            </div>

          </main>

          <section
            aria-label="Platform overview"
            className="korak-auth-panel text-primary-foreground relative hidden overflow-hidden p-12 lg:flex xl:p-16"
          >
            <div
              aria-hidden="true"
              className="animate-auth-orb-pulse pointer-events-none absolute -top-20 -right-16 size-80 rounded-full bg-white/15 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="animate-auth-orb-drift pointer-events-none absolute -bottom-24 -left-16 size-80 rounded-full bg-black/20 blur-3xl"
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
