"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { RippleSpans, useRipple } from "@/components/ui/ripple";
import { cn } from "@/lib/utils";

/**
 * AuthAmbientCanvas
 * Carries the homepage's signature architectural grid pattern, drifting KORAK
 * golden-yellow ambient glows, subtle concentric ripple rings, and tactile
 * touch/click ripple feedback across mobile, tablet, and desktop auth screens.
 * Strictly respects `prefers-reduced-motion`.
 */
export function AuthAmbientCanvas({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const { ripples, triggerRipple } = useRipple(550);

  const handleBackgroundTap = (e: React.PointerEvent<HTMLDivElement>) => {
    // Only spawn ambient canvas ripple when tapping non-interactive background areas
    const target = e.target as HTMLElement | null;
    if (
      target?.closest(
        "button, a, input, textarea, select, label, [role='button'], [role='checkbox']"
      )
    ) {
      return;
    }
    triggerRipple(e);
  };

  return (
    <div
      onPointerDown={handleBackgroundTap}
      className={cn(
        "bg-background text-foreground relative flex min-h-[100dvh] flex-col justify-between overflow-hidden sm:items-center sm:justify-center sm:px-6 sm:py-10",
        className
      )}
    >
      {/* Top golden accent hairline across viewport */}
      <div
        aria-hidden="true"
        className="via-primary/70 pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] bg-gradient-to-r from-transparent to-transparent"
      />

      {/* Ambient Homepage-Matched Pattern, Glows & Concentric Ripple Graphics */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        {/* Architectural grid pattern — crisp on mobile (36px) and desktop (48px) */}
        <div
          className="text-foreground absolute inset-0 opacity-[0.06] sm:opacity-[0.045] dark:opacity-[0.08]"
          style={{
            backgroundImage:
              "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
            backgroundSize: "36px 36px",
            maskImage:
              "radial-gradient(ellipse 95% 85% at 50% 35%, #000 35%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 95% 85% at 50% 35%, #000 35%, transparent 100%)",
          }}
        />

        {/* Primary Golden Glow Orb — tuned for visibility on small mobile viewports */}
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : {
                  x: [0, 26, -18, 0],
                  y: [0, -22, 14, 0],
                  scale: [1, 1.08, 0.96, 1],
                }
          }
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -top-20 -right-16 size-72 rounded-full opacity-55 blur-[72px] sm:-top-28 sm:right-[8%] sm:size-[420px] sm:opacity-40 sm:blur-[96px] dark:opacity-25"
          style={{
            background:
              "radial-gradient(circle, rgba(245, 196, 0, 0.62) 0%, rgba(255, 243, 176, 0.34) 48%, transparent 76%)",
          }}
        />

        {/* Secondary Warm Bottom-Left Glow Orb */}
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : {
                  x: [0, -22, 16, 0],
                  y: [0, 20, -14, 0],
                  scale: [1, 0.95, 1.06, 1],
                }
          }
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -bottom-24 -left-16 size-64 rounded-full opacity-45 blur-[68px] sm:-bottom-28 sm:left-[6%] sm:size-[360px] sm:opacity-35 sm:blur-[90px] dark:opacity-20"
          style={{
            background:
              "radial-gradient(circle, rgba(245, 196, 0, 0.45) 0%, rgba(255, 243, 176, 0.2) 52%, transparent 78%)",
          }}
        />

        {/* Subtle Expanding Concentric Ripple Rings (Upper Right) */}
        <div className="absolute -top-12 -right-12 size-56 sm:top-6 sm:right-[10%] sm:size-72">
          <motion.span
            animate={
              prefersReduced
                ? undefined
                : {
                    scale: [0.75, 1.3],
                    opacity: [0.42, 0],
                  }
            }
            transition={{
              duration: 5.5,
              repeat: Infinity,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="border-primary/35 absolute inset-0 rounded-full border"
          />
          <motion.span
            animate={
              prefersReduced
                ? undefined
                : {
                    scale: [0.75, 1.3],
                    opacity: [0.32, 0],
                  }
            }
            transition={{
              duration: 5.5,
              delay: 2.75,
              repeat: Infinity,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="border-primary/25 absolute inset-0 rounded-full border"
          />
          <span className="border-primary/15 absolute inset-8 rounded-full border border-dashed" />
        </div>

        {/* Subtle Geometric Orbit Ring (Lower Left) */}
        <div className="absolute -bottom-16 -left-16 size-48 sm:bottom-8 sm:left-[8%] sm:size-56">
          <div className="korak-spin-slow border-primary/20 absolute inset-0 rounded-full border border-dashed" />
          <div className="border-foreground/[0.06] absolute inset-7 rounded-full border" />
        </div>
      </div>

      {/* Interactive Touch/Click Ambient Ripple Layer */}
      <RippleSpans
        ripples={ripples}
        className="korak-button-ripple bg-primary/15 pointer-events-none absolute z-[1] rounded-full"
      />

      {children}
    </div>
  );
}
