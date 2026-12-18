import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GUEST_CONTENT } from "@/config/guest-content";
import { cn } from "@/lib/utils";

export function ClosingCtaSection({ className }: { className?: string }) {
  const closing = GUEST_CONTENT.closingCta;

  return (
    <section
      aria-labelledby="cta-heading"
      className={cn("bg-background py-14 sm:py-18 lg:py-24", className)}
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-7 lg:px-10">
        <div className="rounded-[20px] bg-charcoal p-8 text-center text-white shadow-sm sm:p-12 lg:p-16">
          <div className="mx-auto max-w-2xl space-y-5">
            <h2
              id="cta-heading"
              className="text-3xl font-bold tracking-tight text-white sm:text-4xl"
            >
              {closing.title}
            </h2>

            <p className="text-base leading-relaxed text-[#B5B5B5]">
              {closing.description}
            </p>

            <div className="flex flex-col items-center justify-center gap-3 pt-3 sm:flex-row">
              <Button size="lg" asChild className="h-12 w-full rounded-lg px-8 sm:w-auto">
                <Link href="/register">
                  <span>{closing.ctaPrimary}</span>
                  <ArrowRight className="ml-1 size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                variant="outline"
                size="lg"
                asChild
                className="h-12 w-full rounded-lg border-white/20 bg-white/5 px-8 text-white hover:bg-white/10 hover:text-white sm:w-auto"
              >
                <Link href="/login">{closing.ctaSecondary}</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
