import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { formatNumberFa, cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  delta,
  trend,
  icon: Icon,
}: {
  label: string;
  value: number;
  delta: string;
  trend: "up" | "down";
  icon: LucideIcon;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-(--muted-foreground)">{label}</p>
          <p className="mt-2 text-2xl font-bold tabular-fa">
            {formatNumberFa(value)}
          </p>
        </div>
        <div className="flex size-10 items-center justify-center rounded(--radius-md) bg(--color-ink-0)] text(--color-ink-00)]">
          <Icon size={18} />
        </div>
      </div>
      <p
        className={cn(
          "mt-3 text-xs font-medium",
          trend === "up" ? "text-success-500)" : "text-danger-500)",
        )}
      >
        {trend === "up" ? "▲" : "▼"} {delta} نسبت به ماه گذشته
      </p>
    </Card>
  );
}
