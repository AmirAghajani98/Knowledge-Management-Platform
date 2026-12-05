import { NextRequest, NextResponse } from "next/server";
import { mutateDb, readDb, sanitizeUser } from "@/lib/server/json-db";
import { requireAuth } from "@/lib/server/auth";
import { inviteUserSchema } from "@/lib/server/validation";
import type { KNotification, KUser } from "@/types/knowledge";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const db = await readDb();
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase();
  const role = req.nextUrl.searchParams.get("role")?.trim() || null;

  const users = db.users
    .filter((u) => {
      if (role && role !== "ALL" && u.role !== role) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q) ||
        u.title.toLowerCase().includes(q)
      );
    })
    .map(sanitizeUser);

  return NextResponse.json({ users });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req, ["OWNER", "ADMIN", "MANAGER"]);
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const parsed = inviteUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "اطلاعات کاربر نامعتبر است." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const emailLower = input.email.toLowerCase();
    const nowIso = new Date().toISOString();

    const outcome = await mutateDb((db) => {
      if (db.users.some((u) => u.email.toLowerCase() === emailLower)) {
        return { kind: "duplicate" as const };
      }

      const created: KUser = {
        id: `u-${Date.now().toString(36)}`,
        fullName: input.fullName,
        email: emailLower,
        title: input.title || "کارشناس سازمان",
        department: input.department,
        role: input.role,
        status: "INVITED",
        joinedAt: nowIso,
        documentsCount: 0,
      };
      db.users = [created, ...db.users];

      const notification: KNotification = {
        id: `n-${Date.now()}`,
        title: "دعوت عضو جدید به سازمان",
        description: `دعوت‌نامه همکاری برای ${created.fullName} در واحد ${created.department} ارسال شد.`,
        href: "/users",
        createdAt: nowIso,
        read: false,
        type: "mention",
      };
      db.notifications = [notification, ...db.notifications].slice(0, 20);

      return { kind: "ok" as const, user: sanitizeUser(created), notification };
    });

    if (outcome.kind === "duplicate") {
      return NextResponse.json(
        { error: "کاربری با این ایمیل سازمانی قبلاً ثبت شده است." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { user: outcome.user, notification: outcome.notification },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "خطا در دعوت عضو جدید." },
      { status: 400 }
    );
  }
}
