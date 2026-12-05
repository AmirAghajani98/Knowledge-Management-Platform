import { NextRequest, NextResponse } from "next/server";
import { mutateDb } from "@/lib/server/json-db";

export const dynamic = "force-dynamic";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ docId: string }> }
) {
  const { docId } = await context.params;
  const nowIso = new Date().toISOString();

  const updated = await mutateDb((db) => {
    const doc = db.documents.find((d) => d.id === docId);
    if (!doc) return null;
    doc.viewCount += 1;
    doc.lastViewedAt = nowIso;
    return { viewCount: doc.viewCount, lastViewedAt: doc.lastViewedAt };
  });

  if (!updated) {
    return NextResponse.json({ error: "سند مورد نظر یافت نشد." }, { status: 404 });
  }

  return NextResponse.json(updated);
}
