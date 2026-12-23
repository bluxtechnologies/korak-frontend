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
import { RippleSpans, useRipple } from "@/components/ui/ripple";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";
import { MOTION_VARIANTS } from "@/lib/motion";
import { fetchAllServicesStatus } from "@/features/services";

export interface PopularServiceItem {
  id: string;
  serviceCode?: string;
  title: string;
  href: string;
  icon: LucideIcon;
}

const DEFAULT_POPULAR_SERVICES: PopularServiceItem[] = [
  {
    id: "airtime",
    serviceCode: "airtime",
    title: "Airtime",
    href: ROUTES.AIRTIME,
    icon: Smartphone,
  },
  {
    id: "data",
    serviceCode: "data",
    title: "Data",
    href: ROUTES.DATA,
    icon: Wifi,
  },
  {
    id: "numbers",
    serviceCode: "sms",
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
  const [inactiveCodes, setInactiveCodes] = React.useState<Record<string, boolean>>({});

  React.useEffect(() => {
    let ignore = false;
    fetchAllServicesStatus()
      .then((list) => {
        if (ignore) return;
        const map: Record<string, boolean> = {};
        for (const srv of list) {
          if (srv.is_active === false) {
            map[srv.code] = true;
          }
        }
        setInactiveCodes(map);
      })
      .catch(() => {
        // Non-blocking: keep shortcuts usable if /api/v1/services is unreachable
      });
    return () => {
      ignore = true;
    };
  }, []);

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
        {services.map((item) => (
          <QuickActionItem
            key={item.id}
            item={item}
            isOffline={Boolean(item.serviceCode && inactiveCodes[item.serviceCode])}
          />
        ))}
      </motion.div>
    </section>
  );
}

function QuickActionItem({
  item,
  isOffline,
}: {
  item: PopularServiceItem;
  isOffline: boolean;
}) {
  const Icon = item.icon;
  const { ripples, triggerRipple } = useRipple(420);

  return (
    <motion.div
      variants={MOTION_VARIANTS.staggerItem}
      whileHover={{ y: -2, transition: { duration: 0.14 } }}
      whileTap={{ scale: 0.97 }}
    >
      <Link
        href={item.href}
        onPointerDown={(e) => triggerRipple(e)}
        className="group focus-visible:ring-ring relative flex flex-col items-center justify-start gap-2 rounded-lg py-1 text-center transition-colors focus-visible:ring-2 focus-visible:outline-none"
      >
        <div
          className={cn(
            "bg-butter text-charcoal group-hover:bg-primary/25 dark:bg-primary/15 dark:text-primary dark:group-hover:bg-primary/25 relative flex size-12 items-center justify-center overflow-hidden rounded-[14px] border border-primary/15 transition-all duration-200 group-hover:scale-105 group-hover:border-primary/40 group-hover:shadow-[0_0_20px_rgba(245,196,0,0.22)] sm:size-14",
            isOffline && "opacity-65"
          )}
        >
          <RippleSpans
            ripples={ripples}
            className="korak-nav-ripple bg-charcoal/15 dark:bg-primary/25 pointer-events-none absolute z-0 rounded-full"
          />
          <Icon
            className="relative z-10 size-5 sm:size-6"
            strokeWidth={NAV_ICON_STROKE_WIDTH}
            aria-hidden="true"
          />
        </div>
        <span className="text-foreground text-[11px] leading-tight font-semibold sm:text-xs">
          {item.title}
        </span>
        {isOffline && (
          <span
            className="border-warning-border bg-warning-surface text-warning rounded border px-1.5 py-0.5 text-[9px] font-semibold leading-none"
            data-testid={`service-offline-badge-${item.id}`}
          >
            Maintenance
          </span>
        )}
      </Link>
    </motion.div>
  );
}
