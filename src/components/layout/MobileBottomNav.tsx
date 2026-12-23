"use client";

import * as React from "react";
import Link from "next/link";
import { House, Menu, ReceiptText, Wallet } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { cn } from "@/lib/utils";

export interface MobileBottomNavProps {
  currentPath: string;
  className?: string;
}

interface NavRippleItem {
  id: number;
  x: number;
  y: number;
  size: number;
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
  const prefersReducedMotion = useReducedMotion();
  const [ripplesByTab, setRipplesByTab] = React.useState<
    Record<string, NavRippleItem[]>
  >({});
  const nextRippleId = React.useRef(0);
  const timeoutIdsRef = React.useRef<number[]>([]);

  React.useEffect(() => {
    const timeoutIds = timeoutIdsRef.current;
    return () => {
      for (const id of timeoutIds) {
        window.clearTimeout(id);
      }
    };
  }, []);

  const spawnRipple = (
    label: string,
    e: React.PointerEvent<HTMLAnchorElement>
  ) => {
    if (prefersReducedMotion) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const maxDim = Math.max(rect.width, rect.height);
    if (maxDim <= 0) return;

    const id = ++nextRippleId.current;
    const hasCoords = e.clientX !== 0 || e.clientY !== 0;
    const x = hasCoords ? e.clientX - rect.left : rect.width / 2;
    const y = hasCoords ? e.clientY - rect.top : rect.height / 2;

    setRipplesByTab((prev) => ({
      ...prev,
      [label]: [...(prev[label] ?? []).slice(-2), { id, x, y, size: maxDim }],
    }));

    const timeoutId = window.setTimeout(() => {
      setRipplesByTab((prev) => ({
        ...prev,
        [label]: (prev[label] ?? []).filter((item) => item.id !== id),
      }));
    }, 400);
    timeoutIdsRef.current.push(timeoutId);
  };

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
    currentPath.startsWith(ROUTES.VIRTUAL_NUMBERS) ||
    currentPath.startsWith(ROUTES.DISPOSABLE_EMAILS) ||
    currentPath.startsWith(ROUTES.VPN) ||
    currentPath.startsWith("/user/vpn") ||
    currentPath.startsWith("/social-media");

  const navItems = [
    {
      label: "Home",
      href: ROUTES.OVERVIEW,
      icon: House,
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
        "border-border/70 bg-card/85 pb-safe fixed right-0 bottom-0 left-0 z-40 border-t backdrop-blur-xl shadow-[0_-4px_20px_rgba(0,0,0,0.04)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.3)]",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent"
      />
      <div className="mx-auto grid h-16 max-w-[960px] grid-cols-4 items-stretch px-1 sm:px-6">
        {navItems.map((item) => {
          const Icon = item.icon;
          const ripples = ripplesByTab[item.label] ?? [];

          return (
            <Link
              key={item.label}
              href={item.href}
              prefetch={false}
              aria-current={item.isActive ? "page" : undefined}
              onPointerDown={(e) => spawnRipple(item.label, e)}
              className={cn(
                "group relative flex h-full min-h-[48px] flex-col items-center justify-center gap-1 overflow-hidden rounded-lg px-1 text-[11px] leading-none transition-[color,opacity,transform] duration-200 select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:text-xs",
                !prefersReducedMotion &&
                  "active:scale-[0.97] active:opacity-85",
                item.isActive
                  ? "text-charcoal font-semibold dark:text-white"
                  : "text-muted-foreground hover:text-foreground font-medium"
              )}
            >
              {/* Clipped, subtle origin-based tap ripple */}
              {ripples.map((ripple) => (
                <span
                  key={ripple.id}
                  aria-hidden="true"
                  className="korak-nav-ripple bg-charcoal/12 dark:bg-primary/20 pointer-events-none absolute z-0 rounded-full"
                  style={{
                    width: ripple.size,
                    height: ripple.size,
                    left: ripple.x - ripple.size / 2,
                    top: ripple.y - ripple.size / 2,
                  }}
                />
              ))}

              <Icon
                className={cn(
                  "relative z-10 size-5 shrink-0 transition-transform duration-200",
                  !prefersReducedMotion &&
                    (item.isActive ? "scale-[1.04]" : "group-hover:scale-[1.03]")
                )}
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <span className="relative z-10 truncate">{item.label}</span>

              {/* Restrained KORAK golden-yellow active indicator underneath */}
              {item.isActive && (
                <motion.span
                  layoutId={prefersReducedMotion ? undefined : "mobileNavActiveBar"}
                  aria-hidden="true"
                  className="bg-primary pointer-events-none absolute bottom-1 z-10 h-[2.5px] w-10 rounded-full sm:w-12"
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 500, damping: 38 }
                  }
                />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
