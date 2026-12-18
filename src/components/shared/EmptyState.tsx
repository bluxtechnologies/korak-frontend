import * as React from "react";
import { Inbox, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Optional Lucide icon displayed above the heading (defaults to Inbox) */
  icon?: LucideIcon;
  /** Optional custom vector illustration (e.g. unDraw-style #F5C400 SVG) */
  illustration?: React.ReactNode;
  /** Concise empty state heading */
  title: string;
  /** Helpful explanation of why the view is empty or what to do next */
  description?: string;
  /** Next-action button or link rendered below the explanation */
  action?: React.ReactNode;
  /** Renders a 1px neutral card border around the panel */
  bordered?: boolean;
}

export function EmptyState({
  icon: Icon = Inbox,
  illustration,
  title,
  description,
  action,
  bordered = true,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center px-6 py-12 text-center",
        bordered && "border-border bg-card rounded-2xl border shadow-sm",
        className
      )}
      {...props}
    >
      {illustration ? (
        <div aria-hidden="true" className="mb-4">
          {illustration}
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="border-border bg-butter/50 text-foreground dark:bg-muted mb-4 flex h-12 w-12 items-center justify-center rounded-lg border"
        >
          <Icon className="h-5 w-5" strokeWidth={2} />
        </div>
      )}

      <h3 className="text-foreground text-base font-semibold">{title}</h3>

      {description && (
        <p className="text-muted-foreground mt-1 max-w-sm text-sm">
          {description}
        </p>
      )}

      {action && <div className="mt-5 flex items-center gap-2">{action}</div>}
    </div>
  );
}
