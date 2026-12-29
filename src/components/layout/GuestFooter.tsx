import * as React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { GUEST_CONTENT } from "@/config/guest-content";
import { cn } from "@/lib/utils";

const CURRENT_YEAR = new Date().getFullYear();
const linkClass =
  "text-muted-foreground transition-colors duration-200 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded";

export function GuestFooter({ className }: { className?: string }) {
  const { brand, footer, services } = GUEST_CONTENT;

  return (
    <footer
      className={cn("border-border bg-card relative border-t", className)}
    >
      {/* Subtle KORAK golden top hairline */}
      <div
        aria-hidden="true"
        className="via-primary/45 pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent to-transparent"
      />

      <div className="mx-auto max-w-[1200px] px-5 py-12 sm:px-7 lg:px-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3.5">
            <BrandLogo href="/" />
            <p className="text-muted-foreground max-w-xs text-xs leading-relaxed">
              {footer.description}
            </p>
            <p className="text-foreground text-xs font-semibold">
              {brand.tagline}
            </p>
          </div>

          <nav aria-label="Services" className="space-y-3">
            <h3 className="text-foreground text-xs font-semibold tracking-wider uppercase">
              Services
            </h3>
            <ul className="space-y-2.5 text-xs">
              {services.items.map((item) => (
                <li key={item.id}>
                  <a href="#services" className={linkClass}>
                    {item.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Company" className="space-y-3">
            <h3 className="text-foreground text-xs font-semibold tracking-wider uppercase">
              Company
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/about" className={linkClass}>
                  About
                </Link>
              </li>
              <li>
                <a href="#contact" className={linkClass}>
                  Contact
                </a>
              </li>
              <li>
                <Link href="/login" className={linkClass}>
                  {footer.links.login}
                </Link>
              </li>
              <li>
                <Link href="/register" className={linkClass}>
                  {footer.links.register}
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Legal" className="space-y-3">
            <h3 className="text-foreground text-xs font-semibold tracking-wider uppercase">
              Legal
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/terms" className={linkClass}>
                  {footer.links.terms}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className={linkClass}>
                  {footer.links.privacy}
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="border-border text-muted-foreground mt-10 flex flex-col gap-3 border-t pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>© {CURRENT_YEAR} Korak Digitals. All rights reserved.</p>
          <p className="text-[11px]">KORAK by Korak Digitals</p>
        </div>
      </div>
    </footer>
  );
}
