import { NextRequest, NextResponse } from "next/server";
import {
  mutateDb,
  readDb,
  sanitizeDocument,
  sanitizeUser,
} from "@/lib/server/json-db";
import { requireAuth } from "@/lib/server/auth";
import { updateDocumentSchema } from "@/lib/server/validation";
import type { DocumentStatus, KActivity } from "@/types/knowledge";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ docId: string }> }
) {
  const { docId } = await context.params;
  const db = await readDb();
  const doc = db.documents.find((d) => d.id === docId);
  if (!doc) {
    return NextResponse.json({ error: "سند مورد نظر یافت نشد." }, { status: 404 });
  }
  return NextResponse.json({ document: sanitizeDocument(doc) });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ docId: string }> }
) {
  const auth = await requireAuth(req);
  if (!auth.ok) return auth.response;

  const { docId } = await context.params;

  try {
    const body = await req.json();
    const parsed = updateDocumentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "داده‌های ویرایش نامعتبر است." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const nowIso = new Date().toISOString();

    const updated = await mutateDb((db) => {
      const idx = db.documents.findIndex((d) => d.id === docId);
      if (idx === -1) return null;

      const current = db.documents[idx]!;
      const actor = sanitizeUser(
        db.users.find((u) => u.id === auth.user.id) ?? auth.user
      );

      // Favorite-only toggle shouldn't bump version or updatedAt unnecessarily
      const isFavoriteOnly =
        typeof input.isFavorite === "boolean" &&
        input.title === undefined &&
        input.excerpt === undefined &&
        input.status === undefined &&
        input.tags === undefined &&
        input.sections === undefined;

      if (isFavoriteOnly) {
        current.isFavorite = input.isFavorite!;
        return { document: sanitizeDocument(current), activity: null };
      }

      const contentEdited =
        input.title !== undefined ||
        input.excerpt !== undefined ||
        input.sections !== undefined ||
        input.tags !== undefined;

      const nextStatus: DocumentStatus = input.status ?? current.status;
      const nextTitle = input.title ?? current.title;
      const nextExcerpt = input.excerpt ?? current.excerpt;
      const nextTags = input.tags ?? current.tags;
      const nextSections = input.sections ?? current.sections;

      const nextVersions = contentEdited
        ? [
            {
              id: `v-${Date.now()}`,
              version: `نسخه ۱.${current.versions.length + 1}`,
              author: actor,
              summary: input.changeSummary?.trim() || "به‌روزرسانی محتوای سند",
              createdAt: nowIso,
            },
            ...current.versions,
          ]
        : current.versions;

      const nextDoc = {
        ...current,
        title: nextTitle,
        excerpt: nextExcerpt,
        status: nextStatus,
        tags: nextTags,
        sections: nextSections,
        isFavorite:
          typeof input.isFavorite === "boolean"
            ? input.isFavorite
            : current.isFavorite,
        updatedAt: nowIso,
        versions: nextVersions,
      };

      db.documents[idx] = nextDoc;

      let action: KActivity["action"] = "UPDATED";
      if (!contentEdited && input.status === "PUBLISHED") action = "PUBLISHED";
      else if (!contentEdited && input.status === "ARCHIVED") action = "ARCHIVED";

      const activity: KActivity = {
        id: `act-${Date.now()}`,
        actor,
        action,
        documentTitle: nextDoc.title,
        documentId: nextDoc.id,
        createdAt: nowIso,
      };

      db.activities = [activity, ...db.activities].slice(0, 30);

      return { document: sanitizeDocument(nextDoc), activity };
    });

    if (!updated) {
      return NextResponse.json({ error: "سند مورد نظر یافت نشد." }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json(
      { error: "خطا در ذخیره تغییرات سند." },
      { status: 400 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ docId: string }> }
) {
  const auth = await requireAuth(req);
  if (!auth.ok) return auth.response;

  const { docId } = await context.params;
  const removed = await mutateDb((db) => {
    const target = db.documents.find((d) => d.id === docId);
    if (!target) return null;
    db.documents = db.documents.filter((d) => d.id !== docId);
    const space = db.spaces.find((s) => s.id === target.spaceId);
    if (space) {
      space.documentCount = Math.max(0, space.documentCount - 1);
    }
    return { id: docId, spaceId: target.spaceId };
  });

  if (!removed) {
    return NextResponse.json({ error: "سند مورد نظر یافت نشد." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, ...removed });
}
