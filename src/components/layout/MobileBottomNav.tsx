"use client";

import * as React from "react";
import Link from "next/link";
import {
  Home,
  Menu,
  ReceiptText,
  Wallet,
} from "lucide-react";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";

export interface MobileBottomNavProps {
  currentPath: string;
  className?: string;
}

/**
 * Unified 4-Destination Bottom Navigation Bar (Mobile, Tablet & Desktop).
 * 1. Home (/overview)
 * 2. Wallet (/wallet)
 * 3. Transactions (/transactions)
 * 4. Menu (/menu)
 */
export function MobileBottomNav({
  currentPath,
  className,
}: MobileBottomNavProps) {
  const isHome =
    currentPath === ROUTES.OVERVIEW ||
    currentPath === ROUTES.DASHBOARD ||
    currentPath === "/";

  const isWallet =
    currentPath.startsWith(ROUTES.WALLET) ||
    currentPath.startsWith("/user/wallet");

  const isTransactions =
    currentPath.startsWith(ROUTES.TRANSACTIONS) ||
    currentPath.startsWith(ROUTES.ORDERS);

  const isMenu =
    currentPath === ROUTES.MENU ||
    currentPath.startsWith(`${ROUTES.MENU}/`) ||
    currentPath.startsWith(ROUTES.PROFILE) ||
    currentPath.startsWith(ROUTES.SETTINGS) ||
    currentPath.startsWith(ROUTES.SUPPORT) ||
    currentPath.startsWith(ROUTES.SERVICES) ||
    currentPath.startsWith(ROUTES.AIRTIME) ||
    currentPath.startsWith(ROUTES.DATA) ||
    currentPath.startsWith(ROUTES.NUMBERS) ||
    currentPath.startsWith(ROUTES.VPN) ||
    currentPath.startsWith("/user/vpn") ||
    currentPath.startsWith("/social-media");

  const navItems = [
    {
      label: "Home",
      href: ROUTES.OVERVIEW,
      icon: Home,
      isActive: isHome,
    },
    {
      label: "Wallet",
      href: ROUTES.WALLET,
      icon: Wallet,
      isActive: isWallet,
    },
    {
      label: "Transactions",
      href: ROUTES.TRANSACTIONS,
      icon: ReceiptText,
      isActive: isTransactions,
    },
    {
      label: "Menu",
      href: ROUTES.MENU,
      icon: Menu,
      isActive: isMenu,
    },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className={cn(
        "border-border bg-card/95 pb-safe fixed right-0 bottom-0 left-0 z-40 border-t backdrop-blur-md shadow-[0_-6px_24px_-18px_rgba(0,0,0,0.18)]",
        className
      )}
    >
      <div className="mx-auto flex h-16 max-w-[960px] items-center justify-around px-2 sm:px-6">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.label}
              className="flex-1 max-w-[140px]"
              whileTap={{ scale: 0.96 }}
            >
              <Link
                href={item.href}
                aria-current={item.isActive ? "page" : undefined}
                className={cn(
                  "relative focus-visible:ring-ring flex flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-medium transition-colors duration-200 focus-visible:ring-2 focus-visible:outline-none",
                  item.isActive
                    ? "text-charcoal font-semibold dark:text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.isActive && (
                  <motion.span
                    layoutId="mobileNavActivePill"
                    className="bg-butter dark:bg-primary/15 absolute inset-x-2 inset-y-0.5 -z-10 rounded-lg"
                    transition={{ type: "spring", stiffness: 450, damping: 35 }}
                  />
                )}
                <Icon
                  className={cn(
                    "size-5 shrink-0 transition-transform duration-200",
                    item.isActive && "scale-105"
                  )}
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </nav>
  );
}
