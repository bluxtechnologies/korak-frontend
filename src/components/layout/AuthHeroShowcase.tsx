"use client";

import * as React from "react";
import Image from "next/image";
import { Check } from "lucide-react";
import { NAV_ICON_STROKE_WIDTH } from "@/config/navigation";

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
 * Full-bleed white-on-crimson Auth brand panel showcase.
 * Designed for high contrast and effortless scannability on the solid crimson right column.
 */
export function AuthHeroShowcase() {
  return (
    <div
      className="flex h-full flex-col justify-between text-white"
      role="region"
      aria-label="Korak Digitals highlights"
    >
      {/* Top White Brand Logo */}
      <div className="flex items-center">
        <Image
          src="/logos/logo-light.png"
          alt="Korak Digitals"
          width={180}
          height={60}
          priority
          className="h-8 w-auto object-contain"
        />
        <span className="sr-only">Korak Digitals</span>
      </div>

      {/* Main Value Proposition & 3 Checkmark Highlights */}
      <div className="my-auto max-w-md space-y-8 py-12">
        <h2 className="text-3xl leading-[1.15] font-bold tracking-tight text-white text-balance xl:text-4xl">
          Everything digital, all in one place.
        </h2>

        <ul className="space-y-5">
          {HIGHLIGHTS.map((item) => (
            <li key={item.id} className="flex items-start gap-3.5">
              <span
                aria-hidden="true"
                className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/25"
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
                <p className="text-sm leading-relaxed text-white/80 text-pretty">
                  {item.description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Bottom Platform Availability Note */}
      <p className="text-xs font-medium text-white/75">
        Available on Web, iPhone, and Android — Add to Home Screen anytime.
      </p>
    </div>
  );
}
