"use client";

import * as React from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

interface RippleInstance {
  id: number;
  x: number;
  y: number;
  size: number;
}

/**
 * AnimatedMeshBackdrop
 * Continuous animated gradient mesh + ambient gold/charcoal radial glows
 * with a subtle architectural grid overlay. Respects prefers-reduced-motion.
 */
export function AnimatedMeshBackdrop({
  className,
  intensity = "normal",
}: {
  className?: string;
  intensity?: "subtle" | "normal" | "bold";
}) {
  const prefersReduced = useReducedMotion();

  const glowOpacity =
    intensity === "bold"
      ? "opacity-35 dark:opacity-25"
      : intensity === "subtle"
      ? "opacity-15 dark:opacity-12"
      : "opacity-25 dark:opacity-20";

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden select-none",
        className
      )}
    >
      {/* Subtle architectural grid */}
      <div
        className="absolute inset-0 opacity-[0.035] dark:opacity-[0.05]"
        style={{
          backgroundImage:
            "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage:
            "radial-gradient(ellipse 85% 75% at 50% 35%, #000 40%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 85% 75% at 50% 35%, #000 40%, transparent 100%)",
        }}
      />

      {/* Primary Golden Glow Orb */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : {
                x: [0, 36, -24, 0],
                y: [0, -28, 18, 0],
                scale: [1, 1.08, 0.96, 1],
              }
        }
        transition={{
          duration: 16,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className={cn(
          "absolute -top-28 right-[8%] h-[420px] w-[420px] rounded-full blur-[96px]",
          glowOpacity
        )}
        style={{
          background:
            "radial-gradient(circle, rgba(245, 196, 0, 0.55) 0%, rgba(255, 243, 176, 0.25) 45%, transparent 75%)",
        }}
      />

      {/* Secondary Warm Amber / Charcoal Depth Orb */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : {
                x: [0, -32, 24, 0],
                y: [0, 26, -20, 0],
                scale: [1, 0.94, 1.06, 1],
              }
        }
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className={cn(
          "absolute -bottom-24 left-[4%] h-[360px] w-[360px] rounded-full blur-[90px]",
          glowOpacity
        )}
        style={{
          background:
            "radial-gradient(circle, rgba(245, 196, 0, 0.32) 0%, rgba(26, 26, 26, 0.12) 55%, transparent 78%)",
        }}
      />
    </div>
  );
}

/**
 * useClickRipple
 * Captures click coordinates to spawn tactile radial ripples inside buttons/cards.
 */
export function useClickRipple() {
  const [ripples, setRipples] = React.useState<RippleInstance[]>([]);
  const prefersReduced = useReducedMotion();

  const triggerRipple = React.useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      if (prefersReduced) return;
      const target = event.currentTarget;
      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 1.9;
      const x = event.clientX ? event.clientX - rect.left : rect.width / 2;
      const y = event.clientY ? event.clientY - rect.top : rect.height / 2;
      const id = Date.now() + Math.random();

      setRipples((prev) => [...prev.slice(-3), { id, x, y, size }]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 650);
    },
    [prefersReduced]
  );

  const rippleElements = (
    <AnimatePresence>
      {ripples.map((r) => (
        <motion.span
          key={r.id}
          initial={{ scale: 0, opacity: 0.42 }}
          animate={{ scale: 1, opacity: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          aria-hidden="true"
          className="pointer-events-none absolute rounded-full bg-current"
          style={{
            width: r.size,
            height: r.size,
            left: r.x - r.size / 2,
            top: r.y - r.size / 2,
          }}
        />
      ))}
    </AnimatePresence>
  );

  return { triggerRipple, rippleElements };
}

/**
 * TiltCard3D
 * Interactive glass/surface card with pointer-tracked 3D tilt,
 * cursor spotlight glow, and click ripple.
 */
export function TiltCard3D({
  children,
  className,
  enableTilt = true,
  enableRipple = true,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  enableTilt?: boolean;
  enableRipple?: boolean;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
}) {
  const prefersReduced = useReducedMotion();
  const cardRef = React.useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = React.useState({ rotateX: 0, rotateY: 0 });
  const [spot, setSpot] = React.useState({ x: 50, y: 50, active: false });
  const { triggerRipple, rippleElements } = useClickRipple();

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    setSpot({ x: px * 100, y: py * 100, active: true });
    if (enableTilt) {
      setTilt({
        rotateX: (0.5 - py) * 7,
        rotateY: (px - 0.5) * 7,
      });
    }
  };

  const handleMouseLeave = () => {
    setSpot((prev) => ({ ...prev, active: false }));
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={(e) => {
        if (enableRipple) triggerRipple(e);
        onClick?.(e);
      }}
      animate={
        prefersReduced
          ? undefined
          : {
              rotateX: tilt.rotateX,
              rotateY: tilt.rotateY,
            }
      }
      transition={{ type: "spring", stiffness: 280, damping: 24 }}
      style={{ transformStyle: "preserve-3d", perspective: 900 }}
      className={cn("relative overflow-hidden", className)}
    >
      {/* Cursor-following spotlight glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.active && !prefersReduced ? 1 : 0,
          background: `radial-gradient(320px circle at ${spot.x}% ${spot.y}%, rgba(245, 196, 0, 0.14), transparent 70%)`,
        }}
      />
      {enableRipple && rippleElements}
      {children}
    </motion.div>
  );
}

/**
 * ScrollReveal
 * Smooth entrance animation triggered when scrolled into view.
 */
export function ScrollReveal({
  children,
  className,
  delay = 0,
  y = 18,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced || typeof IntersectionObserver === "undefined") {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.48,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * PulseRippleBadge
 * Sleek pill badge with concentric live ripple indicator.
 */
export function PulseRippleBadge({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2.5 rounded-full border border-border/80 bg-card/85 px-3.5 py-1.5 text-xs font-medium text-foreground shadow-xs backdrop-blur-md",
        className
      )}
    >
      <span className="relative flex size-2.5 items-center justify-center">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
        <span className="relative inline-flex size-2 rounded-full bg-primary" />
      </span>
      <span>{children}</span>
    </div>
  );
}
