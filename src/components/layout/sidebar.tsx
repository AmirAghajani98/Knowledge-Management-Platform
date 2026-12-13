"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  LayoutDashboard,
  Library,
  Star,
  Clock,
  Archive,
  Users,
  BarChart3,
  Settings,
  BookMarked,
  ChevronDown,
  X,
} from "lucide-react";
import { cn, formatNumberFa } from "@/lib/utils";
import { useKnowledgeStore } from "@/store/knowledge-store";
import { SpaceIconBadge } from "@/components/ui/space-icon";

const NAV_SPRING = {
  type: "spring",
  stiffness: 420,
  damping: 34,
  mass: 0.8,
} as const;

export function Sidebar() {
  const pathname = usePathname();
  const spaces = useKnowledgeStore((s) => s.spaces);
  const documents = useKnowledgeStore((s) => s.documents);
  const orgSettings = useKnowledgeStore((s) => s.orgSettings);
  const mobileOpen = useKnowledgeStore((s) => s.mobileSidebarOpen);
  const setMobileOpen = useKnowledgeStore((s) => s.setMobileSidebarOpen);
  const [spacesExpanded, setSpacesExpanded] = useState(true);

  const favoritesCount = documents.filter((d) => d.isFavorite).length;
  const archivedCount = documents.filter((d) => d.status === "ARCHIVED").length;

  const primaryNav = [
    { href: "/dashboard", label: "داشبورد", icon: LayoutDashboard },
    { href: "/knowledge-base", label: "پایگاه دانش", icon: Library },
    {
      href: "/favorites",
      label: "علاقه‌مندی‌ها",
      icon: Star,
      count: favoritesCount,
    },
    { href: "/recent", label: "اخیر مشاهده‌شده", icon: Clock },
    {
      href: "/archive",
      label: "بایگانی",
      icon: Archive,
      count: archivedCount,
    },
  ];

  const orgNav = [
    { href: "/users", label: "کاربران و تیم‌ها", icon: Users },
    { href: "/analytics", label: "تحلیل و گزارش", icon: BarChart3 },
    { href: "/settings", label: "تنظیمات", icon: Settings },
  ];

  const renderContent = (scope: "desktop" | "mobile") => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-[var(--sidebar-border)] px-5">
        <Link
          href="/dashboard"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5"
        >
          <div className="flex size-8 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-ink-700)] text-white transition-transform duration-150 hover:scale-[1.03] dark:bg-[var(--primary)] dark:text-[var(--primary-foreground)]">
            <BookMarked size={16} strokeWidth={2} />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold text-[var(--foreground)]">
              کسرا دانش
            </p>
            <p className="max-w-[150px] truncate text-[11px] text-[var(--muted-foreground)]">
              {orgSettings.orgName}
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="بستن منو"
          className="flex size-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--muted-foreground)] transition-colors hover:bg-[var(--muted)] lg:hidden"
        >
          <X size={16} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <SectionLabel>منوی اصلی</SectionLabel>
        <ul className="space-y-0.5">
          {primaryNav.map((item) => (
            <NavItem
              key={item.href}
              item={item}
              layoutId={`kasra-nav-active-${scope}`}
              active={
                pathname === item.href ||
                (item.href === "/knowledge-base" && pathname === "/knowledge-base")
              }
              onNavigate={() => setMobileOpen(false)}
            />
          ))}
        </ul>

        <button
          type="button"
          onClick={() => setSpacesExpanded((v) => !v)}
          className="mt-6 flex w-full items-center justify-between px-2.5 pb-1.5 text-[11px] font-semibold text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
        >
          <span>فضاهای دانش</span>
          <motion.span
            animate={{ rotate: spacesExpanded ? 180 : 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex"
          >
            <ChevronDown size={13} />
          </motion.span>
        </button>

        <AnimatePresence initial={false}>
          {spacesExpanded && (
            <motion.ul
              key="spaces-list"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-0.5 overflow-hidden"
            >
              {spaces.map((space) => {
                const active = pathname === `/knowledge-base/${space.id}`;
                return (
                  <li key={space.id}>
                    <Link
                      href={`/knowledge-base/${space.id}`}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "relative flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm transition-colors hover:bg-[var(--muted)]/80",
                        active
                          ? "font-semibold text-[var(--foreground)]"
                          : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId={`kasra-space-active-${scope}`}
                          transition={NAV_SPRING}
                          className="absolute inset-0 rounded-[var(--radius-sm)] bg-[var(--muted)]"
                        />
                      )}
                      <span className="relative z-10 flex min-w-0 flex-1 items-center gap-2.5">
                        <SpaceIconBadge
                          icon={space.icon}
                          color={space.color}
                          size="sm"
                          className="size-6 rounded-[6px]"
                        />
                        <span className="flex-1 truncate">{space.name}</span>
                        <span className="text-[11px] tabular-fa text-[var(--muted-foreground)]">
                          {formatNumberFa(space.documentCount)}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </motion.ul>
          )}
        </AnimatePresence>

        <div className="mt-6">
          <SectionLabel>مدیریت سازمان</SectionLabel>
        </div>
        <ul className="space-y-0.5">
          {orgNav.map((item) => (
            <NavItem
              key={item.href}
              item={item}
              layoutId={`kasra-nav-active-${scope}`}
              active={pathname === item.href}
              onNavigate={() => setMobileOpen(false)}
            />
          ))}
        </ul>
      </nav>

      <div className="border-t border-[var(--sidebar-border)] p-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--muted-foreground)]">
              فضای ذخیره‌سازی اسناد
            </span>
            <span className="font-medium tabular-fa text-[var(--foreground)]">
              ۶۴٪
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--muted)]">
            <div className="h-full w-[64%] rounded-full bg-[var(--primary)] transition-all duration-300" />
          </div>
          <p className="text-[11px] tabular-fa text-[var(--muted-foreground)]">
            ۶.۴ گیگابایت از ۱۰ گیگابایت مصرف شده
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-68 shrink-0 flex-col border-l border-[var(--sidebar-border)] bg-[var(--sidebar)] lg:flex">
        {renderContent("desktop")}
      </aside>

      {/* Animated Mobile drawer (RTL right-edge glide) */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              key="mobile-sidebar-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              key="mobile-sidebar-panel"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-l border-[var(--sidebar-border)] bg-[var(--sidebar)] shadow-xl"
            >
              {renderContent("mobile")}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-2.5 pb-1.5 text-[11px] font-semibold text-[var(--muted-foreground)]">
      {children}
    </p>
  );
}

function NavItem({
  item,
  active,
  layoutId,
  onNavigate,
}: {
  item: {
    href: string;
    label: string;
    icon: React.ElementType;
    count?: number;
  };
  active: boolean;
  layoutId: string;
  onNavigate: () => void;
}) {
  const Icon = item.icon;
  return (
    <li>
      <Link
        href={item.href}
        onClick={onNavigate}
        className={cn(
          "relative flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm font-medium transition-colors whitespace-nowrap",
          active
            ? "text-[var(--primary-foreground)]"
            : "text-[var(--foreground)] hover:bg-[var(--muted)]"
        )}
      >
        {active && (
          <motion.span
            layoutId={layoutId}
            transition={NAV_SPRING}
            className="absolute inset-0 rounded-[var(--radius-sm)] bg-[var(--primary)]"
          />
        )}
        <span className="relative z-10 flex min-w-0 flex-1 items-center gap-2.5">
          <Icon size={16} strokeWidth={1.85} className="shrink-0" />
          <span className="flex-1 truncate">{item.label}</span>
          {typeof item.count === "number" && item.count > 0 && (
            <span
              className={cn(
                "text-[11px] tabular-fa transition-colors",
                active
                  ? "text-[var(--primary-foreground)]/80"
                  : "text-[var(--muted-foreground)]"
              )}
            >
              {formatNumberFa(item.count)}
            </span>
          )}
        </span>
      </Link>
    </li>
  );
}
