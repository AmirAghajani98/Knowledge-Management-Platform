import Link from "next/link";
import { ArrowLeft, Users, FileText } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { Card } from "@/components/ui/card";
import { spaces } from "@/data/mock-data";
import { formatNumberFa } from "@/lib/utils";

export const metadata = { title: "پایگاه دانش" };

const colorMap: Record<string, string> = {
  ink: "bg-[var(--color-ink-50)] text-[var(--color-ink-700)]",
  gold: "bg-[var(--color-gold-50)] text-[var(--color-gold-700)]",
  success: "bg-[var(--color-success-100)] text-[var(--color-success-500)]",
  info: "bg-[var(--color-info-100)] text-[var(--color-info-500)]",
  warning: "bg-[var(--color-warning-100)] text-[var(--color-warning-500)]",
  danger: "bg-[var(--color-danger-100)] text-[var(--color-danger-500)]",
};

export default function KnowledgeBasePage() {
  return (
    <>
      <Navbar breadcrumb={<Breadcrumb items={[{ label: "پایگاه دانش" }]} />} />
      <main className="flex-1 p-6">
        <div className="mb-6">
          <h1 className="text-xl font-bold">پایگاه دانش سازمان</h1>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            {spaces.length} فضای دانش ·{" "}
            {formatNumberFa(spaces.reduce((s, x) => s + x.documentCount, 0))}{" "}
            سند
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {spaces.map((space) => (
            <Link key={space.id} href={`/knowledge-base/${space.id}`}>
              <Card className="group flex h-full flex-col p-5 transition-shadow hover:shadow-[var(--shadow-soft-lg)]">
                <div className="flex items-start justify-between">
                  <span
                    className={`flex size-11 items-center justify-center rounded-[var(--radius-md)] text-xl ${colorMap[space.color]}`}
                  >
                    {space.icon}
                  </span>
                  <ArrowLeft
                    size={16}
                    className="mt-2 -translate-x-1 text-[var(--muted-foreground)] opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100"
                  />
                </div>
                <h3 className="mt-3.5 font-semibold group-hover:text-[var(--color-ink-700)]">
                  {space.name}
                </h3>
                <p className="mt-1.5 flex-1 text-sm text-[var(--muted-foreground)]">
                  {space.description}
                </p>
                <div className="mt-4 flex items-center gap-4 border-t border-[var(--border)] pt-3 text-xs text-[var(--muted-foreground)]">
                  <span className="flex items-center gap-1.5 tabular-fa">
                    <FileText size={13} /> {formatNumberFa(space.documentCount)}{" "}
                    سند
                  </span>
                  <span className="flex items-center gap-1.5 tabular-fa">
                    <Users size={13} /> {formatNumberFa(space.memberCount)} عضو
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </main>
    </>
  );
}
