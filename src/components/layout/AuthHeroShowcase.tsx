"use client";

import * as React from "react";
import Image from "next/image";
import { Check } from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import { NAV_ICON_STROKE_WIDTH } from "@/config/navigation";
import { FINTECH_EASE } from "@/lib/motion";

interface ValueHighlight {
  id: string;
  title: string;
  description: string;
}

const HIGHLIGHTS: ValueHighlight[] = [
  {
    id: "telecom",
    title: "Instant Airtime & Data",
    description:
      "Automated top-ups across MTN, Airtel, Glo, and 9mobile with instant delivery at exact face value.",
  },
  {
    id: "privacy",
    title: "Encrypted VPN & Virtual Numbers",
    description:
      "Private dedicated bandwidth and reliable OTP activation numbers whenever you need them.",
  },
  {
    id: "wallet",
    title: "One Secure Wallet",
    description:
      "Fund effortlessly via your dedicated virtual account with transparent fees and real-time receipts.",
  },
];

/**
 * Full-bleed white-on-burgundy Auth brand panel showcase with staggered entrance
 * motion, subtle interactive highlight glow states, and reduced-motion support.
 */
export function AuthHeroShowcase() {
  return (
    <MotionConfig reducedMotion="user">
      <div
        className="flex h-full flex-col justify-between text-white"
        role="region"
        aria-label="Korak Digitals highlights"
      >
        {/* Top White Brand Logo */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: FINTECH_EASE }}
          className="flex items-center"
        >
          <Image
            src="/logos/logo-light.png"
            alt="Korak Digitals"
            width={180}
            height={60}
            priority
            className="h-8 w-auto object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.2)]"
          />
          <span className="sr-only">Korak Digitals</span>
        </motion.div>

        {/* Main Value Proposition & 3 Animated Checkmark Highlights */}
        <div className="my-auto max-w-md space-y-8 py-12">
          <motion.h2
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08, ease: FINTECH_EASE }}
            className="text-3xl leading-[1.15] font-bold tracking-tight text-white text-balance drop-shadow-[0_2px_14px_rgba(0,0,0,0.18)] xl:text-4xl"
          >
            Everything digital, all in one place.
          </motion.h2>

          <ul className="space-y-3">
            {HIGHLIGHTS.map((item, idx) => (
              <motion.li
                key={item.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: 0.36,
                  delay: 0.16 + idx * 0.08,
                  ease: FINTECH_EASE,
                }}
                whileHover={{ x: 4 }}
                className="group -mx-3 flex items-start gap-3.5 rounded-[10px] border border-transparent px-3 py-2.5 transition-all duration-200 hover:border-white/15 hover:bg-white/[0.08] hover:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.28)]"
              >
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-white shadow-[0_0_16px_rgba(255,255,255,0.22)] ring-1 ring-white/25 transition-all duration-200 group-hover:scale-105 group-hover:bg-white/25 group-hover:shadow-[0_0_22px_rgba(255,255,255,0.4)]"
                >
                  <Check
                    className="size-3.5"
                    strokeWidth={NAV_ICON_STROKE_WIDTH + 0.5}
                  />
                </span>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold leading-snug text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-white/80 text-pretty transition-colors duration-200 group-hover:text-white/95">
                    {item.description}
                  </p>
                </div>
              </motion.li>
            ))}
          </ul>
        </div>

        {/* Bottom Platform Availability Note */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.42, ease: FINTECH_EASE }}
          className="text-xs font-medium text-white/75"
        >
          Available on Web, iPhone, and Android — Add to Home Screen anytime.
        </motion.p>
      </div>
    </MotionConfig>
  );
}
