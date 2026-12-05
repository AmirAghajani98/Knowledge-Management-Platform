import { NextRequest, NextResponse } from "next/server";
import {
  mutateDb,
  sanitizeDocument,
  sanitizeUser,
} from "@/lib/server/json-db";
import { requireAuth } from "@/lib/server/auth";
import { addCommentSchema } from "@/lib/server/validation";
import type { KActivity, KDocumentComment, KNotification } from "@/types/knowledge";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ docId: string }> }
) {
  const auth = await requireAuth(req);
  if (!auth.ok) return auth.response;

  const { docId } = await context.params;

  try {
    const body = await req.json();
    const parsed = addCommentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "متن دیدگاه نامعتبر است." },
        { status: 400 }
      );
    }

    const nowIso = new Date().toISOString();
    const result = await mutateDb((db) => {
      const doc = db.documents.find((d) => d.id === docId);
      if (!doc) return null;

      const actor = sanitizeUser(
        db.users.find((u) => u.id === auth.user.id) ?? auth.user
      );

      const comment: KDocumentComment = {
        id: `c-${Date.now()}`,
        author: actor,
        content: parsed.data.content,
        createdAt: nowIso,
      };
      doc.comments = [comment, ...doc.comments];

      const activity: KActivity = {
        id: `act-${Date.now()}`,
        actor,
        action: "COMMENTED",
        documentTitle: doc.title,
        documentId: doc.id,
        createdAt: nowIso,
      };
      db.activities = [activity, ...db.activities].slice(0, 30);

      const notification: KNotification = {
        id: `n-${Date.now()}`,
        title: `نظر جدید روی «${doc.title.slice(0, 28)}»`,
        description: `${actor.fullName}: ${parsed.data.content.slice(0, 80)}`,
        href: `/documents/${doc.id}`,
        createdAt: nowIso,
        read: false,
        type: "comment",
      };
      db.notifications = [notification, ...db.notifications].slice(0, 20);

      return {
        document: sanitizeDocument(doc),
        comment,
        activity,
        notification,
      };
    });

    if (!result) {
      return NextResponse.json({ error: "سند مورد نظر یافت نشد." }, { status: 404 });
    }

    return NextResponse.json(result, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "خطا در ثبت دیدگاه." },
      { status: 400 }
    );
  }
}
