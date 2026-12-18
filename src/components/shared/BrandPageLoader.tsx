"use client";

import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export interface BrandPageLoaderProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Size variant of the brand logo loader */
  size?: "sm" | "md" | "lg" | "fullscreen";
  /** Optional loading message prop (retained for API compatibility) */
  message?: string;
  /** Optional wordmark prop (retained for API compatibility) */
  showWordmark?: boolean;
}

/**
 * Brand Page Loader featuring the full KORAK logo (icon + KORAK wordmark)
 * with a calm fade-in and fade-out pulse animation and automatic light/dark switching.
 */
export function BrandPageLoader({
  size = "md",
  message: _message,
  showWordmark: _showWordmark = false,
  className,
  ...props
}: BrandPageLoaderProps) {
  const isFullscreen = size === "fullscreen";

  const sizeClasses = {
    sm: "h-8 w-auto",
    md: "h-11 w-auto",
    lg: "h-14 w-auto",
    fullscreen: "h-11 w-auto",
  };

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Korak Digitals"
      className={cn(
        "flex flex-col items-center justify-center select-none",
        isFullscreen
          ? "fixed inset-0 z-50 bg-background/95 backdrop-blur-sm"
          : "py-10",
        className
      )}
      {...props}
    >
      <div className={cn("loader-fade relative flex items-center justify-center", sizeClasses[size])}>
        {/* Light Mode Full Logo (korak-1) */}
        <Image
          src="/logos/korak-1.png"
          alt="Korak Digitals"
          width={216}
          height={72}
          priority
          className="h-full w-auto object-contain dark:hidden"
        />
        {/* Dark Mode Full Logo (korak-5) */}
        <Image
          src="/logos/korak-5.png"
          alt="Korak Digitals"
          width={216}
          height={72}
          priority
          className="hidden h-full w-auto object-contain dark:block"
        />
      </div>

      <style>{`
        @keyframes korakLoaderFade {
          0%, 100% {
            opacity: 0.3;
          }
          50% {
            opacity: 1;
          }
        }

        .loader-fade {
          animation: korakLoaderFade 1.8s ease-in-out infinite;
          will-change: opacity;
        }

        @media (prefers-reduced-motion: reduce) {
          .loader-fade {
            animation: none !important;
            opacity: 1 !important;
          }
        }
      `}</style>
    </div>
  );
}
