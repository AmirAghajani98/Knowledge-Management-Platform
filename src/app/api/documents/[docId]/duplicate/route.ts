import { NextRequest, NextResponse } from "next/server";
import {
  mutateDb,
  sanitizeDocument,
  sanitizeUser,
} from "@/lib/server/json-db";
import { requireAuth } from "@/lib/server/auth";
import type { KDocument } from "@/types/knowledge";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ docId: string }> }
) {
  const auth = await requireAuth(req);
  if (!auth.ok) return auth.response;

  const { docId } = await context.params;
  const nowIso = new Date().toISOString();

  const created = await mutateDb((db) => {
    const orig = db.documents.find((d) => d.id === docId);
    if (!orig) return null;

    const actor = sanitizeUser(
      db.users.find((u) => u.id === auth.user.id) ?? auth.user
    );

    const copy: KDocument = {
      ...structuredClone(orig),
      id: `d-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      title: `${orig.title} (کپی)`,
      status: "DRAFT",
      author: actor,
      updatedAt: nowIso,
      lastViewedAt: nowIso,
      viewCount: 1,
      isFavorite: false,
      versions: [
        {
          id: `v-${Date.now()}`,
          version: "نسخه ۱.۰",
          author: actor,
          summary: `کپی‌شده از سند «${orig.title}»`,
          createdAt: nowIso,
        },
      ],
      comments: [],
    };

    db.documents = [copy, ...db.documents];
    const space = db.spaces.find((s) => s.id === orig.spaceId);
    if (space) space.documentCount += 1;

    return { document: sanitizeDocument(copy) };
  });

  if (!created) {
    return NextResponse.json({ error: "سند مورد نظر یافت نشد." }, { status: 404 });
  }

  return NextResponse.json(created, { status: 201 });
}
