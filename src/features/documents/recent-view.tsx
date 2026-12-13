"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Clock, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageTransition } from "@/components/layout/page-transition";
import { DocumentRow } from "@/features/documents/document-row";
import { useKnowledgeStore } from "@/store/knowledge-store";
import { formatNumberFa, formatRelativeFa } from "@/lib/utils";

export function RecentView() {
  const documents = useKnowledgeStore((s) => s.documents);
  const clearRecentHistory = useKnowledgeStore((s) => s.clearRecentHistory);
  const pushToast = useKnowledgeStore((s) => s.pushToast);
  const clientNowMs = useKnowledgeStore((s) => s.clientNowMs);
  const [clearing, setClearing] = useState(false);

  const recentDocs = useMemo(
    () =>
      documents
        .filter((d) => Boolean(d.lastViewedAt))
        .sort(
          (a, b) =>
            new Date(b.lastViewedAt!).getTime() -
            new Date(a.lastViewedAt!).getTime()
        ),
    [documents]
  );

  return (
    <PageTransition className="space-y-6 p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--foreground)] sm:text-2xl">
            اخیر مشاهده‌شده
          </h1>
          <p className="mt-1 text-sm tabular-fa text-[var(--muted-foreground)]">
            {formatNumberFa(recentDocs.length)} سند اخیراً توسط شما مطالعه شده است
          </p>
        </div>

        {recentDocs.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            disabled={clearing}
            className="gap-1.5 self-start sm:self-auto"
            onClick={async () => {
              setClearing(true);
              const ok = await clearRecentHistory();
              setClearing(false);
              if (ok) {
                pushToast({ title: "تاریخچه بازدیدها پاک شد" });
              }
            }}
          >
            <Trash2 size={14} />
            {clearing ? "در حال پاک‌سازی..." : "پاک کردن تاریخچه"}
          </Button>
        )}
      </div>

      {recentDocs.length === 0 ? (
        <EmptyState
          icon={<Clock size={20} />}
          title="تاریخچه بازدید شما خالی است"
          description="هر سندی که در پایگاه دانش باز کنید، به‌صورت خودکار اینجا نمایش داده می‌شود."
          action={
            <Button asChild size="sm">
              <Link href="/dashboard">بازگشت به داشبورد</Link>
            </Button>
          }
        />
      ) : (
        <Card className="divide-y divide-[var(--border)]/60 p-2">
          {recentDocs.map((doc) => (
            <DocumentRow
              key={doc.id}
              doc={doc}
              extraMeta={`مشاهده‌شده ${formatRelativeFa(doc.lastViewedAt!, clientNowMs)}`}
            />
          ))}
        </Card>
      )}
    </PageTransition>
  );
}
