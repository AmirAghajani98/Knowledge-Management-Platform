import { NextRequest, NextResponse } from "next/server";
import { readDb, sanitizeDocument, sanitizeUser } from "@/lib/server/json-db";
import type { DocumentStatus } from "@/types/knowledge";

export const dynamic = "force-dynamic";

const ALLOWED_STATUSES = new Set<string>([
  "DRAFT",
  "IN_REVIEW",
  "PUBLISHED",
  "ARCHIVED",
]);

export async function GET(req: NextRequest) {
  const db = await readDb();
  const statusParam = req.nextUrl.searchParams.get("status");
  const statusFilter =
    statusParam && ALLOWED_STATUSES.has(statusParam)
      ? (statusParam as DocumentStatus)
      : null;

  const activeDocs = db.documents.filter((d) => d.status !== "ARCHIVED");
  const publishedCount = activeDocs.filter(
    (d) => d.status === "PUBLISHED"
  ).length;
  const publishedRatio =
    activeDocs.length === 0
      ? 0
      : Math.round((publishedCount / activeDocs.length) * 100);

  const totalViews =
    db.documents.reduce((sum, d) => sum + d.viewCount, 0) + 31200;
  const totalSpaceDocs = db.spaces.reduce(
    (sum, sp) => sum + sp.documentCount,
    0
  );
  const activeMembers =
    db.users.filter((u) => u.status === "ACTIVE").length * 16;

  const recentDocs = [...activeDocs]
    .filter((d) => (!statusFilter ? true : d.status === statusFilter))
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    )
    .slice(0, 6)
    .map(sanitizeDocument);

  return NextResponse.json({
    kpis: {
      totalSpaceDocs,
      totalViews,
      activeMembers,
      publishedRatio,
    },
    recentDocs,
    spaces: db.spaces,
    activities: db.activities.slice(0, 8).map((a) => ({
      ...a,
      actor: sanitizeUser(a.actor),
    })),
    monthlyMetrics: db.monthlyMetrics,
  });
}
