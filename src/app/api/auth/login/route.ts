import { NextRequest, NextResponse } from "next/server";
import { readDb, sanitizeUser } from "@/lib/server/json-db";
import {
  createSessionForUser,
  hasConfiguredAdminPasscode,
  isPrivilegedRole,
  verifyEnvAdminPasscode,
  verifyPassword,
} from "@/lib/server/auth";
import { loginSchema } from "@/lib/server/validation";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "اطلاعات ورود نامعتبر است." },
        { status: 400 }
      );
    }

    const emailLower = parsed.data.email.toLowerCase();
    const { password } = parsed.data;

    const db = await readDb();
    const user = db.users.find((u) => u.email.toLowerCase() === emailLower);

    if (!user || user.status === "INACTIVE") {
      return NextResponse.json(
        { error: "ایمیل یا رمز عبور نادرست است." },
        { status: 401 }
      );
    }

    // Environment passcode always overrides claimed hash for privileged accounts
    const envConfigured = hasConfiguredAdminPasscode();
    if (envConfigured && isPrivilegedRole(user.role)) {
      if (verifyEnvAdminPasscode(password)) {
        const token = await createSessionForUser(user.id);
        return NextResponse.json({ token, user: sanitizeUser(user) });
      }
      if (!user.passwordHash || !user.passwordSalt) {
        return NextResponse.json(
          { error: "ایمیل یا رمز عبور نادرست است." },
          { status: 401 }
        );
      }
    }

    // Account hasn't claimed a password yet -> prompt first-run setup
    if (!user.passwordHash || !user.passwordSalt) {
      return NextResponse.json(
        {
          code: "NEEDS_CLAIM",
          error: "برای این حساب هنوز رمز عبور تنظیم نشده است. لطفاً ابتدا رمز عبور اولیه را تعیین کنید.",
        },
        { status: 409 }
      );
    }

    const ok = verifyPassword(password, user.passwordHash, user.passwordSalt);
    if (!ok) {
      return NextResponse.json(
        { error: "ایمیل یا رمز عبور نادرست است." },
        { status: 401 }
      );
    }

    const token = await createSessionForUser(user.id);
    return NextResponse.json({ token, user: sanitizeUser(user) });
  } catch {
    return NextResponse.json(
      { error: "خطا در پردازش درخواست ورود." },
      { status: 400 }
    );
  }
}
