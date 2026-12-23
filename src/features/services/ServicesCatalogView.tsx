"use client";

import * as React from "react";
import Link from "next/link";
import {
  Gift,
  Headphones,
  Mail,
  MessageSquareText,
  Package,
  ReceiptText,
  Search,
  Shield,
  Smartphone,
  Sparkles,
  Users,
  Wallet,
  Wifi,
  type LucideIcon,
} from "lucide-react";
import { motion } from "motion/react";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { Input } from "@/components/ui/input";
import { RippleSpans, useRipple } from "@/components/ui/ripple";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { MOTION_VARIANTS } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { fetchAllServicesStatus } from "./api";

export interface AppServiceItem {
  id: string;
  serviceCode?: string;
  title: string;
  href: string;
  icon: LucideIcon;
  keywords?: string;
}

interface AppServiceSection {
  id: string;
  label: string;
  items: AppServiceItem[];
}

const SERVICE_SECTIONS: AppServiceSection[] = [
  {
    id: "telecom",
    label: "Telecom & Connectivity",
    items: [
      {
        id: "airtime",
        serviceCode: "airtime",
        title: "Airtime",
        href: ROUTES.AIRTIME,
        icon: Smartphone,
        keywords: "recharge topup mtn airtel glo 9mobile",
      },
      {
        id: "data",
        serviceCode: "data",
        title: "Data",
        href: ROUTES.DATA,
        icon: Wifi,
        keywords: "bundles internet sme gifting",
      },
      {
        id: "numbers",
        serviceCode: "sms",
        title: "Virtual Numbers",
        href: ROUTES.VIRTUAL_NUMBERS,
        icon: MessageSquareText,
        keywords: "sms otp verification whatsapp telegram",
      },
      {
        id: "emails",
        serviceCode: "disposable_emails",
        title: "Temp Emails",
        href: ROUTES.DISPOSABLE_EMAILS,
        icon: Mail,
        keywords: "disposable email temporary otp verification gmail outlook",
      },
      {
        id: "vpn",
        title: "VPN",
        href: ROUTES.VPN,
        icon: Shield,
        keywords: "wireguard openvpn privacy tunnel",
      },
    ],
  },
  {
    id: "marketplace",
    label: "Social & Marketplace",
    items: [
      {
        id: "social-buy",
        title: "Buy Accounts",
        href: ROUTES.SOCIAL_MEDIA_BUY,
        icon: Users,
        keywords: "instagram tiktok twitter youtube verified",
      },
      {
        id: "social-boost",
        title: "Social Boost",
        href: ROUTES.SOCIAL_MEDIA_BOOST,
        icon: Sparkles,
        keywords: "followers likes views engagement",
      },
      {
        id: "gift-cards",
        title: "Gift Cards",
        href: ROUTES.SERVICES,
        icon: Gift,
        keywords: "vouchers cards redeem",
      },
    ],
  },
  {
    id: "account",
    label: "Account & Finance",
    items: [
      {
        id: "wallet",
        title: "Wallet",
        href: ROUTES.WALLET,
        icon: Wallet,
        keywords: "balance fund deposit bank account",
      },
      {
        id: "orders",
        title: "Orders",
        href: ROUTES.ORDERS,
        icon: Package,
        keywords: "purchases receipts history",
      },
      {
        id: "transactions",
        title: "Transactions",
        href: ROUTES.TRANSACTIONS,
        icon: ReceiptText,
        keywords: "ledger statement payments",
      },
      {
        id: "support",
        title: "Support",
        href: ROUTES.SUPPORT,
        icon: Headphones,
        keywords: "help ticket customer care",
      },
    ],
  },
];

/**
 * App-inspired Services Catalog (/services).
 * Matches the Quick Actions icon tile aesthetic (butter/crimson-tinted rounded icon box,
 * touch ripple, subtle hover/tap motion, and concise label underneath).
 */
export function ServicesCatalogView() {
  const [inactiveCodes, setInactiveCodes] = React.useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = React.useState("");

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
        // Non-blocking: keep catalog usable if /api/v1/services is unreachable
      });
    return () => {
      ignore = true;
    };
  }, []);

  const filteredSections = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SERVICE_SECTIONS;

    return SERVICE_SECTIONS.map((section) => ({
      ...section,
      items: section.items.filter((item) => {
        const hay = `${item.title} ${section.label} ${item.keywords ?? ""}`.toLowerCase();
        return hay.includes(q);
      }),
    })).filter((section) => section.items.length > 0);
  }, [searchQuery]);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6" data-testid="services-catalog-view">
      <SubpageHeader
        title="Services"
        description="Tap any service to get started."
        fallbackHref={ROUTES.OVERVIEW}
        backLabel="Back to Home"
      />

      {/* App-Launcher Search Input */}
      <div className="relative">
        <Search
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2"
          strokeWidth={NAV_ICON_STROKE_WIDTH}
          aria-hidden="true"
        />
        <Input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search services..."
          aria-label="Search services"
          className="bg-card h-11 rounded-[10px] pl-10 text-sm"
        />
      </div>

      {/* Categorized App-Grid Sections */}
      {filteredSections.length === 0 ? (
        <div className="border-border bg-card rounded-[10px] border p-8 text-center">
          <p className="text-foreground text-sm font-semibold">No services found</p>
          <p className="text-muted-foreground mt-1 text-xs">
            Try a different search term like Airtime, Data, or Virtual Numbers.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredSections.map((section) => (
            <section
              key={section.id}
              aria-labelledby={`service-section-${section.id}`}
              className="border-border bg-card space-y-4 rounded-[10px] border p-4 sm:p-5"
            >
              <h2
                id={`service-section-${section.id}`}
                className="text-muted-foreground text-xs font-bold uppercase tracking-wider"
              >
                {section.label}
              </h2>

              <motion.div
                variants={MOTION_VARIANTS.staggerContainer}
                initial="initial"
                animate="animate"
                className="grid grid-cols-4 gap-x-2 gap-y-4 sm:gap-4"
              >
                {section.items.map((item) => (
                  <AppServiceTile
                    key={item.id}
                    item={item}
                    isOffline={Boolean(
                      item.serviceCode && inactiveCodes[item.serviceCode]
                    )}
                  />
                ))}
              </motion.div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function AppServiceTile({
  item,
  isOffline,
}: {
  item: AppServiceItem;
  isOffline: boolean;
}) {
  const Icon = item.icon;
  const { ripples, triggerRipple } = useRipple(420);

  return (
    <motion.div
      variants={MOTION_VARIANTS.staggerItem}
      whileHover={{ y: -2, transition: { duration: 0.14 } }}
      whileTap={{ scale: 0.96 }}
    >
      <Link
        href={item.href}
        onPointerDown={(e) => triggerRipple(e)}
        className="group focus-visible:ring-ring relative flex flex-col items-center justify-start gap-2 rounded-lg py-1 text-center transition-colors focus-visible:ring-2 focus-visible:outline-none"
      >
        <div
          className={cn(
            "bg-butter text-charcoal group-hover:bg-primary/25 dark:bg-primary/15 dark:text-primary dark:group-hover:bg-primary/25 relative flex size-13 items-center justify-center overflow-hidden rounded-[14px] border border-primary/15 transition-all duration-200 group-hover:scale-105 group-hover:border-primary/40 group-hover:shadow-[0_0_20px_rgba(245,196,0,0.22)] sm:size-15",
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
