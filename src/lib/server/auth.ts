import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  mutateDb,
  readDb,
  sanitizeUser,
  type JsonDatabaseSchema,
  type StoredUser,
} from "@/lib/server/json-db";
import type { KUser, UserRole } from "@/types/knowledge";

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export function hashPassword(
  password: string,
  saltHex?: string
): { hash: string; salt: string } {
  const salt = saltHex ?? crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return { hash: derived, salt };
}

export function verifyPassword(
  password: string,
  storedHash: string,
  storedSalt: string
): boolean {
  const { hash } = hashPassword(password, storedSalt);
  const a = Buffer.from(hash, "hex");
  const b = Buffer.from(storedHash, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyEnvAdminPasscode(input: string): boolean {
  const configured = process.env.ADMIN_PASSCODE?.trim();
  if (!configured) return false;
  const a = Buffer.from(input, "utf8");
  const b = Buffer.from(configured, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function hasConfiguredAdminPasscode(): boolean {
  return Boolean(process.env.ADMIN_PASSCODE?.trim());
}

export function hashSessionToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function extractBearerToken(req: NextRequest): string | null {
  const header = req.headers.get("authorization");
  if (!header) return null;
  const match = /^Bearer\s+([A-Za-z0-9_-]{32,128})$/.exec(header.trim());
  return match ? match[1]! : null;
}

export async function createSessionForUser(userId: string): Promise<string> {
  const rawToken = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashSessionToken(rawToken);
  const now = Date.now();
  const createdAt = new Date(now).toISOString();
  const expiresAt = new Date(now + SESSION_TTL_MS).toISOString();

  await mutateDb((db) => {
    const active = db.sessions.filter(
      (s) => new Date(s.expiresAt).getTime() > now
    );
    db.sessions = [
      ...active.slice(-24),
      { tokenHash, userId, createdAt, expiresAt },
    ];
  });

  return rawToken;
}

export async function revokeSessionToken(rawToken: string): Promise<void> {
  const tokenHash = hashSessionToken(rawToken);
  await mutateDb((db) => {
    db.sessions = db.sessions.filter((s) => s.tokenHash !== tokenHash);
  });
}

export function findAuthenticatedUserInDb(
  db: JsonDatabaseSchema,
  rawToken: string | null
): { user: StoredUser; tokenHash: string } | null {
  if (!rawToken) return null;
  const tokenHash = hashSessionToken(rawToken);
  const now = Date.now();
  const session = db.sessions.find(
    (s) => s.tokenHash === tokenHash && new Date(s.expiresAt).getTime() > now
  );
  if (!session) return null;
  const user = db.users.find(
    (u) => u.id === session.userId && u.status !== "INACTIVE"
  );
  if (!user) return null;
  return { user, tokenHash };
}

export async function getRequestAuth(
  req: NextRequest
): Promise<{ user: KUser; tokenHash: string } | null> {
  const rawToken = extractBearerToken(req);
  if (!rawToken) return null;
  const db = await readDb();
  const match = findAuthenticatedUserInDb(db, rawToken);
  if (!match) return null;
  return { user: sanitizeUser(match.user), tokenHash: match.tokenHash };
}

export async function requireAuth(
  req: NextRequest,
  allowedRoles?: UserRole[]
): Promise<
  | { ok: true; user: KUser; tokenHash: string }
  | { ok: false; response: NextResponse }
> {
  const auth = await getRequestAuth(req);
  if (!auth) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "برای انجام این عملیات ابتدا وارد حساب کاربری خود شوید." },
        { status: 401 }
      ),
    };
  }
  if (allowedRoles && !allowedRoles.includes(auth.user.role)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "شما مجوز لازم برای انجام این عملیات مدیریتی را ندارید." },
        { status: 403 }
      ),
    };
  }
  return { ok: true, user: auth.user, tokenHash: auth.tokenHash };
}

export function isPrivilegedRole(role: UserRole): boolean {
  return role === "OWNER" || role === "ADMIN" || role === "MANAGER";
}
