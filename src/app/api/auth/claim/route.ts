import { NextRequest, NextResponse } from "next/server";
import { mutateDb, sanitizeUser } from "@/lib/server/json-db";
import {
  createSessionForUser,
  hasConfiguredAdminPasscode,
  hashPassword,
  isPrivilegedRole,
} from "@/lib/server/auth";
import { loginSchema } from "@/lib/server/validation";

export const dynamic = "force-dynamic";

/**
 * One-time first-run password setup for unclaimed organization accounts.
 * Locks automatically once the account has a stored scrypt hash or when
 * ADMIN_PASSCODE is configured in the server environment for privileged roles.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "اطلاعات ورودی نامعتبر است." },
        { status: 400 }
      );
    }

    const emailLower = parsed.data.email.toLowerCase();
    const { password } = parsed.data;
    const envConfigured = hasConfiguredAdminPasscode();

    const outcome = await mutateDb((db) => {
      const target = db.users.find((u) => u.email.toLowerCase() === emailLower);
      if (!target || target.status === "INACTIVE") {
        return { kind: "not_found" as const };
      }
      if (envConfigured && isPrivilegedRole(target.role)) {
        return { kind: "env_locked" as const };
      }
      if (target.passwordHash && target.passwordSalt) {
        return { kind: "already_claimed" as const };
      }
      const { hash, salt } = hashPassword(password);
      target.passwordHash = hash;
      target.passwordSalt = salt;
      if (target.status === "INVITED") {
        target.status = "ACTIVE";
      }
      return { kind: "claimed" as const, user: sanitizeUser(target) };
    });

    if (outcome.kind === "not_found") {
      return NextResponse.json(
        { error: "حساب کاربری با این ایمیل در سازمان ثبت نشده است." },
        { status: 404 }
      );
    }
    if (outcome.kind === "env_locked") {
      return NextResponse.json(
        {
          error:
            "رمز عبور مدیر از طریق تنظیمات محیط سرور پیکربندی شده است؛ لطفاً از بخش ورود عادی استفاده کنید.",
        },
        { status: 403 }
      );
    }
    if (outcome.kind === "already_claimed") {
      return NextResponse.json(
        {
          error:
            "برای این حساب قبلاً رمز عبور ثبت شده است. لطفاً با رمز عبور خود وارد شوید.",
        },
        { status: 409 }
      );
    }

    const token = await createSessionForUser(outcome.user.id);
    return NextResponse.json({ token, user: outcome.user }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "خطا در تنظیم رمز عبور اولیه." },
      { status: 400 }
    );
  }
}
