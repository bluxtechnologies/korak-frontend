"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, Menu } from "lucide-react";
import {
  type NavItem,
  type NavSection,
  NAV_ICON_STROKE_WIDTH,
  ROUTES,
  SIDEBAR_NAV_SECTIONS,
  USER_MENU_ITEMS,
} from "@/config/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Topbar, type TopbarUser } from "./Topbar";
import { MobileBottomNav } from "./MobileBottomNav";

export interface AppShellProps {
  children: React.ReactNode;
  /** Authenticated customer details for topbar user menu */
  user?: TopbarUser | null;
  /** Unread notification badge count when using default bell link */
  unreadCount?: number;
  /** Custom notifications dropdown widget (F14) */
  notificationsSlot?: React.ReactNode;
  /** Optional custom wallet widget/pill */
  walletSlot?: React.ReactNode;
  /** Wallet balance string displayed in the wallet pill (defaults to ₦0.00) */
  walletBalance?: string;
  /** Additional content placed beside mobile menu trigger in Topbar left slot */
  topbarLeftSlot?: React.ReactNode;
  /** Sidebar navigation sections override (retained for API compatibility) */
  sections?: NavSection[];
  /** Granted user abilities for permission-aware navigation */
  abilities?: readonly string[];
  /** User dropdown menu items override */
  menuItems?: NavItem[];
  /** Optional pathname override (defaults to Next.js usePathname) */
  pathname?: string;
  /** Logout handler passed to Topbar user menu */
  onLogout?: () => void | Promise<void>;
  /** Pending state while logout request executes */
  isLoggingOut?: boolean;
  /** Initial desktop sidebar collapsed state (retained for API compatibility) */
  defaultSidebarCollapsed?: boolean;
  className?: string;
}

/**
 * Unified AppShell (Mobile-First PWA + Centered Desktop App Experience).
 * Preserves the exact 4-destination app navigation (Home, Wallet, Transactions, Menu)
 * across mobile, tablet, and desktop without a desktop enterprise sidebar.
 */
export function AppShell({
  children,
  user,
  unreadCount = 0,
  notificationsSlot,
  walletSlot,
  walletBalance,
  topbarLeftSlot,
  sections: _sections = SIDEBAR_NAV_SECTIONS,
  abilities: _abilities,
  menuItems = USER_MENU_ITEMS,
  pathname: pathnameProp,
  onLogout,
  isLoggingOut = false,
  defaultSidebarCollapsed: _defaultSidebarCollapsed = false,
  className,
}: AppShellProps) {
  const routerPathname = usePathname();
  const currentPath = pathnameProp ?? routerPathname ?? ROUTES.OVERVIEW;

  const isMenuPage = currentPath === ROUTES.MENU;

  const appTopbarLeft = (
    <div className="flex items-center gap-2.5">
      <Button
        asChild
        variant="ghost"
        size="icon"
        aria-label={isMenuPage ? "Back to Dashboard" : "Open Menu Page"}
        className="text-muted-foreground hover:text-foreground h-9 w-9 rounded-lg md:hidden"
      >
        <Link href={isMenuPage ? ROUTES.OVERVIEW : ROUTES.MENU}>
          <Menu className="size-5" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
        </Link>
      </Button>

      <Link
        href={ROUTES.OVERVIEW}
        aria-label="KORAK Home"
        className="focus-visible:ring-ring hidden items-center gap-2 rounded-lg px-1.5 py-1 text-sm font-semibold text-foreground transition-colors hover:bg-muted/70 focus-visible:ring-2 focus-visible:outline-none md:inline-flex"
      >
        <span className="flex size-7 items-center justify-center rounded-md bg-charcoal text-primary dark:bg-primary/15">
          <LayoutGrid className="size-4" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
        </span>
        <span className="tracking-tight">Overview</span>
      </Link>

      {topbarLeftSlot}
    </div>
  );

  return (
    <div
      className={cn(
        "korak-app-canvas text-foreground flex min-h-screen w-full flex-col",
        className
      )}
    >
      <Topbar
        user={user}
        unreadCount={unreadCount}
        notificationsSlot={notificationsSlot}
        walletSlot={walletSlot}
        walletBalance={walletBalance}
        menuItems={menuItems}
        onLogout={onLogout}
        isLoggingOut={isLoggingOut}
        leftSlot={appTopbarLeft}
        className="sticky top-0 z-30"
      />

      <main className="flex-1 pb-24">{children}</main>

      {/* Persistent 4-item app navigation across mobile, tablet, and desktop */}
      <MobileBottomNav currentPath={currentPath} />
    </div>
  );
}
