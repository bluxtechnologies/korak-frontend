"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, CheckCircle2, ShieldCheck, Smartphone, Wifi, MessageSquareText, Zap } from "lucide-react";
import { HeroActions } from "@/components/landing/HeroActions";
import {
  AnimatedMeshBackdrop,
  PulseRippleBadge,
  TiltCard3D,
} from "@/components/landing/MotionEffects";
import { SERVICE_ICONS } from "@/components/landing/service-icons";
import { NAV_ICON_STROKE_WIDTH } from "@/config/navigation";
import { GUEST_CONTENT } from "@/config/guest-content";
import { cn } from "@/lib/utils";

export interface HeroSectionProps {
  className?: string;
  headline?: string;
  support?: string;
  primaryCtaText?: string;
  primaryCtaHref?: string;
  secondaryCtaText?: string;
  secondaryCtaHref?: string;
}

export function HeroSection({
  className,
  headline = GUEST_CONTENT.hero.h1,
  support = GUEST_CONTENT.hero.support,
  primaryCtaText = "Get Started",
  primaryCtaHref = "/register",
  secondaryCtaText = "Explore Our Services",
  secondaryCtaHref = "#services",
}: HeroSectionProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section
      aria-labelledby="hero-heading"
      className={cn(
        "relative overflow-hidden border-b border-border/70 bg-background text-foreground py-14 sm:py-20 lg:py-24",
        className
      )}
    >
      {/* Continuous Animated Gradient Mesh & Ambient Gold Glows */}
      <AnimatedMeshBackdrop intensity="bold" />

      <div className="relative mx-auto max-w-[1200px] px-5 sm:px-7 lg:px-10">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Editorial Headline + CTAs */}
          <div className="lg:col-span-7">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              <PulseRippleBadge>KORAK by Korak Digitals</PulseRippleBadge>
            </motion.div>

            <motion.h1
              id="hero-heading"
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 max-w-2xl text-4xl font-extrabold leading-[1.05] tracking-tight text-foreground text-balance sm:text-5xl lg:text-[62px]"
            >
              {headline.split("\n").map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </motion.h1>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg"
            >
              {support}
            </motion.p>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8"
            >
              <HeroActions
                primaryText={primaryCtaText}
                primaryHref={primaryCtaHref}
                secondaryText={secondaryCtaText}
                secondaryHref={secondaryCtaHref}
              />
            </motion.div>
          </div>

          {/* Right Column: Floating Bento Metric & Service Stack */}
          <div className="hidden lg:col-span-5 lg:block">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="relative mx-auto w-full max-w-[430px]"
            >
              {/* Soft halo behind stack */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 rounded-[32px] bg-primary/15 blur-2xl dark:bg-primary/10"
              />

              {/* Primary Layered Glass Bento Card */}
              <TiltCard3D className="relative rounded-[22px] border border-border/80 bg-card/85 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.08)] backdrop-blur-xl dark:shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Korak Digital Wallet
                    </span>
                    <p className="mt-0.5 font-mono text-2xl font-bold tracking-tight text-foreground">
                      ₦142,500.00
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    <span className="relative flex size-1.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                      <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
                    </span>
                    <span>Live NGN</span>
                  </div>
                </div>

                {/* Mini Service Tiles */}
                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  {[
                    { label: "Airtime", rate: "₦100+", icon: Smartphone },
                    { label: "Data", rate: "1GB / ₦290", icon: Wifi },
                    { label: "OTP SMS", rate: "₦465", icon: MessageSquareText },
                  ].map((item) => {
                    const TileIcon = item.icon;
                    return (
                      <div
                        key={item.label}
                        className="rounded-[12px] border border-border/70 bg-background/80 p-2.5 transition-colors hover:border-primary/40"
                      >
                        <TileIcon
                          className="size-4 text-primary-text dark:text-primary"
                          strokeWidth={NAV_ICON_STROKE_WIDTH}
                        />
                        <p className="mt-2 text-xs font-semibold text-foreground">
                          {item.label}
                        </p>
                        <p className="font-mono text-[10px] text-muted-foreground">
                          {item.rate}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Live Virtual Number OTP Preview Row */}
                <div className="mt-4 flex items-center justify-between rounded-[14px] border border-primary/25 bg-primary/[0.06] px-3.5 py-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-primary text-primary-foreground">
                      <Zap className="size-4" strokeWidth={NAV_ICON_STROKE_WIDTH} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground truncate">
                        WhatsApp Virtual OTP
                      </p>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        +62 812 •••• 7890
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="inline-block rounded-md bg-card px-2 py-0.5 font-mono text-xs font-bold text-foreground border border-border">
                      492-018
                    </span>
                  </div>
                </div>
              </TiltCard3D>

              {/* Floating Secondary Glass Pill Card */}
              <motion.div
                animate={
                  prefersReduced
                    ? undefined
                    : { y: [0, -6, 0] }
                }
                transition={{
                  duration: 4.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="mt-3 ml-auto flex w-fit items-center gap-3 rounded-[16px] border border-border/80 bg-card/90 px-4 py-2.5 shadow-lg backdrop-blur-xl"
              >
                <div className="flex size-8 items-center justify-center rounded-full bg-butter text-charcoal dark:bg-primary/20 dark:text-primary">
                  <ShieldCheck className="size-4" strokeWidth={NAV_ICON_STROKE_WIDTH} />
                </div>
                <div>
                  <p className="text-xs font-bold text-foreground flex items-center gap-1">
                    <span>99.9% Instant Delivery</span>
                    <CheckCircle2 className="size-3.5 text-emerald-500" />
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Auto-refunds & OTP device guard
                  </p>
                </div>
                <ArrowUpRight className="size-4 text-muted-foreground" />
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Bottom 4-Service Glass Strip */}
        <ul
          aria-label="Korak services"
          className="mt-14 grid gap-3.5 border-t border-border/70 pt-8 sm:grid-cols-2 lg:grid-cols-4"
        >
          {GUEST_CONTENT.services.items.map((item) => {
            const Icon = SERVICE_ICONS[item.iconName];
            return (
              <li
                key={item.id}
                className="flex items-center gap-3 rounded-[14px] border border-border/70 bg-card/70 px-4 py-3 text-sm font-medium text-foreground backdrop-blur-md transition-all hover:border-primary/40 hover:shadow-xs"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-butter text-charcoal dark:bg-primary/15 dark:text-primary">
                  <Icon className="size-4" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
                </span>
                <span>{item.title}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
