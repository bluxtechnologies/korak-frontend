"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import { motion } from "motion/react";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/config/navigation";
import { cn } from "@/lib/utils";

export interface NavLinkItem {
  label: string;
  href: string;
}

export const LANDING_NAV_LINKS: NavLinkItem[] = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/#services" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "About", href: "/about" },
];

export interface LandingNavbarProps {
  className?: string;
  navLinks?: NavLinkItem[];
  loginHref?: string;
  registerHref?: string;
  /** When true, swaps Log In / Get Started CTAs for a Go to Dashboard CTA */
  isAuthenticated?: boolean;
  dashboardHref?: string;
}

/**
 * LandingNavbar (Phase 01)
 *
 * Minimal Editorial SaaS + Premium Fintech navigation bar.
 * Follows Formcarry's clean horizontal layout with KORAK's burgundy identity:
 * - Left: Official KORAK brand logo
 * - Center: Evenly spaced, restrained typography links (Home, Services, How It Works, Pricing)
 * - Right: Account actions (text "Log In" + primary burgundy "Get Started" CTA)
 * - Mobile: Accessible slide-down menu with touch-friendly 44px hit targets.
 */
export function LandingNavbar({
  className,
  navLinks = LANDING_NAV_LINKS,
  loginHref = "/login",
  registerHref = "/register",
  isAuthenticated = false,
  dashboardHref = ROUTES.OVERVIEW,
}: LandingNavbarProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [clickedHash, setClickedHash] = React.useState<string | null>(null);

  const activeSection =
    pathname === "/about"
      ? "/about"
      : pathname === "/" && clickedHash
      ? clickedHash
      : pathname === "/"
      ? "/"
      : "";

  // Listen to Escape key to close mobile menu
  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  // Prevent background scroll when mobile menu is open
  React.useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur-xl transition-[background-color,border-color] duration-200",
        className
      )}
    >
      <div className="mx-auto flex h-18 max-w-[1200px] items-center justify-between px-5 sm:px-7 lg:px-10">
        {/* Left: Brand Logo */}
        <div className="flex items-center">
          <BrandLogo
            href="/"
            variant="full"
            size="md"
            priority={true}
            className="hover:opacity-90 transition-opacity"
          />
        </div>

        {/* Center: Desktop Navigation Links */}
        <nav
          className="hidden md:flex items-center gap-1 rounded-full border border-border/60 bg-muted/40 p-1 backdrop-blur-md"
          aria-label="Main Navigation"
        >
          {navLinks.map((link) => {
            const isActive = activeSection === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() =>
                  setClickedHash(link.href.includes("#") ? link.href : null)
                }
                className={cn(
                  "relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-200 select-none",
                  isActive
                    ? "text-foreground font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="landingNavActivePill"
                    className="absolute inset-0 rounded-full bg-card border border-border/70 shadow-2xs"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right: Account actions & Theme Toggle */}
        <div className="hidden md:flex items-center gap-3">
          <ThemeToggle />
          {isAuthenticated ? (
            <Button
              asChild
              size="sm"
              className="h-10 px-5 text-sm font-semibold rounded-full shadow-[0_0_24px_rgba(245,196,0,0.28)] hover:shadow-[0_0_32px_rgba(245,196,0,0.45)] transition-all"
            >
              <Link href={dashboardHref}>
                <span>Go to Dashboard</span>
                <ArrowRight className="ml-1.5 size-4" aria-hidden="true" />
              </Link>
            </Button>
          ) : (
            <>
              <Link
                href={loginHref}
                className="px-4 py-2 text-sm font-medium text-foreground hover:text-primary-text transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full"
              >
                Log In
              </Link>
              <Button
                asChild
                size="sm"
                className="h-10 px-5 text-sm font-semibold rounded-full shadow-[0_0_24px_rgba(245,196,0,0.28)] hover:shadow-[0_0_32px_rgba(245,196,0,0.45)] transition-all"
              >
                <Link href={registerHref}>Get Started</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            className="flex size-10 items-center justify-center rounded-lg border border-border/80 bg-background text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring transition-colors"
          >
            {mobileMenuOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer / Panel */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className="fixed inset-x-0 top-18 z-50 border-b border-border bg-background/98 p-6 shadow-2xl backdrop-blur-xl md:hidden animate-in slide-in-from-top-2 duration-200"
        >
          <nav className="flex flex-col gap-4" aria-label="Mobile Navigation Links">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center rounded-lg px-3 py-2.5 text-base font-medium text-foreground hover:bg-muted hover:text-primary transition-colors"
              >
                {link.label}
              </Link>
            ))}

            <div className="my-2 h-px w-full bg-border/80" />

            {/* Mobile Account actions */}
            <div className="flex flex-col gap-3 pt-1">
              {isAuthenticated ? (
                <Button
                  asChild
                  size="lg"
                  className="w-full justify-center h-11 text-sm font-semibold rounded-[10px] bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.98] transition-all shadow-xs"
                >
                  <Link href={dashboardHref} onClick={() => setMobileMenuOpen(false)}>
                    <span>Go to Dashboard</span>
                    <ArrowRight className="ml-1.5 size-4" aria-hidden="true" />
                  </Link>
                </Button>
              ) : (
                <>
                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="w-full justify-center h-11 text-sm font-semibold rounded-[10px] border-border"
                  >
                    <Link href={loginHref} onClick={() => setMobileMenuOpen(false)}>
                      Log In
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    className="w-full justify-center h-11 text-sm font-semibold rounded-[10px] bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.98] transition-all shadow-xs"
                  >
                    <Link href={registerHref} onClick={() => setMobileMenuOpen(false)}>
                      Get Started
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
