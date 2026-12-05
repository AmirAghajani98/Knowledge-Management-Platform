import * as React from "react";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center gap-3 overflow-hidden rounded-[var(--radius-lg)] border border-dashed border-[var(--border)] bg-[var(--card)] px-6 py-14 text-center",
        className
      )}
    >
      <div className="kasra-dot-grid pointer-events-none absolute inset-0" />
      <div className="relative z-10 flex flex-col items-center gap-3">
        {icon && (
          <div className="flex size-12 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--muted)] text-[var(--muted-foreground)]">
            {icon}
          </div>
        )}
        <div className="max-w-md space-y-1">
          <p className="text-base font-semibold text-[var(--foreground)]">
            {title}
          </p>
          {description && (
            <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
              {description}
            </p>
          )}
        </div>
        {action && <div className="mt-1">{action}</div>}
      </div>
    </div>
  );
}
