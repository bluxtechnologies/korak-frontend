import * as React from "react";
import { SERVICE_ICONS } from "@/components/landing/service-icons";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { GUEST_CONTENT } from "@/config/guest-content";
import { cn } from "@/lib/utils";

export function ServicesSection({ className }: { className?: string }) {
  const services = GUEST_CONTENT.services;

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className={cn(
        "border-b border-border bg-background py-16 sm:py-20",
        className
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Section Header */}
        <div className="mx-auto mb-12 max-w-2xl space-y-2 text-center">
          <h2
            id="services-heading"
            className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
          >
            {services.sectionTitle}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {services.sectionDescription}
          </p>
        </div>

        {/* 6 Service Cards Grid: 3 in top row, 3 in bottom row on desktop */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.items.map((item) => {
            const Icon = SERVICE_ICONS[item.iconName];
            return (
              <Card
                key={item.id}
                className="rounded-2xl border border-border bg-card shadow-sm transition-[border-color,box-shadow] hover:border-primary/40 hover:shadow-md"
              >
                <CardHeader className="space-y-3 pb-3">
                  <div className="flex size-10 items-center justify-center rounded-md border border-border bg-background text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-lg font-semibold text-foreground">
                    {item.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
