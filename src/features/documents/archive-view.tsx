"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Archive, RotateCcw, Trash2, Search, FileText } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { PageTransition } from "@/components/layout/page-transition";
import { useKnowledgeStore } from "@/store/knowledge-store";
import { formatAbsoluteFa, formatNumberFa } from "@/lib/utils";

export function ArchiveView() {
  const documents = useKnowledgeStore((s) => s.documents);
  const setDocumentStatus = useKnowledgeStore((s) => s.setDocumentStatus);
  const deleteDocument = useKnowledgeStore((s) => s.deleteDocument);
  const pushToast = useKnowledgeStore((s) => s.pushToast);

  const [query, setQuery] = useState("");

  const archivedDocs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return documents.filter((d) => {
      if (d.status !== "ARCHIVED") return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.spaceName.toLowerCase().includes(q) ||
        d.excerpt.toLowerCase().includes(q)
      );
    });
  }, [documents, query]);

  return (
    <PageTransition className="space-y-6 p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--foreground)] sm:text-2xl">
            بایگانی اسناد
          </h1>
          <p className="mt-1 text-sm tabular-fa text-[var(--muted-foreground)]">
            {formatNumberFa(archivedDocs.length)} سند بایگانی‌شده — قابل بازیابی در هر زمان
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            size={15}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جست‌وجو در بایگانی..."
            className="pr-9"
          />
        </div>
      </div>

      {archivedDocs.length === 0 ? (
        <EmptyState
          icon={<Archive size={20} />}
          title="بایگانی اسناد خالی است"
          description="اسناد منسوخ یا تکمیل‌شده که به بایگانی منتقل شوند، اینجا نگهداری می‌شوند."
        />
      ) : (
        <Card className="divide-y divide-[var(--border)]">
          {archivedDocs.map((doc) => (
            <div
              key={doc.id}
              className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3">
                <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--muted)] text-[var(--muted-foreground)]">
                  <FileText size={16} />
                </div>
                <div className="min-w-0">
                  <Link
                    href={`/documents/${doc.id}`}
                    className="block truncate text-sm font-semibold text-[var(--foreground)] hover:text-[var(--primary)] hover:underline"
                  >
                    {doc.title}
                  </Link>
                  <p className="mt-0.5 line-clamp-1 text-xs text-[var(--muted-foreground)]">
                    {doc.excerpt}
                  </p>
                  <p className="mt-1.5 text-xs text-[var(--muted-foreground)]">
                    {doc.spaceName} · نویسنده: {doc.author.fullName} · تاریخ
                    بایگانی: {formatAbsoluteFa(doc.updatedAt)}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  onClick={async () => {
                    const ok = await setDocumentStatus(doc.id, "PUBLISHED");
                    if (ok) {
                      pushToast({
                        title: "سند بازیابی و منتشر شد",
                        description: `«${doc.title}» مجدداً در فضای ${doc.spaceName} فعال است.`,
                        variant: "success",
                      });
                    }
                  }}
                >
                  <RotateCcw size={14} />
                  بازیابی
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1.5 text-[var(--color-danger-500)] hover:text-[var(--color-danger-500)]"
                  onClick={async () => {
                    const ok = await deleteDocument(doc.id);
                    if (ok) {
                      pushToast({
                        title: "سند برای همیشه حذف شد",
                        variant: "danger",
                      });
                    }
                  }}
                >
                  <Trash2 size={14} />
                  حذف دائم
                </Button>
              </div>
            </div>
          ))}
        </Card>
      )}
    </PageTransition>
  );
}
