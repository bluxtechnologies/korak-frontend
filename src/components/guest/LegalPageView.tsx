"use client";

import * as React from "react";
import { AlertTriangle, FileText } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { AnimatedMeshBackdrop, ScrollReveal } from "@/components/landing/MotionEffects";
import { GUEST_CONTENT, type LegalDocument } from "@/config/guest-content";
import { cn } from "@/lib/utils";

export interface LegalPageViewProps {
  document: LegalDocument;
  className?: string;
}

export function LegalPageView({
  document,
  className,
}: LegalPageViewProps) {
  const isReviewed = GUEST_CONTENT.legalReviewed;
  const draftNotice = GUEST_CONTENT.legalDraftNotice;

  return (
    <article className={cn("relative bg-background text-foreground", className)}>
      {/* Top Hero Header with Subtle Mesh & Ambient Glow */}
      <div className="relative overflow-hidden border-b border-border/70 bg-muted/25 py-12 sm:py-16">
        <AnimatedMeshBackdrop intensity="subtle" />

        <div className="relative mx-auto max-w-[1100px] px-5 sm:px-7 lg:px-10">
          {!isReviewed && (
            <Alert
              variant="warning"
              className="mb-6 rounded-[14px] border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200 print:hidden"
              data-testid="legal-draft-banner"
            >
              <AlertTriangle
                className="size-5 shrink-0 text-amber-600 dark:text-amber-400"
                aria-hidden="true"
              />
              <div className="ml-2">
                <AlertTitle className="text-sm font-semibold">
                  {draftNotice.title}
                </AlertTitle>
                <AlertDescription className="mt-1 text-xs text-amber-800/90 dark:text-amber-300/90">
                  {draftNotice.message}
                </AlertDescription>
              </div>
            </Alert>
          )}

          <header className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/85 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground backdrop-blur-md">
              <FileText className="size-3.5 text-primary-text dark:text-primary" />
              <span>Last Updated: {document.lastUpdated}</span>
            </div>
            <h1
              id="legal-doc-title"
              className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl"
            >
              {document.title}
            </h1>
            <p className="pt-1 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {document.description}
            </p>
          </header>
        </div>
      </div>

      {/* Main Content: Sticky Table of Contents + Prose Cards */}
      <div className="mx-auto max-w-[1100px] px-5 py-10 sm:px-7 sm:py-14 lg:px-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Sticky Table of Contents */}
          <nav
            aria-label="Table of contents"
            className="lg:col-span-4 lg:sticky lg:top-24 print:hidden"
          >
            <div className="rounded-[20px] border border-border/80 bg-card/85 p-5 shadow-xs backdrop-blur-md">
              <p className="border-b border-border/60 pb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Contents
              </p>
              <ol className="mt-3 space-y-2 text-xs sm:text-sm">
                {document.sections.map((sec) => (
                  <li key={sec.id}>
                    <a
                      href={`#${sec.id}`}
                      className="block rounded-lg px-2.5 py-1.5 text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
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
                  className="scroll-mt-24 rounded-[20px] border border-border/80 bg-card/85 p-6 shadow-xs backdrop-blur-md sm:p-7 space-y-3"
                >
                  <h2
                    id={`heading-${section.id}`}
                    className="border-b border-border/50 pb-2.5 text-lg font-bold tracking-tight text-foreground sm:text-xl"
                  >
                    {section.title}
                  </h2>
                  <div className="space-y-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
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
