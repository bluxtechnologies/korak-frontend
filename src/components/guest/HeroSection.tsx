import { HeroActions } from "@/components/landing/HeroActions";
import { SERVICE_ICONS } from "@/components/landing/service-icons";
import { NAV_ICON_STROKE_WIDTH } from "@/config/navigation";
import { GUEST_CONTENT } from "@/config/guest-content";
import { cn } from "@/lib/utils";

export interface HeroSectionProps {
  className?: string;
  headline?: string;
  support?: string;
  primaryCtaText?: string;
  primaryCtaHref?: string;
  secondaryCtaText?: string;
  secondaryCtaHref?: string;
}

export function HeroSection({
  className,
  headline = GUEST_CONTENT.hero.h1,
  support = GUEST_CONTENT.hero.support,
  primaryCtaText = "Get Started",
  primaryCtaHref = "/register",
  secondaryCtaText = "Explore Our Services",
  secondaryCtaHref = "#services",
}: HeroSectionProps) {
  return (
    <section
      aria-labelledby="hero-heading"
      className={cn("bg-background py-20 sm:py-28 lg:py-36", className)}
    >
      <div className="hero-animate-headline mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h1
          id="hero-heading"
          className="max-w-4xl text-5xl font-semibold leading-[1.05] tracking-tight text-foreground text-balance sm:text-6xl lg:text-7xl"
        >
          {headline.split("\n").map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg">
          {support}
        </p>
        <div className="mt-10">
          <HeroActions
            primaryText={primaryCtaText}
            primaryHref={primaryCtaHref}
            secondaryText={secondaryCtaText}
            secondaryHref={secondaryCtaHref}
          />
        </div>
        <ul
          aria-label="Korak services"
          className="mt-16 grid gap-x-8 gap-y-4 border-t border-border pt-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {GUEST_CONTENT.services.items.map((item) => {
            const Icon = SERVICE_ICONS[item.iconName];
            return (
              <li key={item.id} className="flex items-center gap-3 text-sm font-medium text-foreground">
                <Icon className="size-4 text-primary" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
                {item.title}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}