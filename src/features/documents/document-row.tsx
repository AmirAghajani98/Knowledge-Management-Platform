"use client";

import Link from "next/link";
import { FileText, Star, Eye } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DocumentStatusLabel } from "@/components/ui/status-indicator";
import type { KDocument } from "@/types/knowledge";
import { cn, formatNumberFa, formatRelativeFa, getInitialsFa } from "@/lib/utils";
import { useKnowledgeStore } from "@/store/knowledge-store";

export function DocumentRow({
  doc,
  extraMeta,
}: {
  doc: KDocument;
  extraMeta?: string;
}) {
  const toggleFavorite = useKnowledgeStore((s) => s.toggleFavorite);
  const pushToast = useKnowledgeStore((s) => s.pushToast);
  const clientNowMs = useKnowledgeStore((s) => s.clientNowMs);

  return (
    <div className="group flex items-center gap-3 rounded-[var(--radius-md)] px-3 py-3 transition-colors hover:bg-[var(--muted)]">
      <Link
        href={`/documents/${doc.id}`}
        className="flex min-w-0 flex-1 items-center gap-3.5"
      >
        <div className="flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-ink-50)] text-[var(--color-ink-700)] dark:bg-[#1a283d] dark:text-[#93b4db]">
          <FileText size={16} strokeWidth={1.85} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-[var(--foreground)] transition-colors group-hover:text-[var(--primary)]">
            {doc.title}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--muted-foreground)]">
            <span>{doc.spaceName}</span>
            <span aria-hidden="true">·</span>
            <span>
              {extraMeta ??
                `به‌روزرسانی ${formatRelativeFa(doc.updatedAt, clientNowMs)}`}
            </span>
          </p>
        </div>
      </Link>

      <div className="hidden items-center gap-4 sm:flex">
        <DocumentStatusLabel status={doc.status} />
        <span className="hidden items-center gap-1 text-xs tabular-fa text-[var(--muted-foreground)] md:flex">
          <Eye size={13} />
          {formatNumberFa(doc.viewCount)}
        </span>
      </div>

      <div className="hidden items-center gap-2 lg:flex">
        <Avatar className="size-7">
          <AvatarFallback className="text-[10px]">
            {getInitialsFa(doc.author.fullName)}
          </AvatarFallback>
        </Avatar>
      </div>

      <button
        type="button"
        onClick={async () => {
          const wasFav = doc.isFavorite;
          const ok = await toggleFavorite(doc.id);
          if (ok) {
            pushToast({
              title: wasFav
                ? "از علاقه‌مندی‌ها حذف شد"
                : "به علاقه‌مندی‌ها اضافه شد",
            });
          }
        }}
        aria-label={
          doc.isFavorite ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"
        }
        className="flex size-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] transition-colors hover:bg-[var(--card)]"
      >
        <Star
          size={15}
          className={cn(
            doc.isFavorite
              ? "fill-[var(--color-gold-400)] text-[var(--color-gold-400)]"
              : "text-[var(--muted-foreground)]"
          )}
        />
      </button>
    </div>
  );
}
