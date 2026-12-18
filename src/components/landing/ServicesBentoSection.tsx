import Link from "next/link";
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
      className={cn("scroll-mt-20 border-t border-border bg-background py-20 sm:py-28", className)}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2
          id="services-heading"
          className="max-w-2xl text-3xl font-semibold tracking-tight text-foreground text-balance sm:text-4xl"
        >
          {sectionTitle}
        </h2>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
          {sectionDescription}
        </p>

        <div className="mt-12 grid overflow-hidden rounded-[10px] border border-border sm:grid-cols-2 sm:[&>*:nth-child(odd)]:border-r sm:[&>*:nth-child(n+3)]:border-t [&>*:not(:first-child)]:max-sm:border-t">
          {items.map((item) => {
            const Icon = SERVICE_ICONS[item.iconName];
            return (
              <article key={item.id} className="flex flex-col p-6 sm:p-8">
                <Icon className="size-6 text-primary" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
                <h3 className="mt-5 text-lg font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
                <Link
                  href={item.href}
                  className="mt-6 w-fit rounded-[10px] text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {item.ctaLabel}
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