import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SERVICE_ICONS } from "@/components/landing/service-icons";
import { NAV_ICON_STROKE_WIDTH } from "@/config/navigation";
import { GUEST_CONTENT } from "@/config/guest-content";
import { cn } from "@/lib/utils";

export function ServicesBentoSection({ className }: { className?: string }) {
  const { sectionTitle, sectionDescription, items } = GUEST_CONTENT.services;

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className={cn(
        "scroll-mt-20 border-b border-border bg-background py-14 sm:py-18 lg:py-24",
        className
      )}
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-7 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-primary-text uppercase">
            Services Portfolio
          </p>
          <h2
            id="services-heading"
            className="mt-2 text-3xl font-bold tracking-tight text-foreground text-balance sm:text-4xl"
          >
            {sectionTitle}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
            {sectionDescription}
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {items.map((item) => {
            const Icon = SERVICE_ICONS[item.iconName];
            return (
              <article
                key={item.id}
                className="group flex flex-col justify-between rounded-[16px] border border-border bg-card p-7 shadow-xs transition-[border-color,box-shadow] duration-200 hover:border-border-strong hover:shadow-sm sm:p-8"
              >
                <div>
                  <div className="flex size-12 items-center justify-center rounded-[12px] bg-butter text-charcoal dark:bg-primary/15 dark:text-primary">
                    <Icon className="size-6" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-[22px] font-bold tracking-tight text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {item.description}
                  </p>
                </div>

                <Link
                  href={item.href}
                  className="mt-6 inline-flex w-fit items-center gap-1.5 rounded-md text-sm font-semibold text-foreground underline-offset-4 transition-colors hover:text-primary-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>{item.ctaLabel}</span>
                  <ArrowRight
                    className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    strokeWidth={NAV_ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <span className="sr-only">: {item.title}</span>
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
