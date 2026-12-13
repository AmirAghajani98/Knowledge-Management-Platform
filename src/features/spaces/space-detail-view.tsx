"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  FolderOpen,
  Search,
  LayoutGrid,
  List,
  Plus,
  Users,
  FileText,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { PageTransition } from "@/components/layout/page-transition";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/empty-state";
import { SpaceIconBadge } from "@/components/ui/space-icon";
import { DocumentCard } from "@/features/documents/document-card";
import { DocumentRow } from "@/features/documents/document-row";
import { useKnowledgeStore } from "@/store/knowledge-store";
import { cn, formatNumberFa } from "@/lib/utils";
import type { KDocument } from "@/types/knowledge";

export function SpaceDetailView({ spaceId }: { spaceId: string }) {
  const spaces = useKnowledgeStore((s) => s.spaces);
  const documents = useKnowledgeStore((s) => s.documents);
  const openCreateDocModal = useKnowledgeStore((s) => s.openCreateDocModal);

  const [query, setQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const space = spaces.find((s) => s.id === spaceId);

  const allSpaceDocs = useMemo(
    () => documents.filter((d) => d.spaceId === spaceId),
    [documents, spaceId]
  );

  const uniqueTags = useMemo(() => {
    const set = new Set<string>();
    allSpaceDocs.forEach((d) => d.tags.forEach((t) => set.add(t)));
    return Array.from(set);
  }, [allSpaceDocs]);

  const filteredDocs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allSpaceDocs.filter((d) => {
      const matchesTag = !selectedTag || d.tags.includes(selectedTag);
      const matchesQuery =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.excerpt.toLowerCase().includes(q) ||
        d.tags.some((t) => t.toLowerCase().includes(q));
      return matchesTag && matchesQuery;
    });
  }, [allSpaceDocs, query, selectedTag]);

  if (!space) {
    return (
      <>
        <Navbar
          breadcrumb={
            <Breadcrumb
              items={[
                { label: "پایگاه دانش", href: "/knowledge-base" },
                { label: "فضای ناموجود" },
              ]}
            />
          }
        />
        <PageTransition className="p-6">
          <EmptyState
            icon={<FolderOpen size={22} />}
            title="این فضای دانش یافت نشد"
            description="ممکن است فضای مورد نظر حذف شده یا نشانی آن نادرست باشد."
            action={
              <Button asChild size="sm">
                <Link href="/knowledge-base">بازگشت به پایگاه دانش</Link>
              </Button>
            }
          />
        </PageTransition>
      </>
    );
  }

  const activeDocs = filteredDocs.filter((d) => d.status !== "ARCHIVED");
  const published = filteredDocs.filter((d) => d.status === "PUBLISHED");
  const drafts = filteredDocs.filter(
    (d) => d.status === "DRAFT" || d.status === "IN_REVIEW"
  );
  const archived = filteredDocs.filter((d) => d.status === "ARCHIVED");

  return (
    <>
      <Navbar
        breadcrumb={
          <Breadcrumb
            items={[
              { label: "پایگاه دانش", href: "/knowledge-base" },
              { label: space.name },
            ]}
          />
        }
      />

      <PageTransition className="space-y-6 p-4 sm:p-6">
        {/* Space header */}
        <div className="flex flex-col gap-4 border-b border-[var(--border)] pb-6 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-4">
            <SpaceIconBadge
              icon={space.icon}
              color={space.color}
              size="lg"
              className="size-14"
            />
            <div>
              <h1 className="text-xl font-bold text-[var(--foreground)] sm:text-2xl">
                {space.name}
              </h1>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)]">
                {space.description}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--muted-foreground)]">
                <span className="inline-flex items-center gap-1 tabular-fa">
                  <FileText size={13} /> {formatNumberFa(space.documentCount)} سند
                </span>
                <span className="inline-flex items-center gap-1 tabular-fa">
                  <Users size={13} /> {formatNumberFa(space.memberCount)} عضو فعال
                </span>
                <span>راهبر فضا: {space.leadName}</span>
              </div>
            </div>
          </div>

          <Button
            className="gap-1.5 self-start whitespace-nowrap"
            onClick={() => openCreateDocModal(space.id)}
          >
            <Plus size={15} />
            سند جدید در این فضا
          </Button>
        </div>

        {/* Search, tag filter & view toggle */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search
              size={15}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`جست‌وجو در ${space.name}...`}
              className="pr-9"
            />
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <div className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--card)] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="نمای شبکه‌ای"
                className={cn(
                  "flex size-8 items-center justify-center rounded-[6px] transition-colors",
                  viewMode === "grid"
                    ? "bg-[var(--muted)] text-[var(--foreground)]"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                )}
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-label="نمای فهرستی"
                className={cn(
                  "flex size-8 items-center justify-center rounded-[6px] transition-colors",
                  viewMode === "list"
                    ? "bg-[var(--muted)] text-[var(--foreground)]"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                )}
              >
                <List size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* Interactive tag filter bar */}
        {uniqueTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedTag(null)}
              className={cn(
                "rounded-[var(--radius-sm)] px-2.5 py-1 text-xs font-medium transition-colors",
                selectedTag === null
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                  : "bg-[var(--muted)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
            >
              همه برچسب‌ها
            </button>
            {uniqueTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                className={cn(
                  "rounded-[var(--radius-sm)] px-2.5 py-1 text-xs font-medium transition-colors",
                  selectedTag === tag
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                    : "bg-[var(--muted)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                )}
              >
                #{tag}
              </button>
            ))}
          </div>
        )}

        <Tabs defaultValue="all">
          <TabsList className="flex-wrap">
            <TabsTrigger value="all">
              همه فعال ({formatNumberFa(activeDocs.length)})
            </TabsTrigger>
            <TabsTrigger value="published">
              منتشرشده ({formatNumberFa(published.length)})
            </TabsTrigger>
            <TabsTrigger value="drafts">
              پیش‌نویس / بازبینی ({formatNumberFa(drafts.length)})
            </TabsTrigger>
            <TabsTrigger value="archived">
              بایگانی ({formatNumberFa(archived.length)})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            <DocCollection
              docs={activeDocs}
              viewMode={viewMode}
              onCreate={() => openCreateDocModal(space.id)}
            />
          </TabsContent>
          <TabsContent value="published">
            <DocCollection
              docs={published}
              viewMode={viewMode}
              onCreate={() => openCreateDocModal(space.id)}
            />
          </TabsContent>
          <TabsContent value="drafts">
            <DocCollection
              docs={drafts}
              viewMode={viewMode}
              onCreate={() => openCreateDocModal(space.id)}
            />
          </TabsContent>
          <TabsContent value="archived">
            <DocCollection
              docs={archived}
              viewMode={viewMode}
              onCreate={() => openCreateDocModal(space.id)}
            />
          </TabsContent>
        </Tabs>
      </PageTransition>
    </>
  );
}

function DocCollection({
  docs,
  viewMode,
  onCreate,
}: {
  docs: KDocument[];
  viewMode: "grid" | "list";
  onCreate: () => void;
}) {
  if (docs.length === 0) {
    return (
      <EmptyState
        icon={<FolderOpen size={20} />}
        title="سندی در این بخش وجود ندارد"
        description="می‌توانید اولین سند را در این فضای دانش ایجاد کنید تا برای اعضای تیم در دسترس باشد."
        action={
          <Button size="sm" onClick={onCreate}>
            ایجاد سند جدید
          </Button>
        }
      />
    );
  }

  if (viewMode === "list") {
    return (
      <Card className="divide-y divide-[var(--border)]/60 p-2">
        {docs.map((doc) => (
          <DocumentRow key={doc.id} doc={doc} />
        ))}
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {docs.map((doc) => (
        <DocumentCard key={doc.id} doc={doc} />
      ))}
    </div>
  );
}
