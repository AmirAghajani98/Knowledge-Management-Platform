"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Star, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageTransition } from "@/components/layout/page-transition";
import { DocumentCard } from "@/features/documents/document-card";
import { useKnowledgeStore } from "@/store/knowledge-store";
import { formatNumberFa } from "@/lib/utils";

export function FavoritesView() {
  const documents = useKnowledgeStore((s) => s.documents);
  const spaces = useKnowledgeStore((s) => s.spaces);
  const [query, setQuery] = useState("");
  const [spaceFilter, setSpaceFilter] = useState("ALL");

  const favoriteDocs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return documents.filter((d) => {
      if (!d.isFavorite) return false;
      if (spaceFilter !== "ALL" && d.spaceId !== spaceFilter) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.excerpt.toLowerCase().includes(q) ||
        d.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [documents, query, spaceFilter]);

  return (
    <PageTransition className="space-y-6 p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--foreground)] sm:text-2xl">
            علاقه‌مندی‌ها
          </h1>
          <p className="mt-1 text-sm tabular-fa text-[var(--muted-foreground)]">
            {formatNumberFa(favoriteDocs.length)} سند نشان‌شده برای دسترسی سریع شما
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-60">
            <Search
              size={15}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جست‌وجو در علاقه‌مندی‌ها..."
              className="pr-9"
            />
          </div>
          <select
            value={spaceFilter}
            onChange={(e) => setSpaceFilter(e.target.value)}
            aria-label="فیلتر فضای دانش"
            className="h-10 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] px-3 text-sm text-[var(--foreground)] focus-visible:border-[var(--ring)] focus-visible:outline-none"
          >
            <option value="ALL">همه فضاهای دانش</option>
            {spaces.map((sp) => (
              <option key={sp.id} value={sp.id}>
                {sp.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {favoriteDocs.length === 0 ? (
        <EmptyState
          icon={<Star size={20} />}
          title="هنوز سندی در فهرست علاقه‌مندی‌ها نیست"
          description="با کلیک روی آیکون ستاره در کنار هر سند، آن را برای دسترسی سریع‌تر اینجا ذخیره کنید."
          action={
            <Button asChild size="sm">
              <Link href="/knowledge-base">مرور پایگاه دانش</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {favoriteDocs.map((doc) => (
            <DocumentCard key={doc.id} doc={doc} />
          ))}
        </div>
      )}
    </PageTransition>
  );
}
