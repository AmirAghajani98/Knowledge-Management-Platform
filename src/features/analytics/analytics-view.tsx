"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Eye, FileText, Users, Clock, Download, RefreshCw } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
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
import { StatCard } from "@/features/dashboard/stat-card";
import { DocumentStatusLabel } from "@/components/ui/status-indicator";
import { useKnowledgeStore } from "@/store/knowledge-store";
import { apiClient, type AnalyticsApiResponse } from "@/lib/api-client";
import { cn, formatNumberFa, formatRelativeFa } from "@/lib/utils";

const STATUS_COLORS = ["#2e7d5b", "#c89b4a", "#5779a0", "#837c70"];

export function AnalyticsView() {
  const pushToast = useKnowledgeStore((s) => s.pushToast);
  const clientNowMs = useKnowledgeStore((s) => s.clientNowMs);

  const [range, setRange] = useState<3 | 6 | 8>(8);
  const [data, setData] = useState<AnalyticsApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async (selectedRange: 3 | 6 | 8) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.getAnalytics(selectedRange);
      setData(res);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "خطا در محاسبه آمار از سرور"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics(range);
  }, [range, loadAnalytics]);

  const handleExportCsv = () => {
    if (!data) return;
    const header = "ماه,بازدید,اسناد جدید,مشارکت کنندگان فعال";
    const rows = data.chartSeries.map(
      (r) => `${r.month},${r.views},${r.docsCreated},${r.activeContributors}`
    );
    const csv = "\uFEFF" + [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kasra-analytics-${range}m.csv`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({
      title: "گزارش CSV آماده دانلود شد",
      variant: "success",
    });
  };

  return (
    <PageTransition className="space-y-6 p-4 sm:p-6">
      {/* Header & Range selector */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--foreground)] sm:text-2xl">
            تحلیل و گزارش‌گیری دانش
          </h1>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            محاسبه زنده شاخص‌های مطالعه، رشد مستندات و مشارکت واحدها از سرور
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 rounded-[var(--radius-sm)] bg-[var(--muted)] p-1">
            {(
              [
                { value: 3, label: "۳ ماه اخیر" },
                { value: 6, label: "۶ ماه اخیر" },
                { value: 8, label: "امسال" },
              ] as const
            ).map((opt) => {
              const isActive = range === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setRange(opt.value)}
                  className={cn(
                    "relative rounded-[6px] px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap",
                    isActive
                      ? "text-[var(--foreground)]"
                      : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="analytics-range-pill"
                      transition={{ type: "spring", stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-[6px] bg-[var(--card)] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>

          <Button
            variant="outline"
            size="sm"
            className="h-9 gap-1.5"
            disabled={!data}
            onClick={handleExportCsv}
          >
            <Download size={14} />
            خروجی CSV
          </Button>
        </div>
      </div>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--color-danger-500)]/30 bg-[var(--color-danger-100)]/70 px-4 py-3 text-sm text-[var(--color-danger-500)]">
          <span>{error}</span>
          <Button
            size="sm"
            variant="outline"
            className="gap-1.5"
            onClick={() => void loadAnalytics(range)}
          >
            <RefreshCw size={13} />
            تلاش مجدد
          </Button>
        </div>
      )}

      {/* KPI Strip */}
      {loading && !data ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : data ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="مجموع بازدید در بازه"
              value={data.kpis.periodViews}
              delta="۱۴.۸٪"
              trend="up"
              icon={Eye}
            />
            <StatCard
              label="اسناد تدوین‌شده در بازه"
              value={data.kpis.periodDocs}
              delta="۹.۳٪"
              trend="up"
              icon={FileText}
            />
            <StatCard
              label="میانگین مشارکت‌کنندگان ماهانه"
              value={data.kpis.avgContributors}
              delta="۶.۱٪"
              trend="up"
              icon={Users}
            />
            <StatCard
              label="میانگین زمان مطالعه هر سند"
              value={data.kpis.avgReadTime}
              suffix=" دقیقه"
              delta="۴.۲٪"
              trend="up"
              icon={Clock}
            />
          </div>

          {/* Primary Charts */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <CardHeader>
                <CardTitle>روند بازدید ماهانه از پایگاه دانش</CardTitle>
                <CardDescription>
                  مقایسه رشد مطالعه مستندات در بازه انتخاب‌شده
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-72 w-full" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={data.chartSeries}
                      margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="viewsFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#1f3a5f" stopOpacity={0.32} />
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
                        width={40}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          borderColor: "var(--border)",
                          borderRadius: "10px",
                          fontSize: "12px",
                          direction: "rtl",
                        }}
                        formatter={(v: number) => [
                          `${formatNumberFa(v)} بازدید`,
                          "بازدید",
                        ]}
                      />
                      <Area
                        type="monotone"
                        dataKey="views"
                        stroke="#1f3a5f"
                        strokeWidth={2.3}
                        fill="url(#viewsFill)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>توزیع وضعیت اسناد</CardTitle>
                <CardDescription>سهم هر مرحله از چرخه حیات سند</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-56 w-full" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.statusPieData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={56}
                        outerRadius={84}
                        paddingAngle={3}
                      >
                        {data.statusPieData.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={STATUS_COLORS[idx % STATUS_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          borderColor: "var(--border)",
                          borderRadius: "10px",
                          fontSize: "12px",
                          direction: "rtl",
                        }}
                        formatter={(v: number) => [
                          `${formatNumberFa(v)} سند`,
                          "تعداد",
                        ]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                  {data.statusPieData.map((item, idx) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between rounded-[var(--radius-sm)] bg-[var(--muted)]/60 px-2.5 py-1.5"
                    >
                      <span className="flex items-center gap-1.5">
                        <span
                          className="size-2.5 rounded-xs"
                          style={{
                            backgroundColor:
                              STATUS_COLORS[idx % STATUS_COLORS.length],
                          }}
                        />
                        {item.name}
                      </span>
                      <span className="font-semibold tabular-fa">
                        {formatNumberFa(item.value)}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Space Distribution & Top Docs */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>تعداد اسناد به تفکیک فضای دانش</CardTitle>
                <CardDescription>
                  تراکم مستندات در واحدهای مختلف سازمان
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 w-full" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.spaceBarData}
                      margin={{ top: 8, right: 10, left: 0, bottom: 20 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="var(--border)"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                        axisLine={false}
                        tickLine={false}
                        interval={0}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                        axisLine={false}
                        tickLine={false}
                        width={36}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          borderColor: "var(--border)",
                          borderRadius: "10px",
                          fontSize: "12px",
                          direction: "rtl",
                        }}
                        formatter={(v: number) => [
                          `${formatNumberFa(v)} سند`,
                          "تعداد اسناد",
                        ]}
                      />
                      <Bar
                        dataKey="documents"
                        fill="#c89b4a"
                        radius={[6, 6, 0, 0]}
                        maxBarSize={38}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="overflow-hidden">
              <CardHeader className="border-b border-[var(--border)] pb-4">
                <CardTitle>پربازدیدترین مستندات سازمان</CardTitle>
                <CardDescription>
                  اسنادی که بیشترین مراجعه را توسط کارکنان داشته‌اند
                </CardDescription>
              </CardHeader>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-right text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border)] bg-[var(--muted)]/40 text-xs text-[var(--muted-foreground)]">
                      <th className="px-4 py-2.5 font-medium">عنوان سند</th>
                      <th className="px-4 py-2.5 font-medium">وضعیت</th>
                      <th className="px-4 py-2.5 font-medium">بازدید</th>
                      <th className="px-4 py-2.5 font-medium">به‌روزرسانی</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {data.topDocs.map((doc) => (
                      <tr
                        key={doc.id}
                        className="transition-colors hover:bg-[var(--muted)]/40"
                      >
                        <td className="max-w-[230px] px-4 py-3">
                          <Link
                            href={`/documents/${doc.id}`}
                            className="block truncate font-medium text-[var(--foreground)] hover:text-[var(--primary)] hover:underline"
                          >
                            {doc.title}
                          </Link>
                          <span className="text-xs text-[var(--muted-foreground)]">
                            {doc.spaceName}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <DocumentStatusLabel status={doc.status} />
                        </td>
                        <td className="px-4 py-3 font-semibold tabular-fa">
                          {formatNumberFa(doc.viewCount)}
                        </td>
                        <td className="px-4 py-3 text-xs text-[var(--muted-foreground)]">
                          {formatRelativeFa(doc.updatedAt, clientNowMs)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </>
      ) : null}
    </PageTransition>
  );
}
