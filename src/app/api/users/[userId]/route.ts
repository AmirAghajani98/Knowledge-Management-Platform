import { NextRequest, NextResponse } from "next/server";
import { mutateDb, sanitizeUser } from "@/lib/server/json-db";
import { isPrivilegedRole, requireAuth } from "@/lib/server/auth";
import { updateUserSchema } from "@/lib/server/validation";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ userId: string }> }
) {
  const auth = await requireAuth(req);
  if (!auth.ok) return auth.response;

  const { userId } = await context.params;

  try {
    const body = await req.json();
    const parsed = updateUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "اطلاعات کاربر نامعتبر است." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const isSelf = auth.user.id === userId;
    const isAdmin = isPrivilegedRole(auth.user.role);

    // Role & account status mutations require privileged role; profile fields allow self or admin
    if ((input.role !== undefined || input.status !== undefined) && !isAdmin) {
      return NextResponse.json(
        { error: "تنها مدیران سیستم مجاز به تغییر نقش یا وضعیت حساب‌ها هستند." },
        { status: 403 }
      );
    }
    if (!isSelf && !isAdmin) {
      return NextResponse.json(
        { error: "شما مجوز ویرایش اطلاعات این کاربر را ندارید." },
        { status: 403 }
      );
    }

    const updated = await mutateDb((db) => {
      const target = db.users.find((u) => u.id === userId);
      if (!target) return null;

      if (input.fullName !== undefined) target.fullName = input.fullName;
      if (input.title !== undefined) target.title = input.title;
      if (input.department !== undefined) target.department = input.department;
      if (input.email !== undefined) target.email = input.email.toLowerCase();
      if (input.role !== undefined && isAdmin) target.role = input.role;
      if (input.status !== undefined && isAdmin) {
        target.status = input.status;
        if (input.status === "INACTIVE") {
          db.sessions = db.sessions.filter((s) => s.userId !== userId);
        }
      }

      return sanitizeUser(target);
    });

    if (!updated) {
      return NextResponse.json({ error: "کاربر مورد نظر یافت نشد." }, { status: 404 });
    }

    return NextResponse.json({ user: updated });
  } catch {
    return NextResponse.json(
      { error: "خطا در به‌روزرسانی اطلاعات کاربر." },
      { status: 400 }
    );
  }
}
