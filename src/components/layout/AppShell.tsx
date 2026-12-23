"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { AnimatedMeshBackdrop } from "@/components/landing/MotionEffects";
import {
  type NavItem,
  type NavSection,
  ROUTES,
  SIDEBAR_NAV_SECTIONS,
  USER_MENU_ITEMS,
} from "@/config/navigation";
import { cn } from "@/lib/utils";
import { type TopbarUser } from "./Topbar";
import { MobileBottomNav } from "./MobileBottomNav";

export interface AppShellProps {
  children: React.ReactNode;
  /** Authenticated customer details (retained for API compatibility) */
  user?: TopbarUser | null;
  /** Unread notification badge count */
  unreadCount?: number;
  /** Custom notifications dropdown widget */
  notificationsSlot?: React.ReactNode;
  /** Optional custom wallet widget/pill */
  walletSlot?: React.ReactNode;
  /** Wallet balance string */
  walletBalance?: string;
  /** Additional content slot */
  topbarLeftSlot?: React.ReactNode;
  /** Sidebar navigation sections override (retained for API compatibility) */
  sections?: NavSection[];
  /** Granted user abilities for permission-aware navigation */
  abilities?: readonly string[];
  /** User dropdown menu items override */
  menuItems?: NavItem[];
  /** Optional pathname override (defaults to Next.js usePathname) */
  pathname?: string;
  /** Logout handler */
  onLogout?: () => void | Promise<void>;
  /** Pending state while logout request executes */
  isLoggingOut?: boolean;
  /** Initial desktop sidebar collapsed state (retained for API compatibility) */
  defaultSidebarCollapsed?: boolean;
  className?: string;
}

/**
 * Unified AppShell (Mobile-First PWA + Centered Desktop App Experience).
 * Renders the main application canvas and persistent 4-destination bottom navigation
 * (Home, Wallet, Transactions, Menu) without a redundant top header bar.
 */
export function AppShell({
  children,
  user: _user,
  unreadCount: _unreadCount = 0,
  notificationsSlot: _notificationsSlot,
  walletSlot: _walletSlot,
  walletBalance: _walletBalance,
  topbarLeftSlot: _topbarLeftSlot,
  sections: _sections = SIDEBAR_NAV_SECTIONS,
  abilities: _abilities,
  menuItems: _menuItems = USER_MENU_ITEMS,
  pathname: pathnameProp,
  onLogout: _onLogout,
  isLoggingOut: _isLoggingOut = false,
  defaultSidebarCollapsed: _defaultSidebarCollapsed = false,
  className,
}: AppShellProps) {
  const routerPathname = usePathname();
  const currentPath = pathnameProp ?? routerPathname ?? ROUTES.OVERVIEW;

  return (
    <div
      className={cn(
        "korak-app-canvas text-foreground relative flex min-h-screen w-full flex-col overflow-x-hidden",
        className
      )}
    >
      {/* Subtle ambient SaaS/fintech mesh backdrop behind dashboard workspace */}
      <AnimatedMeshBackdrop intensity="subtle" />

      <main className="relative z-10 flex-1 pb-24">{children}</main>

      {/* Persistent 4-item app navigation across mobile, tablet, and desktop */}
      <MobileBottomNav currentPath={currentPath} />
    </div>
  );
}
