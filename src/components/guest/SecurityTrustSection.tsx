import * as React from "react";
import { ShieldCheck, KeyRound, EyeOff, type LucideIcon } from "lucide-react";
import { SecurityShieldIllustration } from "@/components/shared/KorakIllustrations";
import { GUEST_CONTENT } from "@/config/guest-content";
import { NAV_ICON_STROKE_WIDTH } from "@/config/navigation";
import { cn } from "@/lib/utils";

const SECURITY_ICON_MAP: Record<string, LucideIcon> = {
  ShieldCheck,
  KeyRound,
  EyeOff,
};

export function SecurityTrustSection({ className }: { className?: string }) {
  const security = GUEST_CONTENT.security;

  return (
    <section
      id="security"
      aria-labelledby="security-heading"
      className={cn(
        "scroll-mt-20 border-b border-border bg-background py-14 sm:py-18 lg:py-24",
        className
      )}
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-7 lg:px-10">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold tracking-wider text-primary-text uppercase">
              Account Protection
            </p>
            <h2
              id="security-heading"
              className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            >
              {security.sectionTitle}
            </h2>
            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
              {security.sectionDescription}
            </p>
          </div>
          <div className="hidden shrink-0 lg:block">
            <SecurityShieldIllustration className="w-28" />
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 border-t border-border pt-10 md:grid-cols-3">
          {security.items.map((item) => {
            const Icon = SECURITY_ICON_MAP[item.iconName] ?? ShieldCheck;
            return (
              <div key={item.id} className="space-y-3">
                <div className="flex size-10 items-center justify-center rounded-lg border border-border bg-muted-surface text-foreground">
                  <Icon className="size-5" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
                </div>
                <h3 className="text-lg font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
