"use client";

import * as React from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  LayoutGrid,
  ReceiptText,
  UserRound,
} from "lucide-react";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";

export interface MobileBottomNavProps {
  currentPath: string;
  className?: string;
}

/**
 * MobileBottomNav Component (F5.5).
 * Persistent mobile bottom navigation bar with 4 app-like destinations:
 * 1. Home (/overview)
 * 2. Services (/services)
 * 3. Activity (/transactions)
 * 4. Account (/menu) — Dedicated app-like account & menu hub.
 *
 * Design system rules:
 * - Exactly 4 tabs: Home, Services, Activity, Account.
 * - 24px (size-6) Lucide icons with consistent 2px stroke width.
 * - Charcoal on light, white/muted white on dark, golden-yellow highlight for active state.
 */
export function MobileBottomNav({
  currentPath,
  className,
}: MobileBottomNavProps) {
  const isHome =
    currentPath === ROUTES.OVERVIEW ||
    currentPath === ROUTES.DASHBOARD ||
    currentPath === "/";

  const isServices =
    currentPath.startsWith(ROUTES.SERVICES) ||
    currentPath.startsWith(ROUTES.AIRTIME) ||
    currentPath.startsWith(ROUTES.DATA) ||
    currentPath.startsWith(ROUTES.NUMBERS) ||
    currentPath.startsWith(ROUTES.VPN) ||
    currentPath.startsWith("/user/vpn") ||
    currentPath.startsWith("/social-media");

  const isActivity =
    currentPath.startsWith(ROUTES.TRANSACTIONS) ||
    currentPath.startsWith(ROUTES.ORDERS);

  const isAccount =
    currentPath === ROUTES.MENU ||
    currentPath.startsWith(`${ROUTES.MENU}/`) ||
    currentPath.startsWith(ROUTES.PROFILE) ||
    currentPath.startsWith(ROUTES.SETTINGS) ||
    currentPath.startsWith(ROUTES.WALLET) ||
    currentPath.startsWith("/user/wallet") ||
    currentPath.startsWith(ROUTES.SUPPORT);

  const navItems = [
    {
      label: "Home",
      href: ROUTES.OVERVIEW,
      icon: LayoutDashboard,
      isActive: isHome,
    },
    {
      label: "Services",
      href: ROUTES.SERVICES,
      icon: LayoutGrid,
      isActive: isServices,
    },
    {
      label: "Activity",
      href: ROUTES.TRANSACTIONS,
      icon: ReceiptText,
      isActive: isActivity,
    },
    {
      label: "Account",
      href: ROUTES.MENU,
      icon: UserRound,
      isActive: isAccount,
    },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className={cn(
        "border-border bg-card/95 pb-safe fixed right-0 bottom-0 left-0 z-40 flex h-16 items-center justify-around border-t px-2 shadow-[0_-10px_30px_-24px_rgba(15,23,42,0.45)] backdrop-blur-md md:hidden",
        className
      )}
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <motion.div
            key={item.label}
            className="flex-1"
            whileTap={{ scale: 0.94 }}
          >
            <Link
              href={item.href}
              aria-current={item.isActive ? "page" : undefined}
              className={cn(
                "relative focus-visible:ring-ring flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-medium transition-colors duration-200 focus-visible:ring-2 focus-visible:outline-none",
                item.isActive
                  ? "text-charcoal font-semibold dark:text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {item.isActive && (
                <motion.span
                  layoutId="mobileNavActivePill"
                  className="bg-butter dark:bg-primary/15 absolute inset-0 -top-0.5 -z-10 rounded-lg"
                  transition={{ type: "spring", stiffness: 450, damping: 35 }}
                />
              )}
              <Icon
                className="size-6 shrink-0"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <span className="truncate">{item.label}</span>
            </Link>
          </motion.div>
        );
      })}
    </nav>
  );
}
