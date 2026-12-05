import { NextRequest, NextResponse } from "next/server";
import { mutateDb, readDb } from "@/lib/server/json-db";
import { requireAuth } from "@/lib/server/auth";
import { createSpaceSchema } from "@/lib/server/validation";
import type { KSpace } from "@/types/knowledge";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const db = await readDb();
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase();

  const spaces = q
    ? db.spaces.filter(
        (sp) =>
          sp.name.toLowerCase().includes(q) ||
          sp.description.toLowerCase().includes(q) ||
          sp.department.toLowerCase().includes(q)
      )
    : db.spaces;

  return NextResponse.json({ spaces });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const parsed = createSpaceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "اطلاعات فضای دانش نامعتبر است." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const space = await mutateDb((db) => {
      const created: KSpace = {
        id: `sp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 4)}`,
        name: input.name,
        description:
          input.description ||
          "مخزن مستندات، راهنماها و رویه‌های رسمی این واحد.",
        department: input.department || input.name,
        icon: input.icon,
        color: input.color,
        documentCount: 0,
        memberCount: 1,
        leadName: auth.user.fullName,
      };
      db.spaces = [...db.spaces, created];
      return created;
    });

    return NextResponse.json({ space }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "خطا در ایجاد فضای دانش جدید." },
      { status: 400 }
    );
  }
}
