import { notFound } from "next/navigation";
import {
  Star,
  Share2,
  MoreHorizontal,
  MessageSquare,
  History,
  Sparkles,
  Eye,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { documents, statusLabelsFa, roleLabelsFa } from "@/data/mock-data";
import { formatNumberFa, formatRelativeFa } from "@/lib/utils";

export function generateStaticParams() {
  return documents.map((d) => ({ docId: d.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ docId: string }>;
}) {
  const { docId } = await params;
  const doc = documents.find((d) => d.id === docId);
  return { title: doc?.title ?? "سند" };
}

const statusVariant: Record<
  string,
  "success" | "warning" | "default" | "info"
> = {
  PUBLISHED: "success",
  IN_REVIEW: "warning",
  DRAFT: "default",
  ARCHIVED: "info",
};

export default async function DocumentPage({
  params,
}: {
  params: Promise<{ docId: string }>;
}) {
  const { docId } = await params;
  const doc = documents.find((d) => d.id === docId);
  if (!doc) notFound();

  return (
    <>
      <Navbar
        breadcrumb={
          <Breadcrumb
            items={[
              { label: "پایگاه دانش", href: "/knowledge-base" },
              { label: doc.spaceName, href: `/knowledge-base/${doc.spaceId}` },
              { label: doc.title },
            ]}
          />
        }
      />

      <main className="flex flex-1 gap-6 p-6">
        {/* Document body */}
        <div className="min-w-0 flex-1">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <Badge variant={statusVariant[doc.status]}>
                  {statusLabelsFa[doc.status]}
                </Badge>
                {doc.tags.map((t) => (
                  <Badge key={t} variant="outline">
                    {t}
                  </Badge>
                ))}
              </div>
              <h1 className="text-2xl font-bold leading-tight">{doc.title}</h1>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                aria-label="افزودن به علاقه‌مندی‌ها"
              >
                <Star
                  size={16}
                  className={
                    doc.isFavorite
                      ? "fill-[var(--color-gold-400)] text-[var(--color-gold-400)]"
                      : ""
                  }
                />
              </Button>
              <Button variant="outline" size="icon" aria-label="اشتراک‌گذاری">
                <Share2 size={16} />
              </Button>
              <Button
                variant="outline"
                size="icon"
                aria-label="گزینه‌های بیشتر"
              >
                <MoreHorizontal size={16} />
              </Button>
              <Button>ویرایش سند</Button>
            </div>
          </div>

          <Card className="p-8">
            <article className="prose-fa max-w-none space-y-4 leading-8">
              <p className="text-[var(--muted-foreground)]">{doc.excerpt}</p>

              <h2 className="text-lg font-bold">۱. هدف و دامنه کاربرد</h2>
              <p>
                این سند به‌عنوان مرجع رسمی واحد {doc.spaceName} تدوین شده و کلیه
                پرسنل مرتبط موظف به رعایت الزامات مندرج در آن هستند. هرگونه
                تغییر در این رویه باید پس از تأیید مدیر واحد مربوطه و ثبت در
                تاریخچه نسخه‌ها اعمال شود.
              </p>

              <h2 className="text-lg font-bold">۲. تعاریف و اصطلاحات</h2>
              <ul className="list-disc pr-6 space-y-1">
                <li>سند فعال: آخرین نسخه منتشرشده و معتبر برای استناد</li>
                <li>
                  بازبین: فردی که مسئولیت تأیید محتوایی سند را برعهده دارد
                </li>
                <li>
                  ذی‌نفعان: تیم‌ها و افرادی که این رویه بر فعالیت آن‌ها اثرگذار
                  است
                </li>
              </ul>

              <h2 className="text-lg font-bold">۳. شرح رویه</h2>
              <p>
                مراحل اجرای این رویه به ترتیب زیر است. رعایت توالی مراحل برای
                اطمینان از انطباق با استانداردهای سازمانی الزامی است و در صورت
                بروز استثنا، باید موضوع به کمیته راهبری دانش گزارش شود.
              </p>

              <div className="rounded-[var(--radius-md)] border border-[var(--color-info-100)] bg-[var(--color-info-100)] p-4 text-sm text-[var(--color-info-500)]">
                نکته: نسخه‌های پیشین این سند در بخش «تاریخچه نسخه‌ها» قابل
                مشاهده و مقایسه هستند.
              </div>

              <h2 className="text-lg font-bold">۴. مسئولیت‌ها</h2>
              <p>
                مسئولیت اجرای این سند بر عهده مدیر واحد {doc.spaceName} و نظارت
                بر حسن اجرای آن بر عهده مدیریت ارشد سازمان است.
              </p>
            </article>
          </Card>

          {/* AI Assist */}
          <Card className="mt-4 flex items-center gap-3 border-[var(--color-gold-200)] bg-[var(--color-gold-50)] p-4">
            <div className="flex size-9 items-center justify-center rounded-full bg-[var(--color-gold-400)] text-white">
              <Sparkles size={16} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">دستیار هوش مصنوعی کسرا</p>
              <p className="text-xs text-[var(--muted-foreground)]">
                خلاصه‌سازی، ترجمه یا استخراج نکات کلیدی این سند
              </p>
            </div>
            <Button variant="outline" size="sm">
              خلاصه کن
            </Button>
            <Button variant="outline" size="sm">
              ترجمه
            </Button>
          </Card>
        </div>

        {/* Metadata sidebar */}
        <aside className="hidden w-80 shrink-0 space-y-4 xl:block">
          <Card className="p-4">
            <p className="mb-3 text-xs font-semibold text-[var(--muted-foreground)]">
              اطلاعات سند
            </p>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2.5">
                <Avatar className="size-7">
                  <AvatarFallback className="text-[11px]">
                    {doc.author.fullName.slice(0, 1)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{doc.author.fullName}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    {roleLabelsFa[doc.author.role]} · نویسنده
                  </p>
                </div>
              </div>
              <Row
                label="آخرین به‌روزرسانی"
                value={formatRelativeFa(doc.updatedAt)}
              />
              <Row label="فضای دانش" value={doc.spaceName} />
              <Row
                label="بازدید"
                value={
                  <span className="flex items-center gap-1 tabular-fa">
                    <Eye size={13} /> {formatNumberFa(doc.viewCount)}
                  </span>
                }
              />
            </div>
          </Card>

          <Card className="p-4">
            <button className="flex w-full items-center justify-between text-sm font-medium">
              <span className="flex items-center gap-2">
                <History size={15} /> تاریخچه نسخه‌ها
              </span>
              <span className="text-xs text-[var(--muted-foreground)] tabular-fa">
                ۵ نسخه
              </span>
            </button>
          </Card>

          <Card className="p-4">
            <button className="flex w-full items-center justify-between text-sm font-medium">
              <span className="flex items-center gap-2">
                <MessageSquare size={15} /> نظرات
              </span>
              <span className="text-xs text-[var(--muted-foreground)] tabular-fa">
                ۳ نظر
              </span>
            </button>
          </Card>

          <Card className="p-4">
            <p className="mb-3 text-xs font-semibold text-[var(--muted-foreground)]">
              اسناد مرتبط
            </p>
            <ul className="space-y-2">
              {documents
                .filter((d) => d.spaceId === doc.spaceId && d.id !== doc.id)
                .slice(0, 3)
                .map((d) => (
                  <li
                    key={d.id}
                    className="truncate text-sm text-[var(--color-ink-700)] hover:underline"
                  >
                    <a href={`/documents/${d.id}`}>{d.title}</a>
                  </li>
                ))}
            </ul>
          </Card>
        </aside>
      </main>
    </>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[var(--muted-foreground)]">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
