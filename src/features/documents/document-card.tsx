import Link from "next/link";
import { Star, Eye, FileText } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { KDocument } from "@/types/knowledge";
import { statusLabelsFa } from "@/data/mock-data";
import { cn, formatNumberFa, formatRelativeFa } from "@/lib/utils";

const statusVariant: Record<
  string,
  "success" | "warning" | "default" | "info"
> = {
  PUBLISHED: "success",
  IN_REVIEW: "warning",
  DRAFT: "default",
  ARCHIVED: "info",
};

export function DocumentCard({ doc }: { doc: KDocument }) {
  return (
    <Link href={`/documents/${doc.id}`}>
      <Card className="group flex h-full flex-col p-5 transition-shadow hover:shadow-(--shadow-soft-lg)">
        <div className="flex items-start justify-between gap-2">
          <div className="flex size-9 items-center justify-center rounded-sm bg-ink-50 text-ink-700">
            <FileText size={16} />
          </div>
          <Star
            size={16}
            className={cn(
              "shrink-0",
              doc.isFavorite
                ? "fill-gold-400 text-gold-400"
                : "text-(--muted-foreground)",
            )}
          />
        </div>

        <h3 className="mt-3 line-clamp-2 font-semibold leading-snug group-hover:text-ink-700">
          {doc.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-(--muted-foreground)">
          {doc.excerpt}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {doc.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-(--border) pt-3 text-xs text-(--muted-foreground)">
          <div className="flex items-center gap-1.5">
            <Badge variant={statusVariant[doc.status]}>
              {statusLabelsFa[doc.status]}
            </Badge>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 tabular-fa">
              <Eye size={13} /> {formatNumberFa(doc.viewCount)}
            </span>
            <span>{formatRelativeFa(doc.updatedAt)}</span>
          </div>
        </div>
      </Card>
    </Link>
  );
}
