import { NextRequest, NextResponse } from "next/server";
import { readDb, sanitizeDocument } from "@/lib/server/json-db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const db = await readDb();
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase();
  const spaceId = req.nextUrl.searchParams.get("spaceId")?.trim() || null;
  const status = req.nextUrl.searchParams.get("status")?.trim() || null;
  const limitRaw = Number(req.nextUrl.searchParams.get("limit") ?? 10);
  const limit = Number.isFinite(limitRaw)
    ? Math.min(Math.max(1, Math.floor(limitRaw)), 30)
    : 10;

  // Score and rank documents server-side across title, tags, excerpt, and section bodies
  const scoredDocs = db.documents
    .filter((d) => (!spaceId ? true : d.spaceId === spaceId))
    .filter((d) => (!status ? true : d.status === status))
    .map((doc) => {
      if (!q) {
        return { doc, score: 1 };
      }
      let score = 0;
      if (doc.title.toLowerCase().includes(q)) score += 6;
      if (doc.tags.some((t) => t.toLowerCase().includes(q))) score += 4;
      if (doc.spaceName.toLowerCase().includes(q)) score += 3;
      if (doc.excerpt.toLowerCase().includes(q)) score += 2;
      if (
        doc.sections.some(
          (s) =>
            s.heading.toLowerCase().includes(q) ||
            s.body.toLowerCase().includes(q)
        )
      ) {
        score += 1;
      }
      return { doc, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (
        new Date(b.doc.updatedAt).getTime() -
        new Date(a.doc.updatedAt).getTime()
      );
    })
    .slice(0, limit)
    .map((item) => sanitizeDocument(item.doc));

  const matchedSpaces = db.spaces
    .filter((sp) => {
      if (!q) return true;
      return (
        sp.name.toLowerCase().includes(q) ||
        sp.description.toLowerCase().includes(q) ||
        sp.department.toLowerCase().includes(q)
      );
    })
    .slice(0, 6);

  return NextResponse.json({
    query: q,
    documents: scoredDocs,
    spaces: matchedSpaces,
  });
}
