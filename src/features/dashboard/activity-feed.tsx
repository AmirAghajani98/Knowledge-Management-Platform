"use client";

import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { actionLabelsFa } from "@/data/mock-data";
import { formatRelativeFa, getInitialsFa } from "@/lib/utils";
import { useKnowledgeStore } from "@/store/knowledge-store";

export function ActivityFeed({ limit = 7 }: { limit?: number }) {
  const activities = useKnowledgeStore((s) => s.activities);
  const clientNowMs = useKnowledgeStore((s) => s.clientNowMs);

  return (
    <Card className="flex flex-col">
      <CardHeader className="border-b border-[var(--border)] pb-4">
        <CardTitle>فعالیت‌های اخیر تیم</CardTitle>
        <CardDescription>آخرین تغییرات ثبت‌شده در پایگاه دانش</CardDescription>
      </CardHeader>
      <ul className="divide-y divide-[var(--border)] px-5 py-2">
        {activities.slice(0, limit).map((a) => (
          <li key={a.id} className="flex items-start gap-3 py-3.5">
            <Avatar className="mt-0.5 size-8">
              <AvatarFallback>{getInitialsFa(a.actor.fullName)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="text-sm leading-relaxed text-[var(--foreground)]">
                <span className="font-semibold">{a.actor.fullName}</span>{" "}
                <span className="text-[var(--muted-foreground)]">
                  {actionLabelsFa[a.action] ?? "تغییری ثبت کرد"}
                </span>{" "}
                <Link
                  href={`/documents/${a.documentId}`}
                  className="font-medium text-[var(--primary)] hover:underline"
                >
                  «{a.documentTitle}»
                </Link>
              </p>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                {formatRelativeFa(a.createdAt, clientNowMs)}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
