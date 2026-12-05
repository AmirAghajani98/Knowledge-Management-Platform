import { NextRequest, NextResponse } from "next/server";
import {
  mutateDb,
  readDb,
  sanitizeDocument,
  sanitizeUser,
} from "@/lib/server/json-db";
import { requireAuth } from "@/lib/server/auth";
import { createDocumentSchema } from "@/lib/server/validation";
import type { KActivity, KDocument, KDocumentSection } from "@/types/knowledge";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const db = await readDb();
  const sp = req.nextUrl.searchParams;
  const spaceId = sp.get("spaceId")?.trim() || null;
  const status = sp.get("status")?.trim() || null;
  const tag = sp.get("tag")?.trim() || null;
  const favorite = sp.get("favorite") === "true";
  const recent = sp.get("recent") === "true";
  const q = (sp.get("q") ?? "").trim().toLowerCase();

  let docs = db.documents.filter((d) => {
    if (spaceId && d.spaceId !== spaceId) return false;
    if (status && d.status !== status) return false;
    if (tag && !d.tags.includes(tag)) return false;
    if (favorite && !d.isFavorite) return false;
    if (recent && !d.lastViewedAt) return false;
    if (q) {
      const hit =
        d.title.toLowerCase().includes(q) ||
        d.excerpt.toLowerCase().includes(q) ||
        d.spaceName.toLowerCase().includes(q) ||
        d.tags.some((t) => t.toLowerCase().includes(q));
      if (!hit) return false;
    }
    return true;
  });

  if (recent) {
    docs = [...docs].sort(
      (a, b) =>
        new Date(b.lastViewedAt!).getTime() -
        new Date(a.lastViewedAt!).getTime()
    );
  } else {
    docs = [...docs].sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  return NextResponse.json({
    documents: docs.map(sanitizeDocument),
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const parsed = createDocumentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "اطلاعات سند نامعتبر است." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const nowIso = new Date().toISOString();

    const created = await mutateDb((db) => {
      const space =
        db.spaces.find((s) => s.id === input.spaceId) ?? db.spaces[0];
      if (!space) return null;

      const authorRecord =
        db.users.find((u) => u.id === auth.user.id) ?? auth.user;
      const author = sanitizeUser(authorRecord);

      const paragraphs = input.body
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);

      const sections: KDocumentSection[] =
        paragraphs.length > 0
          ? paragraphs.map((p, idx) => ({
              id: `sec-${idx + 1}`,
              heading:
                idx === 0
                  ? "۱. شرح و جزئیات سند"
                  : `${idx + 1}. بخش تکمیلی`,
              body: p,
            }))
          : [
              {
                id: "sec-1",
                heading: "۱. هدف و دامنه کاربرد",
                body:
                  input.excerpt ||
                  "این سند در پایگاه دانش سازمانی کسرا ایجاد شده و آماده تکمیل توسط اعضای تیم است.",
              },
            ];

      const wordCount = (input.body + " " + input.excerpt).split(/\s+/).length;
      const readTimeMin = Math.max(2, Math.round(wordCount / 140));
      const id = `d-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;

      const newDoc: KDocument = {
        id,
        title: input.title,
        excerpt: input.excerpt || sections[0]!.body.slice(0, 140),
        spaceId: space.id,
        spaceName: space.name,
        status: input.status,
        tags: input.tags.length > 0 ? input.tags : [space.department],
        author,
        updatedAt: nowIso,
        lastViewedAt: nowIso,
        viewCount: 1,
        readTimeMin,
        isFavorite: false,
        sections,
        keyPoints: [
          `تدوین‌شده در فضای دانش «${space.name}» توسط ${author.fullName}.`,
          input.excerpt || sections[0]!.body.slice(0, 120),
        ],
        englishSummary: `Enterprise document "${input.title}" filed under ${space.name} by ${author.fullName}.`,
        versions: [
          {
            id: `v-${Date.now()}`,
            version: "نسخه ۱.۰",
            author,
            summary: "ایجاد نسخه اولیه سند",
            createdAt: nowIso,
          },
        ],
        comments: [],
      };

      const activity: KActivity = {
        id: `act-${Date.now()}`,
        actor: author,
        action: input.status === "PUBLISHED" ? "PUBLISHED" : "CREATED",
        documentTitle: newDoc.title,
        documentId: newDoc.id,
        createdAt: nowIso,
      };

      db.documents = [newDoc, ...db.documents];
      space.documentCount += 1;
      const userObj = db.users.find((u) => u.id === author.id);
      if (userObj) userObj.documentsCount += 1;
      db.activities = [activity, ...db.activities].slice(0, 30);

      if (db.monthlyMetrics.length > 0) {
        db.monthlyMetrics[db.monthlyMetrics.length - 1]!.docsCreated += 1;
      }

      return { document: newDoc, activity, space };
    });

    if (!created) {
      return NextResponse.json(
        { error: "فضای دانش مورد نظر یافت نشد." },
        { status: 404 }
      );
    }

    return NextResponse.json(created, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "خطا در ایجاد سند جدید." },
      { status: 400 }
    );
  }
}
