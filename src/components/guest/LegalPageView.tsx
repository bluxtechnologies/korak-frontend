"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  FileText,
  LifeBuoy,
  List,
  Mail,
  Printer,
  ShieldCheck,
} from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  AnimatedMeshBackdrop,
  PulseRippleBadge,
} from "@/components/landing/MotionEffects";
import { GUEST_CONTENT, type LegalDocument } from "@/config/guest-content";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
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

  const [activeSectionId, setActiveSectionId] = React.useState<string>(
    document.sections[0]?.id ?? ""
  );
  const [isMobileTocOpen, setIsMobileTocOpen] = React.useState(false);

  // Active scroll-spy via IntersectionObserver (gracefully skipped in jsdom / unsupported browsers)
  React.useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof IntersectionObserver === "undefined" ||
      document.sections.length === 0
    ) {
      return;
    }

    const elements = document.sections
      .map((s) => window.document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top
          );
        if (visible[0]?.target.id) {
          setActiveSectionId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-18% 0px -65% 0px",
        threshold: 0,
      }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [document.sections]);

  const activeSection =
    document.sections.find((s) => s.id === activeSectionId) ??
    document.sections[0];

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <article className={cn("bg-background text-foreground relative", className)}>
      {/* Top Editorial Header Band — Homepage Architectural Grid + Warm Golden Glows */}
      <div className="border-border bg-background relative overflow-hidden border-b py-10 sm:py-14 lg:py-16">
        <AnimatedMeshBackdrop intensity="normal" className="print:hidden" />

        <div className="relative z-10 mx-auto max-w-[1140px] px-5 sm:px-7 lg:px-10">
          {/* Top Utility Bar: Back to Home + Terms/Privacy Switcher + Print */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 print:hidden">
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

            <div className="flex flex-wrap items-center gap-2">
              <nav
                aria-label="Legal documents"
                className="border-border bg-card inline-flex items-center rounded-xl border p-1 shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
              >
                <Link
                  href="/terms"
                  aria-current={!isPrivacy ? "page" : undefined}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                    !isPrivacy
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <FileText
                    className="size-3.5"
                    strokeWidth={NAV_ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <span>Terms</span>
                </Link>
                <Link
                  href="/privacy"
                  aria-current={isPrivacy ? "page" : undefined}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                    isPrivacy
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <ShieldCheck
                    className="size-3.5"
                    strokeWidth={NAV_ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <span>Privacy</span>
                </Link>
              </nav>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handlePrint}
                className="h-9 rounded-xl px-3 text-xs font-semibold"
              >
                <Printer
                  className="size-3.5"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">Print</span>
              </Button>
            </div>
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

          {/* Split Header: Editorial Copy + Dedicated unDraw Illustration */}
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <header className="space-y-4 lg:col-span-7">
              <PulseRippleBadge>
                {isPrivacy ? "Data & Privacy" : "Platform Terms"}
              </PulseRippleBadge>

              <h1
                id="legal-doc-title"
                className="text-foreground text-3xl font-extrabold tracking-tight text-balance sm:text-4xl lg:text-5xl"
              >
                {document.title}
              </h1>

              <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed text-pretty sm:text-base">
                {document.description}
              </p>

              <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs font-medium">
                <span className="border-border bg-card inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1">
                  <FileText
                    className="text-primary-text dark:text-primary size-3.5"
                    strokeWidth={NAV_ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <span>Last updated: {document.lastUpdated}</span>
                </span>
                <span>{document.sections.length} sections</span>
                <span>Korak Digitals · Nigeria</span>
              </div>
            </header>

            <div className="lg:col-span-5 print:hidden">
              <div className="border-border bg-card flex items-center justify-center rounded-2xl border p-5 shadow-[0_4px_16px_rgba(0,0,0,0.04)] sm:p-6 dark:bg-[#F5F4F0]">
                <Image
                  src={resolvedIllustrationSrc}
                  alt={resolvedIllustrationAlt}
                  width={340}
                  height={210}
                  priority
                  unoptimized
                  className="h-36 w-auto max-w-full object-contain sm:h-44"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Reading Area: Sticky Scroll-Spy TOC + Unified Clean Editorial Document */}
      <div className="mx-auto max-w-[1140px] px-5 py-10 sm:px-7 sm:py-14 lg:px-10">
        {/* Mobile Collapsible Jump Menu */}
        <div className="mb-6 lg:hidden print:hidden">
          <div className="border-border bg-card overflow-hidden rounded-xl border shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <button
              type="button"
              onClick={() => setIsMobileTocOpen((prev) => !prev)}
              aria-expanded={isMobileTocOpen}
              className="text-foreground flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left text-xs font-semibold"
            >
              <span className="flex min-w-0 items-center gap-2">
                <List
                  className="text-primary-text dark:text-primary size-4 shrink-0"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <span className="truncate">
                  Jump to section:{" "}
                  <span className="text-muted-foreground font-normal">
                    {activeSection?.title}
                  </span>
                </span>
              </span>
              <ChevronDown
                className={cn(
                  "text-muted-foreground size-4 shrink-0 transition-transform duration-200",
                  isMobileTocOpen && "rotate-180"
                )}
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            </button>

            {isMobileTocOpen && (
              <nav
                aria-label="Mobile table of contents"
                className="border-border border-t px-2 py-2"
              >
                <ol className="space-y-0.5 text-xs">
                  {document.sections.map((sec) => {
                    const isActive = sec.id === activeSectionId;
                    return (
                      <li key={sec.id}>
                        <a
                          href={`#${sec.id}`}
                          onClick={() => {
                            setActiveSectionId(sec.id);
                            setIsMobileTocOpen(false);
                          }}
                          className={cn(
                            "block rounded-lg px-3 py-2 transition-colors",
                            isActive
                              ? "bg-butter text-charcoal dark:bg-primary/15 dark:text-primary font-semibold"
                              : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                          )}
                        >
                          {sec.title}
                        </a>
                      </li>
                    );
                  })}
                </ol>
              </nav>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* Desktop Sticky Active Scroll-Spy Table of Contents */}
          <aside className="hidden lg:sticky lg:top-24 lg:col-span-4 lg:block print:hidden">
            <nav
              aria-label="Table of contents"
              className="border-border bg-card rounded-2xl border p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
            >
              <p className="border-border text-muted-foreground border-b pb-3 text-[11px] font-semibold tracking-wider uppercase">
                On this page
              </p>
              <ol className="mt-3 space-y-1 text-xs sm:text-[13px]">
                {document.sections.map((sec) => {
                  const isActive = sec.id === activeSectionId;
                  return (
                    <li key={sec.id}>
                      <a
                        href={`#${sec.id}`}
                        onClick={() => setActiveSectionId(sec.id)}
                        className={cn(
                          "block rounded-lg border-l-2 px-3 py-2 transition-colors",
                          isActive
                            ? "border-primary bg-butter/55 text-foreground dark:bg-primary/15 font-semibold"
                            : "text-muted-foreground hover:bg-muted/60 hover:text-foreground border-transparent font-medium"
                        )}
                      >
                        {sec.title}
                      </a>
                    </li>
                  );
                })}
              </ol>

              {/* Cross-link to the companion legal document */}
              <div className="border-border mt-5 border-t pt-4">
                <p className="text-muted-foreground text-[11px] font-medium">
                  Related document
                </p>
                <Link
                  href={isPrivacy ? "/terms" : "/privacy"}
                  className="text-foreground hover:text-primary-text dark:hover:text-primary mt-1 inline-flex items-center gap-1.5 text-xs font-semibold transition-colors"
                >
                  <span>
                    {isPrivacy ? "Read Terms of Service" : "Read Privacy Policy"}
                  </span>
                  <ArrowRight
                    className="size-3.5"
                    strokeWidth={NAV_ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </nav>
          </aside>

          {/* Unified Clean Editorial Reading Document */}
          <div className="space-y-8 lg:col-span-8">
            <div className="border-border bg-card divide-border/70 divide-y rounded-2xl border px-6 py-2 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:px-10 sm:py-4">
              {document.sections.map((section, idx) => {
                const sectionNumber = String(idx + 1).padStart(2, "0");
                return (
                  <section
                    key={section.id}
                    id={section.id}
                    aria-labelledby={`heading-${section.id}`}
                    className="scroll-mt-28 py-7 first:pt-5 last:pb-5 sm:py-8"
                  >
                    <div className="flex items-start gap-3.5">
                      <span
                        aria-hidden="true"
                        className="bg-butter text-charcoal dark:bg-primary/15 dark:text-primary mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-bold"
                      >
                        {sectionNumber}
                      </span>
                      <div className="min-w-0 flex-1 space-y-3">
                        <h2
                          id={`heading-${section.id}`}
                          className="text-foreground text-lg font-bold tracking-tight sm:text-xl"
                        >
                          {section.title}
                        </h2>
                        <div className="text-muted-foreground space-y-3.5 text-sm leading-7 sm:text-[15px]">
                          {section.paragraphs.map((p, pIdx) => (
                            <p key={pIdx}>{p}</p>
                          ))}
                        </div>
                      </div>
                    </div>
                  </section>
                );
              })}
            </div>

            {/* Bottom Charcoal Support Strip */}
            <div className="bg-charcoal relative overflow-hidden rounded-2xl border border-white/10 p-6 text-white shadow-[0_8px_24px_rgba(0,0,0,0.1)] sm:p-8 print:hidden">
              <div
                aria-hidden="true"
                className="via-primary/55 pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent to-transparent"
              />
              <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3.5">
                  <div className="bg-primary/15 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                    <LifeBuoy
                      className="size-5"
                      strokeWidth={NAV_ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-white sm:text-lg">
                      Questions about this policy?
                    </h3>
                    <p className="max-w-md text-xs leading-relaxed text-white/75 sm:text-sm">
                      Reach our support team through the KORAK Support Center or
                      by email anytime.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0">
                  <Button
                    asChild
                    size="sm"
                    className="h-10 rounded-xl px-4 text-xs font-semibold"
                  >
                    <Link href={ROUTES.SUPPORT}>
                      <span>Support Center</span>
                      <ArrowRight
                        className="size-3.5"
                        strokeWidth={NAV_ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="h-10 rounded-xl border-white/20 bg-white/5 px-4 text-xs font-semibold text-white hover:bg-white/15 hover:text-white"
                  >
                    <a href="mailto:support@korakdigital.com">
                      <Mail
                        className="size-3.5"
                        strokeWidth={NAV_ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                      <span>support@korakdigital.com</span>
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
