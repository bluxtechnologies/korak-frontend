"use client";

import * as React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/shared/theme-provider";
import { NAV_ICON_STROKE_WIDTH } from "@/config/navigation";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

const THEME_OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

export interface ThemeModeSwitcherProps {
  /** Compact variant fits comfortably inside dropdown menus */
  size?: "compact" | "default";
  className?: string;
}

/**
 * 3-way Light / Dark / System theme segmented control.
 * Follows Doc 05 design tokens: 10px radius, thin neutral border, semantic colors,
 * Lucide icons at locked 1.75 stroke width, and keyboard-accessible radiogroup semantics.
 */
export function ThemeModeSwitcher({
  size = "default",
  className,
}: ThemeModeSwitcherProps) {
  const { theme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const activeTheme = mounted ? theme || "system" : "system";
  const isCompact = size === "compact";

  return (
    <div
      role="radiogroup"
      aria-label="Theme preference"
      className={cn(
        "border-border bg-muted/50 grid grid-cols-3 gap-1 rounded-[10px] border p-1",
        className
      )}
    >
      {THEME_OPTIONS.map(({ value, label, icon: Icon }) => {
        const isSelected = mounted && activeTheme === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={(e) => {
              e.stopPropagation();
              setTheme(value);
            }}
            className={cn(
              "focus-visible:ring-ring flex items-center justify-center gap-1.5 rounded-[7px] font-medium transition-colors focus-visible:ring-1 focus-visible:outline-none cursor-pointer",
              isCompact ? "h-7 px-2 text-[11px]" : "h-8 px-2.5 text-xs",
              isSelected
                ? "bg-background text-foreground border-border/80 border shadow-2xs"
                : "text-muted-foreground hover:text-foreground border border-transparent"
            )}
          >
            <Icon
              className={cn(
                "shrink-0",
                isCompact ? "size-3.5" : "size-3.5",
                isSelected ? "text-primary" : "text-muted-foreground"
              )}
              strokeWidth={NAV_ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
