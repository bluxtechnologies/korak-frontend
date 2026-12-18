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
    <footer className={cn("border-t border-border bg-card", className)}>
      <div className="mx-auto max-w-[1200px] px-5 py-12 sm:px-7 lg:px-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <BrandLogo href="/" />
            <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">{footer.description}</p>
          </div>

          <nav aria-label="Services" className="space-y-3">
            <h3 className="text-xs font-semibold text-foreground">Services</h3>
            <ul className="space-y-2 text-xs">
              {services.items.map((item) => (
                <li key={item.id}>
                  <a href="#services" className={linkClass}>{item.title}</a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Company" className="space-y-3">
            <h3 className="text-xs font-semibold text-foreground">Company</h3>
            <ul className="space-y-2 text-xs">
              <li><a href="#contact" className={linkClass}>Contact</a></li>
              <li><Link href="/login" className={linkClass}>{footer.links.login}</Link></li>
              <li><Link href="/register" className={linkClass}>{footer.links.register}</Link></li>
            </ul>
          </nav>

          <nav aria-label="Legal" className="space-y-3">
            <h3 className="text-xs font-semibold text-foreground">Legal</h3>
            <ul className="space-y-2 text-xs">
              <li><Link href="/terms" className={linkClass}>{footer.links.terms}</Link></li>
              <li><Link href="/privacy" className={linkClass}>{footer.links.privacy}</Link></li>
            </ul>
          </nav>
        </div>

        <p className="mt-8 border-t border-border pt-6 text-xs text-muted-foreground">
          © {CURRENT_YEAR} Korak Digitals. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
