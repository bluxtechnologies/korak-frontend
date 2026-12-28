"use client";

import * as React from "react";
import Image from "next/image";
import { ShieldCheck, KeyRound, EyeOff, type LucideIcon } from "lucide-react";
import { ScrollReveal } from "@/components/landing/MotionEffects";
import { GUEST_CONTENT } from "@/config/guest-content";
import { NAV_ICON_STROKE_WIDTH } from "@/config/navigation";
import { cn } from "@/lib/utils";

const SECURITY_ICON_MAP: Record<string, LucideIcon> = {
  ShieldCheck,
  KeyRound,
  EyeOff,
};

export function SecurityTrustSection({ className }: { className?: string }) {
  const security = GUEST_CONTENT.security;

  return (
    <section
      id="security"
      aria-labelledby="security-heading"
      className={cn(
        "bg-charcoal relative scroll-mt-20 overflow-hidden border-b border-white/10 py-16 text-white sm:py-20 lg:py-24",
        className
      )}
    >
      {/* Restrained top golden hairline */}
      <div
        aria-hidden="true"
        className="via-primary/50 pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent to-transparent"
      />

      <div className="relative mx-auto max-w-[1200px] px-5 sm:px-7 lg:px-10">
        {/* Split Header with unDraw Security Vault Illustration */}
        <ScrollReveal className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-3 lg:col-span-7">
            <p className="text-primary text-xs font-semibold tracking-wider uppercase">
              Account Protection
            </p>
            <h2
              id="security-heading"
              className="text-3xl font-bold tracking-tight text-white text-balance sm:text-4xl"
            >
              {security.sectionTitle}
            </h2>
            <p className="max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
              {security.sectionDescription}
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="flex items-center justify-center rounded-2xl border border-white/10 bg-[#FAF9F5] p-5 sm:p-6">
              <Image
                src="/illustrations/security-trust.svg"
                alt="Account security and vault protection illustration"
                width={340}
                height={180}
                unoptimized
                className="h-36 w-auto max-w-full object-contain sm:h-44"
              />
            </div>
          </div>
        </ScrollReveal>

        {/* Three Elevated Charcoal Protection Columns */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3 lg:mt-12 lg:gap-6">
          {security.items.map((item, idx) => {
            const Icon = SECURITY_ICON_MAP[item.iconName] ?? ShieldCheck;
            return (
              <ScrollReveal key={item.id} delay={idx * 0.08} className="h-full">
                <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-[#222222] p-6 transition-colors duration-200 hover:border-primary/45 sm:p-7">
                  <div className="bg-primary/15 text-primary flex size-11 shrink-0 items-center justify-center rounded-xl">
                    <Icon
                      className="size-5"
                      strokeWidth={NAV_ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-5 text-lg font-bold tracking-tight text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-white/75 sm:text-base">
                    {item.description}
                  </p>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
