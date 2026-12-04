import { FileText, Users, Eye, TrendingUp } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/features/dashboard/stat-card";
import { ActivityFeed } from "@/features/dashboard/activity-feed";
import { DocumentRow } from "@/features/documents/document-row";
import { documents, spaces, currentUser } from "@/data/mock-data";
import Link from "next/link";

export const metadata = { title: "داشبورد" };

export default function DashboardPage() {
  const recentDocs = [...documents]
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
    .slice(0, 5);

  return (
    <>
      <Navbar breadcrumb={<Breadcrumb items={[{ label: "داشبورد" }]} />} />

      <main className="flex-1 space-y-6 p-6">
        <div>
          <h1 className="text-xl font-bold">
            صبح بخیر، {currentUser.fullName.split(" ")[0]} 👋
          </h1>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            امروز{" "}
            {new Intl.DateTimeFormat("fa-IR", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            }).format(new Date())}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="کل اسناد سازمان"
            value={2481}
            delta="۸.۲٪"
            trend="up"
            icon={FileText}
          />
          <StatCard
            label="بازدید این ماه"
            value={38420}
            delta="۱۲.۴٪"
            trend="up"
            icon={Eye}
          />
          <StatCard
            label="اعضای فعال"
            value={318}
            delta="۳.۱٪"
            trend="up"
            icon={Users}
          />
          <StatCard
            label="نرخ مشارکت تیم‌ها"
            value={76}
            delta="۱.۵٪"
            trend="down"
            icon={TrendingUp}
          />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardHeader className="flex-row items-center justify-between">
                <div>
                  <CardTitle>اسناد اخیر</CardTitle>
                  <CardDescription>
                    آخرین مستندات به‌روزرسانی‌شده در سازمان
                  </CardDescription>
                </div>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/knowledge-base">مشاهده همه</Link>
                </Button>
              </CardHeader>
              <div className="space-y-0.5 px-3 pb-3">
                {recentDocs.map((doc) => (
                  <DocumentRow key={doc.id} doc={doc} />
                ))}
              </div>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>فضاهای دانش سازمان</CardTitle>
                <CardDescription>
                  دسترسی سریع به بخش‌های مختلف پایگاه دانش
                </CardDescription>
              </CardHeader>
              <div className="grid grid-cols-1 gap-3 px-5 pb-5 sm:grid-cols-2">
                {spaces.map((space) => (
                  <Link
                    key={space.id}
                    href={`/knowledge-base/${space.id}`}
                    className="flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--border)] p-3.5 transition-colors hover:border-[var(--ring)] hover:bg-[var(--muted)]"
                  >
                    <span className="flex size-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--muted)] text-lg">
                      {space.icon}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {space.name}
                      </p>
                      <p className="text-xs text-[var(--muted-foreground)] tabular-fa">
                        {space.documentCount} سند · {space.memberCount} عضو
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </Card>
          </div>

          <ActivityFeed />
        </div>
      </main>
    </>
  );
}
