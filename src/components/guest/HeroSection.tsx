import { HeroActions } from "@/components/landing/HeroActions";
import { SERVICE_ICONS } from "@/components/landing/service-icons";
import { HeroWorkspaceIllustration } from "@/components/shared/KorakIllustrations";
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
      className={cn(
        "relative overflow-hidden bg-charcoal text-white py-14 sm:py-18 lg:py-24",
        className
      )}
    >
      {/* Subtle geometric radial highlight — Direction B Premium Fintech */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 size-[420px] rounded-full bg-primary/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-[1200px] px-5 sm:px-7 lg:px-10">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-medium tracking-wide text-butter">
              <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
              KORAK by Korak Digitals
            </p>

            <h1
              id="hero-heading"
              className="mt-6 max-w-2xl text-4xl font-extrabold leading-[1.06] tracking-tight text-white text-balance sm:text-5xl lg:text-[64px]"
            >
              {headline.split("\n").map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#B5B5B5] text-pretty sm:text-lg">
              {support}
            </p>

            <div className="mt-8">
              <HeroActions
                primaryText={primaryCtaText}
                primaryHref={primaryCtaHref}
                secondaryText={secondaryCtaText}
                secondaryHref={secondaryCtaHref}
              />
            </div>
          </div>

          <div className="hidden lg:col-span-5 lg:flex lg:justify-end">
            <div className="w-full max-w-[380px] rounded-[20px] border border-white/10 bg-white/[0.03] p-6">
              <HeroWorkspaceIllustration />
            </div>
          </div>
        </div>

        <ul
          aria-label="Korak services"
          className="mt-14 grid gap-x-8 gap-y-4 border-t border-white/10 pt-8 sm:grid-cols-2 lg:grid-cols-4"
        >
          {GUEST_CONTENT.services.items.map((item) => {
            const Icon = SERVICE_ICONS[item.iconName];
            return (
              <li
                key={item.id}
                className="flex items-center gap-3 text-sm font-medium text-white/90"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-primary">
                  <Icon className="size-4" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
                </span>
                {item.title}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
