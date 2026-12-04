import { notFound } from "next/navigation";
import { FolderOpen } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/empty-state";
import { DocumentCard } from "@/features/documents/document-card";
import { spaces, documents } from "@/data/mock-data";
import { formatNumberFa } from "@/lib/utils";

export function generateStaticParams() {
  return spaces.map((s) => ({ spaceId: s.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ spaceId: string }>;
}) {
  const { spaceId } = await params;
  const space = spaces.find((s) => s.id === spaceId);
  return { title: space?.name ?? "فضای دانش" };
}

export default async function SpaceDetailPage({
  params,
}: {
  params: Promise<{ spaceId: string }>;
}) {
  const { spaceId } = await params;
  const space = spaces.find((s) => s.id === spaceId);
  if (!space) notFound();

  const spaceDocs = documents.filter((d) => d.spaceId === space.id);
  const published = spaceDocs.filter((d) => d.status === "PUBLISHED");
  const drafts = spaceDocs.filter(
    (d) => d.status === "DRAFT" || d.status === "IN_REVIEW",
  );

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
      <main className="flex-1 p-6">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <span className="flex size-14 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--color-ink-50)] text-2xl">
              {space.icon}
            </span>
            <div>
              <h1 className="text-xl font-bold">{space.name}</h1>
              <p className="mt-1 max-w-xl text-sm text-[var(--muted-foreground)]">
                {space.description}
              </p>
              <p className="mt-2 text-xs tabular-fa text-[var(--muted-foreground)]">
                {formatNumberFa(space.documentCount)} سند ·{" "}
                {formatNumberFa(space.memberCount)} عضو فعال
              </p>
            </div>
          </div>
          <Button>سند جدید در این فضا</Button>
        </div>

        <Tabs defaultValue="all">
          <TabsList>
            <TabsTrigger value="all">
              همه اسناد ({formatNumberFa(spaceDocs.length)})
            </TabsTrigger>
            <TabsTrigger value="published">
              منتشرشده ({formatNumberFa(published.length)})
            </TabsTrigger>
            <TabsTrigger value="drafts">
              پیش‌نویس / بازبینی ({formatNumberFa(drafts.length)})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            <DocGrid docs={spaceDocs} />
          </TabsContent>
          <TabsContent value="published">
            <DocGrid docs={published} />
          </TabsContent>
          <TabsContent value="drafts">
            <DocGrid docs={drafts} />
          </TabsContent>
        </Tabs>
      </main>
    </>
  );
}

function DocGrid({ docs }: { docs: typeof documents }) {
  if (docs.length === 0) {
    return (
      <EmptyState
        icon={<FolderOpen size={20} />}
        title="هنوز سندی در این بخش وجود ندارد"
        description="اولین سند این فضای دانش را ایجاد کنید تا برای اعضای تیم قابل مشاهده باشد."
        action={<Button size="sm">ایجاد سند</Button>}
      />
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
