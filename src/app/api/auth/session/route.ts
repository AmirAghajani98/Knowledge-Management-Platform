import { NextRequest, NextResponse } from "next/server";
import { readDb } from "@/lib/server/json-db";
import {
  extractBearerToken,
  getRequestAuth,
  hasConfiguredAdminPasscode,
  revokeSessionToken,
} from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const [auth, db] = await Promise.all([getRequestAuth(req), readDb()]);
  const accounts = db.users
    .filter((u) => u.status !== "INACTIVE")
    .map((u) => ({
      id: u.id,
      fullName: u.fullName,
      email: u.email,
      role: u.role,
      department: u.department,
      claimed: Boolean(u.passwordHash && u.passwordSalt),
    }));

  return NextResponse.json({
    authenticated: Boolean(auth),
    user: auth?.user ?? null,
    hasEnvAdminPasscode: hasConfiguredAdminPasscode(),
    accounts,
  });
}

export async function DELETE(req: NextRequest) {
  const rawToken = extractBearerToken(req);
  if (rawToken) {
    await revokeSessionToken(rawToken);
  }
  return NextResponse.json({ ok: true });
}
