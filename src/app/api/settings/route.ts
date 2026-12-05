import { NextRequest, NextResponse } from "next/server";
import { mutateDb, readDb } from "@/lib/server/json-db";
import { requireAuth } from "@/lib/server/auth";
import { updateSettingsSchema } from "@/lib/server/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await readDb();
  return NextResponse.json({ orgSettings: db.orgSettings });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAuth(req, ["OWNER", "ADMIN", "MANAGER"]);
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const parsed = updateSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "تنظیمات ارسالی نامعتبر است." },
        { status: 400 }
      );
    }

    const orgSettings = await mutateDb((db) => {
      db.orgSettings = { ...db.orgSettings, ...parsed.data };
      return db.orgSettings;
    });

    return NextResponse.json({ orgSettings });
  } catch {
    return NextResponse.json(
      { error: "خطا در ذخیره تنظیمات سازمان." },
      { status: 400 }
    );
  }
}
