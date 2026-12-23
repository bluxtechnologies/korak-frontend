"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ScrollReveal, useClickRipple } from "@/components/landing/MotionEffects";
import { SupportDeskIllustration } from "@/components/shared/KorakIllustrations";
import { Button } from "@/components/ui/button";
import { GUEST_CONTENT } from "@/config/guest-content";
import { ROUTES } from "@/config/navigation";

const linkClass =
  "rounded-md font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:text-primary-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function ContactSection() {
  const { title, description, email, whatsapp } = GUEST_CONTENT.contact;
  const ctaRipple = useClickRipple();

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-20 border-b border-border/70 bg-background py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-7 lg:px-10">
        <ScrollReveal>
          <div className="grid items-center gap-10 rounded-[24px] border border-border/80 bg-card/85 p-8 shadow-xs backdrop-blur-xl sm:p-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <p className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 px-3 py-1 text-[11px] font-semibold tracking-wider text-primary-text uppercase dark:text-primary">
                Customer Care
              </p>
              <h2
                id="contact-heading"
                className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
              >
                {title}
              </h2>
              <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
                {description}
              </p>
              <ul className="space-y-2.5 pt-2 text-sm text-foreground">
                {email && (
                  <li>
                    Email:{" "}
                    <a href={`mailto:${email}`} className={linkClass}>
                      {email}
                    </a>
                  </li>
                )}
                {whatsapp && (
                  <li>
                    WhatsApp:{" "}
                    <a href={`https://wa.me/${whatsapp}`} className={linkClass}>
                      Message us
                    </a>
                  </li>
                )}
                <li>
                  Already a customer?{" "}
                  <Link href={ROUTES.SUPPORT} className={linkClass}>
                    Open a support ticket
                  </Link>
                </li>
              </ul>
              <div className="pt-2">
                <Button
                  asChild
                  size="default"
                  className="relative overflow-hidden rounded-full px-6 shadow-[0_0_20px_rgba(245,196,0,0.22)] hover:shadow-[0_0_28px_rgba(245,196,0,0.38)] transition-all"
                >
                  <Link href={ROUTES.SUPPORT} onClick={ctaRipple.triggerRipple}>
                    {ctaRipple.rippleElements}
                    <span className="relative z-10">Visit Support Center</span>
                    <ArrowRight className="relative z-10 size-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="hidden justify-end lg:col-span-4 lg:flex">
              <SupportDeskIllustration />
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
