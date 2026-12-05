import { NextRequest, NextResponse } from "next/server";
import { readDb, sanitizeDocument, sanitizeUser } from "@/lib/server/json-db";
import { getRequestAuth } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const [db, auth] = await Promise.all([readDb(), getRequestAuth(req)]);

  return NextResponse.json({
    authenticatedUser: auth?.user ?? null,
    users: db.users.map(sanitizeUser),
    spaces: db.spaces,
    documents: db.documents.map(sanitizeDocument),
    activities: db.activities.map((a) => ({
      ...a,
      actor: sanitizeUser(a.actor),
    })),
    notifications: db.notifications,
    orgSettings: db.orgSettings,
    monthlyMetrics: db.monthlyMetrics,
  });
}
