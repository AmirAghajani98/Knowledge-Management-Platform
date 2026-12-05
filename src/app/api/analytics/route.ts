import { NextRequest, NextResponse } from "next/server";
import { readDb, sanitizeDocument } from "@/lib/server/json-db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const db = await readDb();
  const rangeParam = Number(req.nextUrl.searchParams.get("range") ?? 8);
  const range: 3 | 6 | 8 =
    rangeParam === 3 ? 3 : rangeParam === 6 ? 6 : 8;

  const series = db.monthlyMetrics.slice(
    Math.max(0, db.monthlyMetrics.length - range)
  );

  // Reflect live document view deltas in the latest month point
  const liveDocsViews = db.documents.reduce((sum, d) => sum + d.viewCount, 0);
  const adjustedSeries = series.map((item, idx) =>
    idx === series.length - 1
      ? {
          ...item,
          views: Math.max(item.views, liveDocsViews + 31200),
        }
      : item
  );

  const periodViews = adjustedSeries.reduce((sum, m) => sum + m.views, 0);
  const periodDocs = adjustedSeries.reduce((sum, m) => sum + m.docsCreated, 0);
  const avgContributors =
    adjustedSeries.length > 0
      ? Math.round(
          adjustedSeries.reduce((sum, m) => sum + m.activeContributors, 0) /
            adjustedSeries.length
        )
      : 0;
  const avgReadTime =
    db.documents.length > 0
      ? Math.round(
          db.documents.reduce((sum, d) => sum + d.readTimeMin, 0) /
            db.documents.length
        )
      : 5;

  const spaceBarData = db.spaces.map((sp) => ({
    id: sp.id,
    name: sp.name,
    documents: sp.documentCount,
    members: sp.memberCount,
  }));

  const statusCounts = {
    PUBLISHED: db.documents.filter((d) => d.status === "PUBLISHED").length,
    IN_REVIEW: db.documents.filter((d) => d.status === "IN_REVIEW").length,
    DRAFT: db.documents.filter((d) => d.status === "DRAFT").length,
    ARCHIVED: db.documents.filter((d) => d.status === "ARCHIVED").length,
  };

  const statusPieData = [
    { name: "منتشرشده", value: statusCounts.PUBLISHED },
    { name: "در حال بازبینی", value: statusCounts.IN_REVIEW },
    { name: "پیش‌نویس", value: statusCounts.DRAFT },
    { name: "بایگانی‌شده", value: statusCounts.ARCHIVED },
  ].filter((x) => x.value > 0);

  const topDocs = [...db.documents]
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, 6)
    .map(sanitizeDocument);

  return NextResponse.json({
    range,
    kpis: {
      periodViews,
      periodDocs,
      avgContributors,
      avgReadTime,
    },
    chartSeries: adjustedSeries,
    spaceBarData,
    statusPieData,
    topDocs,
  });
}
