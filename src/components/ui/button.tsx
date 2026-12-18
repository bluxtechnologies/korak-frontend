"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "relative overflow-hidden inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold cursor-pointer select-none transition-[color,background-color,border-color,box-shadow,transform] duration-200 ease-out motion-safe:enabled:active:scale-[0.98] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/30 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary-hover motion-safe:hover:-translate-y-px hover:shadow-sm shadow-xs",
        charcoal:
          "bg-charcoal text-white hover:bg-charcoal/90 motion-safe:hover:-translate-y-px hover:shadow-sm dark:bg-card dark:text-foreground dark:border dark:border-border dark:hover:bg-muted shadow-xs",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90 motion-safe:hover:-translate-y-px hover:shadow-sm focus-visible:ring-destructive/20 shadow-none",
        outline:
          "border border-border bg-card hover:bg-muted hover:border-border-strong text-foreground shadow-none",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-border/70 shadow-none",
        ghost: "hover:bg-muted text-foreground shadow-none",
        link: "text-primary-text underline-offset-4 hover:underline shadow-none focus-visible:ring-0",
      },
      size: {
        default: "h-11 px-5 py-2.5 text-sm rounded-md",
        sm: "h-9 px-3.5 text-xs rounded-md",
        lg: "h-12 px-6 text-sm rounded-md",
        icon: "h-11 w-11 p-0 rounded-md",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

interface RippleItem {
  id: number;
  x: number;
  y: number;
  size: number;
}

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  isLoading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      isLoading = false,
      disabled,
      onPointerDown,
      children,
      ...props
    },
    ref
  ) => {
    const [ripples, setRipples] = React.useState<RippleItem[]>([]);
    const nextRippleId = React.useRef(0);

    const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
      onPointerDown?.(e);
      if (disabled || isLoading) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const maxDim = Math.max(rect.width, rect.height);
      if (maxDim <= 0) return;

      const id = ++nextRippleId.current;
      const x = e.clientX ? e.clientX - rect.left : rect.width / 2;
      const y = e.clientY ? e.clientY - rect.top : rect.height / 2;

      setRipples((prev) => [...prev.slice(-2), { id, x, y, size: maxDim }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, 550);
    };

    if (asChild) {
      return (
        <Slot
          className={cn(buttonVariants({ variant, size, className }))}
          ref={ref}
          {...props}
        >
          {children}
        </Slot>
      );
    }

    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || isLoading}
        aria-busy={isLoading || undefined}
        onPointerDown={handlePointerDown}
        {...props}
      >
        {ripples.map((ripple) => (
          <span
            key={ripple.id}
            aria-hidden="true"
            className="korak-button-ripple pointer-events-none absolute rounded-full bg-current/25"
            style={{
              width: ripple.size,
              height: ripple.size,
              left: ripple.x - ripple.size / 2,
              top: ripple.y - ripple.size / 2,
            }}
          />
        ))}
        {isLoading && (
          <Loader2 className="animate-spin" data-testid="button-spinner" />
        )}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
