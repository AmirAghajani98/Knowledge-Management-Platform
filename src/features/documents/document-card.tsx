"use client";

import Link from "next/link";
import { Star, Eye, FileText } from "lucide-react";
import { Card } from "@/components/ui/card";
import { DocumentStatusLabel } from "@/components/ui/status-indicator";
import type { KDocument } from "@/types/knowledge";
import { cn, formatNumberFa, formatRelativeFa } from "@/lib/utils";
import { useKnowledgeStore } from "@/store/knowledge-store";

export function DocumentCard({ doc }: { doc: KDocument }) {
  const toggleFavorite = useKnowledgeStore((s) => s.toggleFavorite);
  const pushToast = useKnowledgeStore((s) => s.pushToast);
  const clientNowMs = useKnowledgeStore((s) => s.clientNowMs);

  return (
    <Card className="group flex h-full flex-col p-5 transition-colors hover:border-[var(--ring)]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2 text-xs text-[var(--muted-foreground)]">
          <FileText size={14} className="shrink-0 text-[var(--primary)]" />
          <span className="truncate">{doc.spaceName}</span>
          <span aria-hidden="true">·</span>
          <span className="whitespace-nowrap tabular-fa">
            {formatNumberFa(doc.readTimeMin)} دقیقه مطالعه
          </span>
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
          className="flex size-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] transition-colors hover:bg-[var(--muted)]"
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

      <Link
        href={`/documents/${doc.id}`}
        className="mt-2.5 flex flex-1 flex-col focus-visible:outline-none"
      >
        <h3 className="line-clamp-2 text-base font-semibold leading-snug text-[var(--foreground)] transition-colors group-hover:text-[var(--primary)]">
          {doc.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-[var(--muted-foreground)]">
          {doc.excerpt}
        </p>
      </Link>

      {doc.tags.length > 0 && (
        <div className="mt-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--muted-foreground)]">
          {doc.tags.slice(0, 3).map((tag) => (
            <span key={tag}>#{tag}</span>
          ))}
        </div>
      )}

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-3 text-xs text-[var(--muted-foreground)]">
        <DocumentStatusLabel status={doc.status} />
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 tabular-fa">
            <Eye size={13} /> {formatNumberFa(doc.viewCount)}
          </span>
          <span className="whitespace-nowrap">
            {formatRelativeFa(doc.updatedAt, clientNowMs)}
          </span>
        </div>
      </div>
    </Card>
  );
}
