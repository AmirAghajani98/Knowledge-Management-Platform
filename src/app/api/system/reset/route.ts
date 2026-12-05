import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/server/auth";
import {
  resetDbPreservingAuth,
  sanitizeDocument,
  sanitizeUser,
} from "@/lib/server/json-db";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req, ["OWNER", "ADMIN", "MANAGER"]);
  if (!auth.ok) return auth.response;

  const fresh = await resetDbPreservingAuth(auth.tokenHash);
  return NextResponse.json({
    ok: true,
    users: fresh.users.map(sanitizeUser),
    spaces: fresh.spaces,
    documents: fresh.documents.map(sanitizeDocument),
    activities: fresh.activities.map((a) => ({
      ...a,
      actor: sanitizeUser(a.actor),
    })),
    notifications: fresh.notifications,
    orgSettings: fresh.orgSettings,
    monthlyMetrics: fresh.monthlyMetrics,
  });
}
