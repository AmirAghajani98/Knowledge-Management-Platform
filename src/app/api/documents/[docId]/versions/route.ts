import { NextRequest, NextResponse } from "next/server";
import {
  mutateDb,
  sanitizeDocument,
  sanitizeUser,
} from "@/lib/server/json-db";
import { requireAuth } from "@/lib/server/auth";
import { restoreVersionSchema } from "@/lib/server/validation";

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
    const parsed = restoreVersionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "شناسه نسخه نامعتبر است." },
        { status: 400 }
      );
    }

    const nowIso = new Date().toISOString();
    const result = await mutateDb((db) => {
      const doc = db.documents.find((d) => d.id === docId);
      if (!doc) return { kind: "doc_not_found" as const };
      const ver = doc.versions.find((v) => v.id === parsed.data.versionId);
      if (!ver) return { kind: "ver_not_found" as const };

      const actor = sanitizeUser(
        db.users.find((u) => u.id === auth.user.id) ?? auth.user
      );

      doc.updatedAt = nowIso;
      doc.versions = [
        {
          id: `v-${Date.now()}`,
          version: `بازیابی (${ver.version})`,
          author: actor,
          summary: `بازیابی محتوا به ${ver.version}`,
          createdAt: nowIso,
        },
        ...doc.versions,
      ];

      return { kind: "ok" as const, document: sanitizeDocument(doc) };
    });

    if (result.kind !== "ok") {
      return NextResponse.json(
        { error: "سند یا نسخه مورد نظر یافت نشد." },
        { status: 404 }
      );
    }

    return NextResponse.json({ document: result.document });
  } catch {
    return NextResponse.json(
      { error: "خطا در بازیابی نسخه." },
      { status: 400 }
    );
  }
}
