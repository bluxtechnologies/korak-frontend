"use client";

import * as React from "react";
import { Check, ChevronDown, Search, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { NAV_ICON_STROKE_WIDTH } from "@/config/navigation";
import { cn } from "@/lib/utils";

export interface SearchableSelectOption {
  value: string;
  label: string;
  sublabel?: string;
  rightText?: string;
  icon?: React.ReactNode;
  popular?: boolean;
  disabled?: boolean;
  keywords?: string;
}

export interface SearchableSelectProps {
  id?: string;
  label?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  options: SearchableSelectOption[];
  value: string | null;
  onValueChange: (value: string) => void;
  onSearchChange?: (query: string) => void;
  disabled?: boolean;
  isLoading?: boolean;
  leadingIcon?: React.ReactNode;
  className?: string;
}

/**
 * App-like Select Input with built-in Search inside the dropdown.
 * Supports Popular grouping, secondary metadata (stock & live NGN price),
 * Escape / outside-click dismissal, and full keyboard accessibility.
 */
export function SearchableSelect({
  id,
  placeholder = "Select an option...",
  searchPlaceholder = "Search...",
  emptyMessage = "No matching results found.",
  options,
  value,
  onValueChange,
  onSearchChange,
  disabled = false,
  isLoading = false,
  leadingIcon,
  className,
}: SearchableSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const containerRef = React.useRef<HTMLDivElement>(null);
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  const safeOptions = React.useMemo(
    () => (Array.isArray(options) ? options : []),
    [options]
  );

  const selectedOption = React.useMemo(
    () => safeOptions.find((opt) => opt.value === value) ?? null,
    [safeOptions, value]
  );

  const filteredOptions = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return safeOptions;
    return safeOptions.filter((opt) => {
      const hay = `${opt.label} ${opt.value} ${opt.keywords ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [safeOptions, query]);

  const popularOptions = React.useMemo(
    () => filteredOptions.filter((opt) => opt.popular),
    [filteredOptions]
  );
  const otherOptions = React.useMemo(
    () => filteredOptions.filter((opt) => !opt.popular),
    [filteredOptions]
  );

  // Focus search input when opened
  React.useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 20);
      return () => clearTimeout(timer);
    } else {
      setQuery("");
      onSearchChange?.("");
    }
  }, [open, onSearchChange]);

  // Close on outside click or Escape
  React.useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleSelect = (opt: SearchableSelectOption) => {
    if (opt.disabled) return;
    onValueChange(opt.value);
    setOpen(false);
  };

  const renderOption = (opt: SearchableSelectOption) => {
    const isSelected = opt.value === value;
    return (
      <button
        key={opt.value}
        type="button"
        role="option"
        aria-selected={isSelected}
        disabled={opt.disabled}
        onClick={() => handleSelect(opt)}
        className={cn(
          "flex w-full items-center justify-between gap-2.5 rounded-[8px] px-3 py-2.5 text-left transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-45",
          isSelected
            ? "bg-primary/10 text-primary-text"
            : "hover:bg-muted/70 text-foreground"
        )}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {opt.icon ? (
            <span className="shrink-0">{opt.icon}</span>
          ) : (
            <Check
              className={cn(
                "size-3.5 shrink-0 transition-opacity",
                isSelected ? "text-primary-text opacity-100" : "opacity-0"
              )}
              strokeWidth={NAV_ICON_STROKE_WIDTH + 0.25}
              aria-hidden="true"
            />
          )}
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold sm:text-sm">
              {opt.label}
            </p>
            {opt.sublabel && (
              <p className="text-muted-foreground truncate text-[11px]">
                {opt.sublabel}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {opt.rightText && (
            <span
              className={cn(
                "text-xs font-bold tabular-nums",
                isSelected ? "text-primary-text" : "text-foreground"
              )}
            >
              {opt.rightText}
            </span>
          )}
          {opt.icon && isSelected && (
            <Check
              className="text-primary-text size-3.5 shrink-0"
              strokeWidth={NAV_ICON_STROKE_WIDTH + 0.25}
              aria-hidden="true"
            />
          )}
        </div>
      </button>
    );
  };

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      {/* Standard Select Trigger */}
      <button
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "border-input bg-card text-foreground focus-visible:border-primary focus-visible:ring-primary/20 flex h-11 w-full items-center justify-between gap-2 rounded-[10px] border px-3.5 text-left text-sm transition-[border-color,box-shadow] duration-150 focus-visible:ring-4 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer",
          open && "border-primary ring-primary/20 ring-4"
        )}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {selectedOption?.icon ? (
            <span className="shrink-0">{selectedOption.icon}</span>
          ) : (
            leadingIcon && (
              <span className="text-muted-foreground shrink-0">
                {leadingIcon}
              </span>
            )
          )}
          {selectedOption ? (
            <span className="truncate font-medium">{selectedOption.label}</span>
          ) : (
            <span className="text-muted-foreground truncate">
              {isLoading ? "Loading..." : placeholder}
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {selectedOption?.rightText && (
            <span className="text-primary-text text-xs font-bold">
              {selectedOption.rightText}
            </span>
          )}
          <ChevronDown
            className={cn(
              "text-muted-foreground size-4 transition-transform duration-150",
              open && "rotate-180"
            )}
            strokeWidth={NAV_ICON_STROKE_WIDTH}
            aria-hidden="true"
          />
        </div>
      </button>

      {/* Dropdown Panel with Search Inside */}
      {open && (
        <div className="border-border bg-popover text-popover-foreground absolute right-0 left-0 z-50 mt-1.5 overflow-hidden rounded-[10px] border shadow-lg">
          {/* Search Input Inside */}
          <div className="border-border bg-card border-b p-2">
            <div className="relative">
              <Search
                className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2"
                aria-hidden="true"
              />
              <Input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(e) => {
                  const next = e.target.value;
                  setQuery(next);
                  onSearchChange?.(next);
                }}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="h-9 rounded-[8px] pl-8 text-xs"
              />
            </div>
          </div>

          {/* Ranked Options List */}
          <div
            role="listbox"
            className="max-h-64 overflow-y-auto p-1.5 space-y-1"
          >
            {filteredOptions.length === 0 ? (
              <p className="text-muted-foreground py-6 text-center text-xs">
                {emptyMessage}
              </p>
            ) : (
              <>
                {popularOptions.length > 0 && (
                  <div className="space-y-0.5">
                    <div className="text-muted-foreground flex items-center gap-1 px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
                      <Sparkles className="text-primary-text size-3" aria-hidden="true" />
                      <span>Popular</span>
                    </div>
                    {popularOptions.map(renderOption)}
                  </div>
                )}

                {otherOptions.length > 0 && (
                  <div className="space-y-0.5">
                    {popularOptions.length > 0 && (
                      <div className="text-muted-foreground border-border mt-1 border-t px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider">
                        All Options
                      </div>
                    )}
                    {otherOptions.map(renderOption)}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
