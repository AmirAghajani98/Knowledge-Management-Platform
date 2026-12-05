import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { mutateDb, readDb } from "@/lib/server/json-db";
import { requireAuth } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

const patchNotificationSchema = z.object({
  id: z.string().trim().min(1).optional(),
  markAll: z.boolean().optional(),
});

export async function GET() {
  const db = await readDb();
  return NextResponse.json({ notifications: db.notifications });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const parsed = patchNotificationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "درخواست به‌روزرسانی اعلان نامعتبر است." },
        { status: 400 }
      );
    }

    const notifications = await mutateDb((db) => {
      if (parsed.data.markAll) {
        db.notifications = db.notifications.map((n) => ({ ...n, read: true }));
      } else if (parsed.data.id) {
        db.notifications = db.notifications.map((n) =>
          n.id === parsed.data.id ? { ...n, read: true } : n
        );
      }
      return db.notifications;
    });

    return NextResponse.json({ notifications });
  } catch {
    return NextResponse.json(
      { error: "خطا در به‌روزرسانی اعلان‌ها." },
      { status: 400 }
    );
  }
}
