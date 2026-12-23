import * as React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { GUEST_CONTENT } from "@/config/guest-content";
import { cn } from "@/lib/utils";

const CURRENT_YEAR = new Date().getFullYear();
const linkClass = "text-muted-foreground transition-colors hover:text-foreground";

export function GuestFooter({ className }: { className?: string }) {
  const { footer, services } = GUEST_CONTENT;

  return (
    <footer className={cn("relative border-t border-border/80 bg-card/70 backdrop-blur-md", className)}>
      {/* Subtle luminous hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
      />
      <div className="mx-auto max-w-[1200px] px-5 py-12 sm:px-7 lg:px-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-4">
            <BrandLogo href="/" />
            <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">{footer.description}</p>
            <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-background/80 px-3 py-1 text-[11px] font-medium text-muted-foreground">
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
              <span>All digital services online</span>
            </div>
          </div>

          <nav aria-label="Services" className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">Services</h3>
            <ul className="space-y-2.5 text-xs">
              {services.items.map((item) => (
                <li key={item.id}>
                  <a href="#services" className={linkClass}>{item.title}</a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Company" className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">Company</h3>
            <ul className="space-y-2.5 text-xs">
              <li><a href="#contact" className={linkClass}>Contact</a></li>
              <li><Link href="/login" className={linkClass}>{footer.links.login}</Link></li>
              <li><Link href="/register" className={linkClass}>{footer.links.register}</Link></li>
            </ul>
          </nav>

          <nav aria-label="Legal" className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">Legal</h3>
            <ul className="space-y-2.5 text-xs">
              <li><Link href="/terms" className={linkClass}>{footer.links.terms}</Link></li>
              <li><Link href="/privacy" className={linkClass}>{footer.links.privacy}</Link></li>
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-border/80 pt-6 text-xs text-muted-foreground">
          <p>© {CURRENT_YEAR} Korak Digitals. All rights reserved.</p>
          <p className="text-[11px]">Instant digital utility & fintech infrastructure</p>
        </div>
      </div>
    </footer>
  );
}
