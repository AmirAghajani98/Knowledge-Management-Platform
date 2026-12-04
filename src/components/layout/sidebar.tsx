"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Library,
  Star,
  Clock,
  Archive,
  Users,
  BarChart3,
  Settings,
  Sparkles,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { spaces } from "@/data/mock-data";

const primaryNav = [
  { href: "/dashboard", label: "داشبورد", icon: LayoutDashboard },
  { href: "/knowledge-base", label: "پایگاه دانش", icon: Library },
  { href: "/favorites", label: "علاقه‌مندی‌ها", icon: Star },
  { href: "/recent", label: "اخیر مشاهده‌شده", icon: Clock },
  { href: "/archive", label: "بایگانی", icon: Archive },
];

const orgNav = [
  { href: "/users", label: "کاربران و تیم‌ها", icon: Users },
  { href: "/analytics", label: "تحلیل و گزارش", icon: BarChart3 },
  { href: "/settings", label: "تنظیمات", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-72 shrink-0 flex-col border-l border-[var(--sidebar-border)] bg-[var(--sidebar)] lg:flex">
      <div className="flex h-16 items-center gap-2.5 border-b border-[var(--sidebar-border)] px-5">
        <div className="flex size-8 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-ink-700)] text-white">
          <Sparkles size={16} />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-bold">کسرا دانش</p>
          <p className="text-[11px] text-[var(--muted-foreground)]">
            شرکت فناوری آریان
          </p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <SectionLabel>منوی اصلی</SectionLabel>
        <ul className="space-y-0.5">
          {primaryNav.map((item) => (
            <NavItem
              key={item.href}
              item={item}
              active={pathname === item.href}
            />
          ))}
        </ul>

        <div className="mt-6 flex items-center justify-between px-2">
          <SectionLabel>فضاهای دانش</SectionLabel>
          <ChevronDown size={14} className="text-[var(--muted-foreground)]" />
        </div>
        <ul className="space-y-0.5">
          {spaces.map((space) => (
            <li key={space.id}>
              <Link
                href={`/knowledge-base/${space.id}`}
                className={cn(
                  "flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm transition-colors hover:bg-[var(--muted)]",
                  pathname === `/knowledge-base/${space.id}`
                    ? "bg-[var(--muted)] font-medium text-[var(--foreground)]"
                    : "text-[var(--muted-foreground)]",
                )}
              >
                <span className="text-base leading-none">{space.icon}</span>
                <span className="flex-1 truncate">{space.name}</span>
                <span className="text-[11px] tabular-fa text-[var(--muted-foreground)]">
                  {space.documentCount}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-6">
          <SectionLabel>سازمان</SectionLabel>
        </div>
        <ul className="space-y-0.5">
          {orgNav.map((item) => (
            <NavItem
              key={item.href}
              item={item}
              active={pathname === item.href}
            />
          ))}
        </ul>
      </nav>

      <div className="border-t border-[var(--sidebar-border)] p-3">
        <div className="flex items-center gap-2 rounded-[var(--radius-md)] bg-[var(--muted)] px-3 py-2.5 text-xs text-[var(--muted-foreground)]">
          <div className="size-2 rounded-full bg-[var(--color-success-500)]" />
          فضای ذخیره‌سازی: ۶۴٪ استفاده‌شده
        </div>
      </div>
    </aside>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
      {children}
    </p>
  );
}

function NavItem({
  item,
  active,
}: {
  item: { href: string; label: string; icon: React.ElementType };
  active: boolean;
}) {
  const Icon = item.icon;
  return (
    <li>
      <Link
        href={item.href}
        className={cn(
          "flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm font-medium transition-colors",
          active
            ? "bg-[var(--color-ink-700)] text-white shadow-[var(--shadow-elev)]"
            : "text-[var(--foreground)] hover:bg-[var(--muted)]",
        )}
      >
        <Icon size={17} />
        {item.label}
      </Link>
    </li>
  );
}
