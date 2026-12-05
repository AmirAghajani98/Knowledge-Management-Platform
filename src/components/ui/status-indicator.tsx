import {
  CheckCircle2,
  Clock,
  FileEdit,
  Archive,
} from "lucide-react";
import type { DocumentStatus } from "@/types/knowledge";
import { statusLabelsFa } from "@/data/mock-data";
import { cn } from "@/lib/utils";

const statusStyleMap: Record<
  DocumentStatus,
  { color: string; icon: React.ElementType }
> = {
  PUBLISHED: {
    color: "text-[var(--color-success-500)] dark:text-[#63c399]",
    icon: CheckCircle2,
  },
  IN_REVIEW: {
    color: "text-[var(--color-warning-500)] dark:text-[#e4b35a]",
    icon: Clock,
  },
  DRAFT: {
    color: "text-[var(--muted-foreground)]",
    icon: FileEdit,
  },
  ARCHIVED: {
    color: "text-[var(--color-info-500)] dark:text-[#7db0e8]",
    icon: Archive,
  },
};

export function DocumentStatusLabel({
  status,
  className,
}: {
  status: DocumentStatus;
  className?: string;
}) {
  const cfg = statusStyleMap[status];
  const Icon = cfg.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium",
        cfg.color,
        className
      )}
    >
      <Icon size={13} strokeWidth={2} />
      <span>{statusLabelsFa[status]}</span>
    </span>
  );
}
