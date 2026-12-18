"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Gift,
  MessageSquareText,
  Smartphone,
  Wifi,
  type LucideIcon,
} from "lucide-react";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";
import { MOTION_VARIANTS } from "@/lib/motion";

export interface PopularServiceItem {
  id: string;
  title: string;
  href: string;
  icon: LucideIcon;
}

const DEFAULT_POPULAR_SERVICES: PopularServiceItem[] = [
  {
    id: "airtime",
    title: "Airtime",
    href: ROUTES.AIRTIME,
    icon: Smartphone,
  },
  {
    id: "data",
    title: "Data",
    href: ROUTES.DATA,
    icon: Wifi,
  },
  {
    id: "numbers",
    title: "Virtual Numbers",
    href: ROUTES.NUMBERS,
    icon: MessageSquareText,
  },
  {
    id: "gift-cards",
    title: "Gift Cards",
    href: ROUTES.SERVICES,
    icon: Gift,
  },
];

export interface QuickServiceShortcutsProps {
  services?: PopularServiceItem[];
  className?: string;
}

/**
 * Section 3 — Quick Actions.
 * Balanced 4-column quick-action row (Airtime, Data, Virtual Numbers, Gift Cards)
 * with a "See all services" link leading to the full services catalog.
 */
export function QuickServiceShortcuts({
  services = DEFAULT_POPULAR_SERVICES,
  className,
}: QuickServiceShortcutsProps) {
  return (
    <section
      className={cn("space-y-3.5", className)}
      data-testid="quick-service-shortcuts"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-foreground text-base font-bold tracking-tight sm:text-lg">
          Quick Actions
        </h2>

        <Link
          href={ROUTES.SERVICES}
          className="text-foreground hover:text-primary-text flex shrink-0 items-center gap-1 text-xs font-semibold transition-colors hover:underline sm:text-sm"
        >
          <span>See all services</span>
          <ArrowRight className="size-4" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
        </Link>
      </div>

      <motion.div
        variants={MOTION_VARIANTS.staggerContainer}
        initial="initial"
        animate="animate"
        className="grid grid-cols-4 gap-2.5 sm:gap-4"
      >
        {services.map((item) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.id}
              variants={MOTION_VARIANTS.staggerItem}
              whileHover={{ y: -2, transition: { duration: 0.14 } }}
              whileTap={{ scale: 0.97 }}
            >
              <Link
                href={item.href}
                className="group border-border bg-card hover:border-border-strong hover:bg-muted/30 focus-visible:ring-ring flex h-full flex-col items-center justify-center gap-2.5 rounded-2xl border px-2 py-4 text-center shadow-xs transition-[border-color,background-color,box-shadow] duration-200 hover:shadow-sm focus-visible:ring-2 focus-visible:outline-none sm:py-5"
              >
                <div className="bg-butter text-charcoal dark:bg-primary/15 dark:text-primary flex size-10 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 sm:size-11">
                  <Icon
                    className="size-5 sm:size-6"
                    strokeWidth={NAV_ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                </div>
                <span className="text-foreground text-[11px] leading-tight font-semibold sm:text-xs">
                  {item.title}
                </span>
              </Link>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
}
