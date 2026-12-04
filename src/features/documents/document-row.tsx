import Link from "next/link";
import { FileText, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { KDocument } from "@/types/knowledge";
import { statusLabelsFa } from "@/data/mock-data";
import { cn, formatRelativeFa } from "@/lib/utils";

const statusVariant: Record<
  string,
  "success" | "warning" | "default" | "info"
> = {
  PUBLISHED: "success",
  IN_REVIEW: "warning",
  DRAFT: "default",
  ARCHIVED: "info",
};

export function DocumentRow({ doc }: { doc: KDocument }) {
  return (
    <Link
      href={`/documents/${doc.id}`}
      className="flex items-center gap-4 rounded-md px-3 py-3 transition-colors hover:bg-(--muted)"
    >
      <div className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-ink-50 text-ink-700">
        <FileText size={16} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{doc.title}</p>
        <p className="mt-0.5 truncate text-xs text-(--muted-foreground)">
          {doc.spaceName} · به‌روزرسانی {formatRelativeFa(doc.updatedAt)}
        </p>
      </div>

      <Badge
        variant={statusVariant[doc.status]}
        className="hidden sm:inline-flex"
      >
        {statusLabelsFa[doc.status]}
      </Badge>

      <div className="hidden items-center gap-2 md:flex">
        <Avatar className="size-6">
          <AvatarFallback className="text-[10px]">
            {doc.author.fullName.slice(0, 1)}
          </AvatarFallback>
        </Avatar>
      </div>

      <Star
        size={15}
        className={cn(
          "shrink-0",
          doc.isFavorite
            ? "fill-gold-400 text-gold-400"
            : "text-(--muted-foreground)",
        )}
      />
    </Link>
  );
}
