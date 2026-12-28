"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, LifeBuoy, Mail, MessageCircle } from "lucide-react";
import { ScrollReveal } from "@/components/landing/MotionEffects";
import { Button } from "@/components/ui/button";
import { GUEST_CONTENT } from "@/config/guest-content";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";

const linkClass =
  "rounded font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:text-primary-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:hover:text-primary";

export function ContactSection() {
  const { title, description, email, whatsapp } = GUEST_CONTENT.contact;

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="border-border bg-muted/35 scroll-mt-20 border-b py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-7 lg:px-10">
        <ScrollReveal>
          <div className="border-border bg-card grid grid-cols-1 items-center gap-8 rounded-2xl border p-6 shadow-[0_4px_12px_rgba(0,0,0,0.04)] sm:p-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Support Content & Channels */}
            <div className="space-y-5 lg:col-span-7">
              <div className="space-y-3">
                <p className="text-primary-text dark:text-primary text-xs font-semibold tracking-wider uppercase">
                  Customer Care
                </p>
                <h2
                  id="contact-heading"
                  className="text-foreground text-3xl font-bold tracking-tight sm:text-4xl"
                >
                  {title}
                </h2>
                <p className="text-muted-foreground max-w-xl text-base leading-relaxed">
                  {description}
                </p>
              </div>

              <ul className="divide-border/70 border-border/80 divide-y rounded-xl border">
                {email && (
                  <li className="flex items-center gap-3 px-4 py-3 text-sm">
                    <span className="bg-butter text-charcoal dark:bg-primary/15 dark:text-primary flex size-9 shrink-0 items-center justify-center rounded-lg">
                      <Mail
                        className="size-4"
                        strokeWidth={NAV_ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                    </span>
                    <div className="min-w-0">
                      <span className="text-muted-foreground mr-1.5 text-xs">
                        Email:
                      </span>
                      <a href={`mailto:${email}`} className={linkClass}>
                        {email}
                      </a>
                    </div>
                  </li>
                )}

                {whatsapp && (
                  <li className="flex items-center gap-3 px-4 py-3 text-sm">
                    <span className="bg-butter text-charcoal dark:bg-primary/15 dark:text-primary flex size-9 shrink-0 items-center justify-center rounded-lg">
                      <MessageCircle
                        className="size-4"
                        strokeWidth={NAV_ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                    </span>
                    <div className="min-w-0">
                      <span className="text-muted-foreground mr-1.5 text-xs">
                        WhatsApp:
                      </span>
                      <a
                        href={`https://wa.me/${whatsapp}`}
                        className={linkClass}
                      >
                        Message us
                      </a>
                    </div>
                  </li>
                )}

                <li className="flex items-center gap-3 px-4 py-3 text-sm">
                  <span className="bg-butter text-charcoal dark:bg-primary/15 dark:text-primary flex size-9 shrink-0 items-center justify-center rounded-lg">
                    <LifeBuoy
                      className="size-4"
                      strokeWidth={NAV_ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                  </span>
                  <div className="min-w-0">
                    <span className="text-muted-foreground mr-1.5 text-xs">
                      Already a customer?
                    </span>
                    <Link href={ROUTES.SUPPORT} className={linkClass}>
                      Open a support ticket
                    </Link>
                  </div>
                </li>
              </ul>

              <div className="pt-1">
                <Button asChild size="default" className="h-11 rounded-xl px-6">
                  <Link href={ROUTES.SUPPORT}>
                    <span>Visit Support Center</span>
                    <ArrowRight
                      className="size-4"
                      strokeWidth={NAV_ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                  </Link>
                </Button>
              </div>
            </div>

            {/* Right Column: unDraw Customer Support Illustration (visible on mobile & desktop) */}
            <div className="lg:col-span-5">
              <div className="border-border/70 bg-muted/50 flex items-center justify-center rounded-2xl border p-6 sm:p-8 dark:bg-[#F5F4F0]">
                <Image
                  src="/illustrations/contact-support.svg"
                  alt="Customer care and support illustration"
                  width={320}
                  height={260}
                  unoptimized
                  className="h-44 w-auto max-w-full object-contain sm:h-56"
                />
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
