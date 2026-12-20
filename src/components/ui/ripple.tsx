"use client";

import * as React from "react";

export interface RippleItem {
  id: number;
  x: number;
  y: number;
  size: number;
}

function prefersReducedMotionEnabled(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Shared origin-based click/tap ripple hook for interactive KORAK surfaces.
 * Automatically respects `prefers-reduced-motion` and cleans up ripple nodes.
 */
export function useRipple(durationMs = 450) {
  const [ripples, setRipples] = React.useState<RippleItem[]>([]);
  const nextIdRef = React.useRef(0);
  const timeoutIdsRef = React.useRef<number[]>([]);

  React.useEffect(() => {
    const ids = timeoutIdsRef.current;
    return () => {
      for (const id of ids) {
        window.clearTimeout(id);
      }
    };
  }, []);

  const triggerRipple = React.useCallback(
    (e: React.PointerEvent<HTMLElement>, disabled = false) => {
      if (disabled || prefersReducedMotionEnabled()) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const maxDim = Math.max(rect.width, rect.height);
      if (maxDim <= 0) return;

      const id = ++nextIdRef.current;
      const hasCoords = e.clientX !== 0 || e.clientY !== 0;
      const x = hasCoords ? e.clientX - rect.left : rect.width / 2;
      const y = hasCoords ? e.clientY - rect.top : rect.height / 2;

      setRipples((prev) => [...prev.slice(-2), { id, x, y, size: maxDim }]);
      const timerId = window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, durationMs);
      timeoutIdsRef.current.push(timerId);
    },
    [durationMs]
  );

  return { ripples, triggerRipple };
}

export function RippleSpans({
  ripples,
  className = "korak-button-ripple pointer-events-none absolute z-0 rounded-full bg-current/20",
}: {
  ripples: RippleItem[];
  className?: string;
}) {
  if (ripples.length === 0) return null;

  return (
    <>
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          aria-hidden="true"
          className={className}
          style={{
            width: ripple.size,
            height: ripple.size,
            left: ripple.x - ripple.size / 2,
            top: ripple.y - ripple.size / 2,
          }}
        />
      ))}
    </>
  );
}
