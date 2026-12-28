"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, FileText } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { ScrollReveal } from "@/components/landing/MotionEffects";
import { GUEST_CONTENT, type LegalDocument } from "@/config/guest-content";
import { NAV_ICON_STROKE_WIDTH } from "@/config/navigation";
import { cn } from "@/lib/utils";

export interface LegalPageViewProps {
  document: LegalDocument;
  illustrationSrc?: string;
  illustrationAlt?: string;
  className?: string;
}

export function LegalPageView({
  document,
  illustrationSrc,
  illustrationAlt,
  className,
}: LegalPageViewProps) {
  const isReviewed = GUEST_CONTENT.legalReviewed;
  const draftNotice = GUEST_CONTENT.legalDraftNotice;

  const isPrivacy = document.title.toLowerCase().includes("privacy");
  const resolvedIllustrationSrc =
    illustrationSrc ??
    (isPrivacy
      ? "/illustrations/legal-privacy.svg"
      : "/illustrations/legal-terms.svg");
  const resolvedIllustrationAlt =
    illustrationAlt ??
    (isPrivacy
      ? "Privacy policy and personal data protection illustration"
      : "Terms of service and legal agreement illustration");

  return (
    <article className={cn("bg-background text-foreground relative", className)}>
      {/* Top Editorial Header Band with Dedicated unDraw Illustration */}
      <div className="border-border bg-muted/35 relative overflow-hidden border-b py-12 sm:py-16">
        <div className="relative mx-auto max-w-[1100px] px-5 sm:px-7 lg:px-10">
          <div className="mb-6 print:hidden">
            <Link
              href="/"
              className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-xs font-semibold transition-colors sm:text-sm"
            >
              <ArrowLeft
                className="size-4"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <span>Back to Home</span>
            </Link>
          </div>

          {!isReviewed && (
            <Alert
              variant="warning"
              className="border-warning-border bg-warning-surface text-foreground mb-6 rounded-xl print:hidden"
              data-testid="legal-draft-banner"
            >
              <AlertTriangle
                className="text-warning size-5 shrink-0"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <div className="ml-2">
                <AlertTitle className="text-foreground text-sm font-semibold">
                  {draftNotice.title}
                </AlertTitle>
                <AlertDescription className="text-muted-foreground mt-1 text-xs">
                  {draftNotice.message}
                </AlertDescription>
              </div>
            </Alert>
          )}

          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <header className="space-y-3 lg:col-span-7">
              <div className="border-border bg-card text-muted-foreground inline-flex items-center gap-2 rounded-lg border px-3 py-1 text-[11px] font-semibold tracking-wider uppercase">
                <FileText
                  className="text-primary-text dark:text-primary size-3.5"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <span>Last Updated: {document.lastUpdated}</span>
              </div>
              <h1
                id="legal-doc-title"
                className="text-foreground text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl"
              >
                {document.title}
              </h1>
              <p className="text-muted-foreground pt-1 text-sm leading-relaxed sm:text-base">
                {document.description}
              </p>
            </header>

            <div className="lg:col-span-5 print:hidden">
              <div className="border-border bg-card flex items-center justify-center rounded-2xl border p-5 sm:p-6 dark:bg-[#F5F4F0]">
                <Image
                  src={resolvedIllustrationSrc}
                  alt={resolvedIllustrationAlt}
                  width={320}
                  height={200}
                  unoptimized
                  className="h-36 w-auto max-w-full object-contain sm:h-44"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content: Sticky Table of Contents + Crisp Solid Prose Sections */}
      <div className="mx-auto max-w-[1100px] px-5 py-10 sm:px-7 sm:py-14 lg:px-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Sticky Table of Contents */}
          <nav
            aria-label="Table of contents"
            className="lg:sticky lg:top-24 lg:col-span-4 print:hidden"
          >
            <div className="border-border bg-card rounded-2xl border p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <p className="border-border text-muted-foreground border-b pb-3 text-xs font-semibold tracking-wider uppercase">
                Contents
              </p>
              <ol className="mt-3 space-y-1.5 text-xs sm:text-sm">
                {document.sections.map((sec) => (
                  <li key={sec.id}>
                    <a
                      href={`#${sec.id}`}
                      className="text-muted-foreground hover:bg-muted/70 hover:text-foreground block rounded-lg px-2.5 py-2 font-medium transition-colors"
                    >
                      {sec.title}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>

          {/* Sections Body */}
          <div className="space-y-5 lg:col-span-8">
            {document.sections.map((section, idx) => (
              <ScrollReveal key={section.id} delay={Math.min(idx * 0.04, 0.2)}>
                <section
                  id={section.id}
                  aria-labelledby={`heading-${section.id}`}
                  className="border-border bg-card scroll-mt-24 space-y-3 rounded-2xl border p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:p-7"
                >
                  <h2
                    id={`heading-${section.id}`}
                    className="border-border/70 text-foreground border-b pb-2.5 text-lg font-bold tracking-tight sm:text-xl"
                  >
                    {section.title}
                  </h2>
                  <div className="text-muted-foreground space-y-3 text-sm leading-relaxed sm:text-base">
                    {section.paragraphs.map((p, pIdx) => (
                      <p key={pIdx}>{p}</p>
                    ))}
                  </div>
                </section>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
