import type { LucideIcon } from "lucide-react";
import { ArrowUpLeft, ArrowDownLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import { formatNumberFa, cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  suffix,
  delta,
  trend,
  icon: Icon,
}: {
  label: string;
  value: number;
  suffix?: string;
  delta: string;
  trend: "up" | "down";
  icon: LucideIcon;
}) {
  const TrendIcon = trend === "up" ? ArrowUpLeft : ArrowDownLeft;

  return (
    <Card className="p-5 transition-colors hover:border-[var(--ring)]/60">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[var(--muted-foreground)]">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight tabular-fa text-[var(--foreground)]">
            {formatNumberFa(value)}
            {suffix ? <span className="mr-0.5 text-lg font-semibold">{suffix}</span> : null}
          </p>
        </div>
        <div className="flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-ink-50)] text-[var(--color-ink-700)] dark:bg-[#1a283d] dark:text-[#93b4db]">
          <Icon size={18} strokeWidth={1.85} />
        </div>
      </div>

      <div className="mt-3 flex items-center gap-1.5 text-xs">
        <span
          className={cn(
            "inline-flex items-center gap-0.5 font-semibold tabular-fa",
            trend === "up"
              ? "text-[var(--color-success-500)] dark:text-[#63c399]"
              : "text-[var(--color-danger-500)] dark:text-[#e3867f]"
          )}
        >
          <TrendIcon size={13} />
          {delta}
        </span>
        <span className="text-[var(--muted-foreground)]">نسبت به ماه گذشته</span>
      </div>
    </Card>
  );
}
