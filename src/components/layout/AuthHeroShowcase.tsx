"use client";

import * as React from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { FINTECH_EASE } from "@/lib/motion";

const MESSAGES = [
  {
    id: "numbers",
    title: "Virtual Numbers",
    description:
      "Access virtual numbers and verification services.",
  },
  {
    id: "connectivity",
    title: "Airtime & Data",
    description: "Stay connected with convenient digital purchases.",
  },
  {
    id: "platform",
    title: "Korak",
    description: "Your everyday digital essentials, in one place.",
  },
] as const;

const MESSAGE_INTERVAL_MS = 5600;

/**
 * Burgundy brand panel for authentication.
 * Orbital graphic and slow message rotation. Copy stays Korak-specific.
 */
export function AuthHeroShowcase() {
  const [index, setIndex] = React.useState(0);
  const active = MESSAGES[index];

  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % MESSAGES.length);
    }, MESSAGE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="flex h-full flex-col justify-between text-white"
        role="region"
        aria-label="Korak Digitals"
      >
        <div className="relative mx-auto flex w-full max-w-md flex-1 items-center justify-center py-6">
          <AuthOrbitalMark />
        </div>

        <div className="max-w-md space-y-5">
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: FINTECH_EASE }}
            className="text-3xl leading-[1.15] font-semibold tracking-tight text-balance text-white xl:text-4xl"
          >
            Everything digital. One platform.
          </motion.h2>
          <p className="max-w-sm text-sm leading-relaxed text-white/80 text-pretty">
            Your everyday connectivity and digital services, brought together in
            one place.
          </p>

          <ul className="sr-only">
            {MESSAGES.map((message) => (
              <li key={message.id}>
                {message.title}. {message.description}
              </li>
            ))}
          </ul>

          <div className="min-h-[4.5rem]" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: FINTECH_EASE }}
              >
                <p className="text-sm font-semibold text-white">{active.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-white/75">
                  {active.description}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-2" role="tablist" aria-label="Platform highlights">
            {MESSAGES.map((message, messageIndex) => {
              const selected = messageIndex === index;
              return (
                <button
                  key={message.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={message.title}
                  onClick={() => setIndex(messageIndex)}
                  className={
                    selected
                      ? "h-1.5 w-6 rounded-full bg-white"
                      : "h-1.5 w-1.5 rounded-full bg-white/40 hover:bg-white/70"
                  }
                />
              );
            })}
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

function AuthOrbitalMark() {
  return (
    <div className="relative size-72 sm:size-80" aria-hidden="true">
      <div className="korak-glow-breathe pointer-events-none absolute inset-8 rounded-full bg-white/20 blur-3xl" />

      <span className="korak-particle absolute top-8 left-10 size-1.5 rounded-full bg-white" />
      <span className="korak-particle absolute top-16 right-8 size-1 rounded-full bg-white/80 [animation-delay:1.4s]" />
      <span className="korak-particle absolute bottom-14 left-14 size-1 rounded-full bg-white/70 [animation-delay:2.2s]" />
      <span className="korak-particle absolute right-12 bottom-10 size-1.5 rounded-full bg-white/90 [animation-delay:0.8s]" />

      <svg
        viewBox="0 0 320 320"
        className="korak-spin-slow absolute inset-0 size-full"
        fill="none"
      >
        <circle
          cx="160"
          cy="160"
          r="148"
          stroke="white"
          strokeOpacity="0.18"
          strokeWidth="1"
          strokeDasharray="3 10"
        />
        <circle cx="160" cy="12" r="3" fill="white" fillOpacity="0.85" />
      </svg>

      <svg
        viewBox="0 0 320 320"
        className="korak-spin-reverse absolute inset-6 size-[calc(100%-3rem)]"
        fill="none"
      >
        <circle
          cx="160"
          cy="160"
          r="124"
          stroke="white"
          strokeOpacity="0.28"
          strokeWidth="1"
        />
        <circle cx="284" cy="160" r="2.5" fill="white" />
      </svg>

      <div className="korak-float absolute inset-0 flex items-center justify-center">
        <div className="relative size-36">
          <div className="absolute inset-3 rounded-[28px] border border-white/25 bg-white/10 backdrop-blur-sm" />
          <div className="absolute inset-7 rounded-[22px] border border-white/30 bg-white/15" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex size-16 items-center justify-center rounded-2xl border border-white/40 bg-white/20 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.35)]">
              <svg viewBox="0 0 32 32" className="size-8" fill="none" aria-hidden="true">
                <path
                  d="M8 14.5 16 8l8 6.5V24H8v-9.5Z"
                  stroke="white"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path
                  d="M13 24v-6h6v6"
                  stroke="white"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
