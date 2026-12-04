import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
  {
    variants: {
      variant: {
        default: "bg-[var(--muted)] text-[var(--foreground)]",
        ink: "bg-[var(--color-ink-700)] text-white",
        gold: "bg-[var(--color-gold-100)] text-[var(--color-gold-700)]",
        success: "bg-[var(--color-success-100)] text-[var(--color-success-500)]",
        warning: "bg-[var(--color-warning-100)] text-[var(--color-warning-500)]",
        danger: "bg-[var(--color-danger-100)] text-[var(--color-danger-500)]",
        info: "bg-[var(--color-info-100)] text-[var(--color-info-500)]",
        outline: "border border-[var(--border)] text-[var(--foreground)]",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
