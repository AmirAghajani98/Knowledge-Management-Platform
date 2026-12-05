import { NextRequest, NextResponse } from "next/server";
import { mutateDb } from "@/lib/server/json-db";
import { requireAuth } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!auth.ok) return auth.response;

  await mutateDb((db) => {
    db.documents = db.documents.map((d) => ({
      ...d,
      lastViewedAt: undefined,
    }));
  });

  return NextResponse.json({ ok: true });
}
