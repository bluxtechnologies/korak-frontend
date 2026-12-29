"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Eye,
  LifeBuoy,
  Mail,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  AnimatedMeshBackdrop,
  PulseRippleBadge,
  ScrollReveal,
} from "@/components/landing/MotionEffects";
import { SERVICE_ICONS } from "@/components/landing/service-icons";
import { Button } from "@/components/ui/button";
import { GUEST_CONTENT } from "@/config/guest-content";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";

interface BrandPrinciple {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

const BRAND_PRINCIPLES: BrandPrinciple[] = [
  {
    id: "simplicity",
    title: "Simplicity",
    description:
      "Every screen, flow, and checkout is designed to remove unnecessary friction so everyday digital tasks feel effortless.",
    icon: Sparkles,
  },
  {
    id: "convenience",
    title: "Convenience",
    description:
      "Access airtime, mobile data, virtual numbers, gift card trading, VPN subscriptions, temp mail, and Telegram verification from one wallet.",
    icon: Zap,
  },
  {
    id: "reliability",
    title: "Reliability",
    description:
      "Built on a transparent append-only wallet ledger with clear order status tracking and automated wallet refunds when upstream requests fail.",
    icon: ShieldCheck,
  },
  {
    id: "clarity",
    title: "Clarity",
    description:
      "Straightforward pricing breakdowns, readable receipts, and honest status updates — without hidden steps or confusing jargon.",
    icon: Eye,
  },
  {
    id: "progress",
    title: "Progress",
    description:
      "Continuously refining our platform and expanding digital utilities to help individuals and businesses move forward with confidence.",
    icon: TrendingUp,
  },
];

export function AboutPageView() {
  const { services } = GUEST_CONTENT;

  return (
    <div className="bg-background text-foreground relative">
      {/* 1. Editorial Hero Header Band — Homepage Pattern + Golden Glows + unDraw SVG */}
      <section
        aria-labelledby="about-heading"
        className="border-border bg-background relative overflow-hidden border-b py-14 sm:py-20 lg:py-24"
      >
        <AnimatedMeshBackdrop intensity="normal" />

        <div className="relative z-10 mx-auto max-w-[1200px] px-5 sm:px-7 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-5 lg:col-span-7">
              <PulseRippleBadge>KORAK by Korak Digitals</PulseRippleBadge>

              <h1
                id="about-heading"
                className="text-foreground text-4xl font-extrabold leading-[1.08] tracking-tight text-balance sm:text-5xl lg:text-[54px]"
              >
                Simplicity through technology.
              </h1>

              <p className="text-muted-foreground max-w-2xl text-base leading-relaxed text-pretty sm:text-lg">
                KORAK by Korak Digitals is built around a single promise:{" "}
                <span className="text-foreground font-semibold">
                  Make every move easier.
                </span>{" "}
                We bring essential everyday digital services together in one
                clean, reliable platform powered by a single wallet.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button asChild size="lg" className="h-12 rounded-xl px-6">
                  <Link href={ROUTES.REGISTER}>
                    <span>Create account</span>
                    <ArrowRight
                      className="size-4"
                      strokeWidth={NAV_ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                  </Link>
                </Button>

                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-12 rounded-xl px-6"
                >
                  <Link href="/#services">Explore our services</Link>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="border-border bg-card flex items-center justify-center rounded-2xl border p-6 shadow-[0_4px_16px_rgba(0,0,0,0.04)] sm:p-8 dark:bg-[#F5F4F0]">
                <Image
                  src="/illustrations/about-mission.svg"
                  alt="Connected digital services platform illustration"
                  width={380}
                  height={280}
                  priority
                  unoptimized
                  className="h-44 w-auto max-w-full object-contain sm:h-56"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Why We Built KORAK — Asymmetric Editorial Split */}
      <section
        aria-labelledby="about-story-heading"
        className="border-border bg-muted/35 border-b py-16 sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-[1200px] px-5 sm:px-7 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <ScrollReveal className="order-2 lg:order-1 lg:col-span-5">
              <div className="border-border bg-card flex items-center justify-center rounded-2xl border p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:p-8 dark:bg-[#F5F4F0]">
                <Image
                  src="/illustrations/about-values.svg"
                  alt="KORAK mission and progress illustration"
                  width={320}
                  height={280}
                  unoptimized
                  className="h-44 w-auto max-w-full object-contain sm:h-56"
                />
              </div>
            </ScrollReveal>

            <ScrollReveal className="order-1 space-y-5 lg:order-2 lg:col-span-7">
              <div className="space-y-2.5">
                <p className="text-primary-text dark:text-primary inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase">
                  <Compass
                    className="size-3.5"
                    strokeWidth={NAV_ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <span>Our Mission</span>
                </p>
                <h2
                  id="about-story-heading"
                  className="text-foreground text-3xl font-bold tracking-tight sm:text-4xl"
                >
                  One dependable place for everyday digital utilities
                </h2>
              </div>

              <div className="text-muted-foreground space-y-4 text-sm leading-relaxed sm:text-base">
                <p>
                  Accessing everyday digital tools often means jumping between
                  scattered websites, managing separate balances, and dealing
                  with unclear order updates. Korak Digitals created KORAK to
                  replace that friction with one cohesive experience.
                </p>
                <p>
                  Whether you are topping up mobile airtime and data, activating
                  a virtual number, trading a supported gift card, subscribing
                  to a VPN plan, creating a temporary email address, or
                  completing a Telegram verification, every action runs through
                  your KORAK wallet with transparent history and built-in
                  account protection.
                </p>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 3. Five Brand Principles — Signature Charcoal #1A1A1A Contrast Band */}
      <section
        aria-labelledby="about-principles-heading"
        className="bg-charcoal relative overflow-hidden border-b border-white/10 py-16 text-white sm:py-20 lg:py-24"
      >
        <div
          aria-hidden="true"
          className="via-primary/50 pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent to-transparent"
        />

        <div className="relative mx-auto max-w-[1200px] px-5 sm:px-7 lg:px-10">
          <ScrollReveal className="mx-auto max-w-2xl text-center">
            <p className="text-primary text-xs font-semibold tracking-wider uppercase">
              Brand Principles
            </p>
            <h2
              id="about-principles-heading"
              className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl"
            >
              What guides every move we make
            </h2>
            <p className="mt-3 text-base leading-relaxed text-white/75 sm:text-lg">
              Five core principles shape how we build KORAK, protect accounts,
              and support customers every day.
            </p>
          </ScrollReveal>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {BRAND_PRINCIPLES.map((principle, idx) => {
              const Icon = principle.icon;
              return (
                <ScrollReveal
                  key={principle.id}
                  delay={idx * 0.06}
                  className="h-full"
                >
                  <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-[#222222] p-6 transition-colors duration-200 hover:border-primary/45 sm:p-7">
                    <div className="bg-primary/15 text-primary flex size-11 shrink-0 items-center justify-center rounded-xl">
                      <Icon
                        className="size-5"
                        strokeWidth={NAV_ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="mt-5 text-lg font-bold tracking-tight text-white">
                      {principle.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/75">
                      {principle.description}
                    </p>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. All Six Services Overview — Synced Directly with GUEST_CONTENT */}
      <section
        aria-labelledby="about-services-heading"
        className="border-border bg-background border-b py-16 sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-[1200px] px-5 sm:px-7 lg:px-10">
          <ScrollReveal className="mx-auto max-w-2xl text-center">
            <p className="text-primary-text dark:text-primary text-xs font-semibold tracking-wider uppercase">
              Platform Capabilities
            </p>
            <h2
              id="about-services-heading"
              className="text-foreground mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
            >
              Everything available in one KORAK account
            </h2>
            <p className="text-muted-foreground mt-3 text-base leading-relaxed">
              {services.sectionDescription}
            </p>
          </ScrollReveal>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3">
            {services.items.map((item, idx) => {
              const Icon = SERVICE_ICONS[item.iconName];
              return (
                <ScrollReveal key={item.id} delay={idx * 0.05} className="h-full">
                  <div className="border-border bg-card hover:border-primary/50 flex h-full flex-col justify-between rounded-2xl border p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-colors duration-200">
                    <div>
                      <div className="bg-butter text-charcoal dark:bg-primary/15 dark:text-primary flex size-10 items-center justify-center rounded-xl">
                        <Icon
                          className="size-5"
                          strokeWidth={NAV_ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                      </div>
                      <h3 className="text-foreground mt-4 text-lg font-bold tracking-tight">
                        {item.title}
                      </h3>
                      <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Support & Transparency Strip */}
      <section
        aria-labelledby="about-contact-heading"
        className="bg-muted/35 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[1200px] px-5 sm:px-7 lg:px-10">
          <ScrollReveal>
            <div className="border-border bg-card flex flex-col justify-between gap-6 rounded-2xl border p-6 shadow-[0_4px_12px_rgba(0,0,0,0.04)] sm:p-10 lg:flex-row lg:items-center">
              <div className="flex items-start gap-4">
                <div className="bg-butter text-charcoal dark:bg-primary/15 dark:text-primary flex size-11 shrink-0 items-center justify-center rounded-xl">
                  <LifeBuoy
                    className="size-5"
                    strokeWidth={NAV_ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                </div>
                <div className="space-y-1.5">
                  <h2
                    id="about-contact-heading"
                    className="text-foreground text-xl font-bold tracking-tight sm:text-2xl"
                  >
                    Have questions about Korak Digitals?
                  </h2>
                  <p className="text-muted-foreground max-w-xl text-sm leading-relaxed">
                    Our team is ready to help with account setup, wallet
                    funding, or service inquiries. You can also review our{" "}
                    <Link
                      href={ROUTES.TERMS}
                      className="text-foreground font-semibold underline decoration-primary decoration-2 underline-offset-4"
                    >
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link
                      href={ROUTES.PRIVACY}
                      className="text-foreground font-semibold underline decoration-primary decoration-2 underline-offset-4"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
                <Button asChild size="default" className="h-11 rounded-xl px-5">
                  <Link href={ROUTES.SUPPORT}>
                    <span>Visit Support Center</span>
                    <ArrowRight
                      className="size-4"
                      strokeWidth={NAV_ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="default"
                  className="h-11 rounded-xl px-5"
                >
                  <a href="mailto:support@korakdigital.com">
                    <Mail
                      className="size-4"
                      strokeWidth={NAV_ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                    <span>support@korakdigital.com</span>
                  </a>
                </Button>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
