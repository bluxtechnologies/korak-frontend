"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { motion, MotionConfig } from "motion/react";
import { FINTECH_EASE } from "@/lib/motion";

/**
 * AuthPageTransition.
 * Provides smooth, GPU-accelerated entrance transitions whenever the customer
 * switches between auth routes (/login, /register, /forgot-password, etc.).
 * Automatically respects user prefers-reduced-motion settings.
 */
export function AuthPageTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: FINTECH_EASE }}
        className="auth-form-stage"
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}
