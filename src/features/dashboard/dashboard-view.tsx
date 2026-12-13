"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  FileText,
  Users,
  Eye,
  CheckCircle2,
  Plus,
  Search,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "motion/react";
import { PageTransition } from "@/components/layout/page-transition";
import { SpaceIconBadge } from "@/components/ui/space-icon";
import { StatCard } from "@/features/dashboard/stat-card";
import { ActivityFeed } from "@/features/dashboard/activity-feed";
import { DocumentRow } from "@/features/documents/document-row";
import { useKnowledgeStore } from "@/store/knowledge-store";
import { apiClient, type DashboardApiResponse } from "@/lib/api-client";
import { cn, formatNumberFa, formatWeekdayDateFa } from "@/lib/utils";
import type { DocumentStatus } from "@/types/knowledge";

export function DashboardView() {
  const authUser = useKnowledgeStore((s) => s.authUser);
  const documents = useKnowledgeStore((s) => s.documents);
  const spaces = useKnowledgeStore((s) => s.spaces);
  const monthlyMetrics = useKnowledgeStore((s) => s.monthlyMetrics);
  const bootstrapError = useKnowledgeStore((s) => s.bootstrapError);
  const bootstrapFromServer = useKnowledgeStore((s) => s.bootstrapFromServer);
  const openCreateDocModal = useKnowledgeStore((s) => s.openCreateDocModal);
  const setCommandOpen = useKnowledgeStore((s) => s.setCommandOpen);
  const clientNowMs = useKnowledgeStore((s) => s.clientNowMs);

  const [docFilter, setDocFilter] = useState<"ALL" | DocumentStatus>("ALL");
  const [serverData, setServerData] = useState<DashboardApiResponse | null>(null);
  const [loadingDocs, setLoadingDocs] = useState(false);

  // Sync live dashboard metrics & filtered recent documents from server JSON API
  useEffect(() => {
    let cancelled = false;
    setLoadingDocs(true);
    apiClient
      .getDashboard(docFilter)
      .then((res) => {
        if (!cancelled) setServerData(res);
      })
      .catch(() => {
        // Fallback smoothly to synced store state
      })
      .finally(() => {
        if (!cancelled) setLoadingDocs(false);
      });
    return () => {
      cancelled = true;
    };
  }, [docFilter, documents.length, spaces.length]);

  const fallbackKpis = useMemo(() => {
    const active = documents.filter((d) => d.status !== "ARCHIVED");
    const pub = active.filter((d) => d.status === "PUBLISHED").length;
    return {
      totalSpaceDocs: spaces.reduce((sum, sp) => sum + sp.documentCount, 0),
      totalViews: documents.reduce((sum, d) => sum + d.viewCount, 0) + 31200,
      activeMembers: 112,
      publishedRatio:
        active.length === 0 ? 0 : Math.round((pub / active.length) * 100),
    };
  }, [documents, spaces]);

  const kpis = serverData?.kpis ?? fallbackKpis;

  const recentDocs = useMemo(() => {
    if (serverData) {
      // Keep live favorite state synchronized with store mutations
      const favMap = new Map(documents.map((d) => [d.id, d.isFavorite]));
      return serverData.recentDocs.map((d) => ({
        ...d,
        isFavorite: favMap.get(d.id) ?? d.isFavorite,
      }));
    }
    return [...documents]
      .filter((d) => d.status !== "ARCHIVED")
      .filter((d) => (docFilter === "ALL" ? true : d.status === docFilter))
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      )
      .slice(0, 6);
  }, [serverData, documents, docFilter]);

  const chartData = serverData?.monthlyMetrics ?? monthlyMetrics;

  const todayFormatted = useMemo(
    () => formatWeekdayDateFa(clientNowMs),
    [clientNowMs]
  );

  return (
    <PageTransition className="space-y-6 p-4 sm:p-6">
      {bootstrapError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--color-danger-500)]/30 bg-[var(--color-danger-100)]/70 px-4 py-3 text-sm text-[var(--color-danger-500)] dark:bg-[#2f1817]/60">
          <span>خطا در دریافت داده‌های تازه از سرور: {bootstrapError}</span>
          <Button
            size="sm"
            variant="outline"
            className="gap-1.5"
            onClick={() => void bootstrapFromServer()}
          >
            <RefreshCw size={13} />
            تلاش مجدد
          </Button>
        </div>
      )}

      {/* Header greeting & primary controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--foreground)] sm:text-2xl">
            {authUser
              ? `خوش آمدید، ${authUser.fullName.split(" ")[0]}`
              : "داشبورد مدیریت دانش"}
          </h1>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            {todayFormatted} · خلاصه زنده وضعیت پایگاه دانش سازمان
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => setCommandOpen(true)}
          >
            <Search size={15} />
            جست‌وجوی سریع
          </Button>
          <Button
            size="sm"
            className="gap-1.5"
            onClick={() => openCreateDocModal()}
          >
            <Plus size={15} />
            ایجاد سند جدید
          </Button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="کل اسناد سازمان"
          value={kpis.totalSpaceDocs}
          delta="۸.۲٪"
          trend="up"
          icon={FileText}
        />
        <StatCard
          label="بازدید ماه جاری"
          value={kpis.totalViews}
          delta="۱۲.۴٪"
          trend="up"
          icon={Eye}
        />
        <StatCard
          label="اعضای فعال پایگاه دانش"
          value={kpis.activeMembers}
          delta="۴.۶٪"
          trend="up"
          icon={Users}
        />
        <StatCard
          label="نرخ اسناد منتشرشده"
          value={kpis.publishedRatio}
          suffix="٪"
          delta="۳.۱٪"
          trend="up"
          icon={CheckCircle2}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {/* Recent Documents with server-side status filter */}
          <Card>
            <CardHeader className="flex flex-col gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>اسناد اخیر سازمان</CardTitle>
                <CardDescription>
                  آخرین مستندات ویرایش یا منتشرشده توسط تیم‌ها
                </CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-1 rounded-[var(--radius-sm)] bg-[var(--muted)] p-1">
                {(
                  [
                    { key: "ALL", label: "همه" },
                    { key: "PUBLISHED", label: "منتشرشده" },
                    { key: "IN_REVIEW", label: "بازبینی" },
                    { key: "DRAFT", label: "پیش‌نویس" },
                  ] as const
                ).map((tab) => {
                  const isActive = docFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setDocFilter(tab.key)}
                      className={cn(
                        "relative rounded-[6px] px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap",
                        isActive
                          ? "text-[var(--foreground)]"
                          : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="dashboard-doc-filter-pill"
                          transition={{
                            type: "spring",
                            stiffness: 460,
                            damping: 34,
                          }}
                          className="absolute inset-0 rounded-[6px] bg-[var(--card)] shadow-xs"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </CardHeader>

            <div className="divide-y divide-[var(--border)]/60 px-2 py-2">
              {loadingDocs && !serverData ? (
                <div className="space-y-2 p-2">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-14 w-full" />
                  ))}
                </div>
              ) : recentDocs.length > 0 ? (
                recentDocs.map((doc) => <DocumentRow key={doc.id} doc={doc} />)
              ) : (
                <p className="py-10 text-center text-sm text-[var(--muted-foreground)]">
                  سندی با این وضعیت وجود ندارد.
                </p>
              )}
            </div>

            <div className="flex justify-end border-t border-[var(--border)] px-5 py-3">
              <Link
                href="/knowledge-base"
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--primary)] hover:underline"
              >
                مشاهده همه فضاها و اسناد
                <ArrowLeft size={13} />
              </Link>
            </div>
          </Card>

          {/* Compact Knowledge Views Trend Chart */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <div>
                <CardTitle>روند مطالعه و بهره‌برداری از دانش</CardTitle>
                <CardDescription>
                  مجموع بازدید ماهانه از اسناد سازمان در ۸ ماه اخیر
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/analytics" className="gap-1">
                  گزارش کامل
                  <ArrowLeft size={13} />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="pt-2">
              <div className="h-56 w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={chartData}
                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="kasraViewsGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1f3a5f" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#1f3a5f" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--border)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v: number) => `${Math.round(v / 1000)}k`}
                      width={38}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        borderColor: "var(--border)",
                        borderRadius: "10px",
                        fontSize: "12px",
                        direction: "rtl",
                      }}
                      formatter={(value: number) => [
                        `${formatNumberFa(value)} بازدید`,
                        "میزان مطالعه",
                      ]}
                    />
                    <Area
                      type="monotone"
                      dataKey="views"
                      stroke="#1f3a5f"
                      strokeWidth={2.2}
                      fillOpacity={1}
                      fill="url(#kasraViewsGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Spaces Quick Access */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle>فضاهای دانش سازمان</CardTitle>
                <CardDescription>
                  دسترسی مستقیم به مخازن مستندات واحدهای مختلف
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/knowledge-base">مدیریت فضاها</Link>
              </Button>
            </CardHeader>
            <div className="grid grid-cols-1 gap-3 px-5 pb-5 sm:grid-cols-2">
              {spaces.map((space) => (
                <Link
                  key={space.id}
                  href={`/knowledge-base/${space.id}`}
                  className="group flex items-center gap-3.5 rounded-[var(--radius-md)] border border-[var(--border)] p-3.5 transition-colors hover:border-[var(--ring)] hover:bg-[var(--muted)]/60"
                >
                  <SpaceIconBadge
                    icon={space.icon}
                    color={space.color}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[var(--foreground)] group-hover:text-[var(--primary)]">
                      {space.name}
                    </p>
                    <p className="mt-0.5 text-xs tabular-fa text-[var(--muted-foreground)]">
                      {formatNumberFa(space.documentCount)} سند ·{" "}
                      {formatNumberFa(space.memberCount)} عضو
                    </p>
                  </div>
                  <ArrowLeft
                    size={14}
                    className="shrink-0 text-[var(--muted-foreground)] opacity-0 transition-opacity group-hover:opacity-100"
                  />
                </Link>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Column: Live Activity Feed */}
        <div className="space-y-6">
          <ActivityFeed limit={8} />
        </div>
      </div>
    </PageTransition>
  );
}
