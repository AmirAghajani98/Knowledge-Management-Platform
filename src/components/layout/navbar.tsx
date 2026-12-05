"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import {
  Search,
  Bell,
  Plus,
  Command,
  Menu,
  Sun,
  Moon,
  CheckCheck,
  User,
  Settings,
  LogOut,
  LogIn,
  HelpCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { roleLabelsFa } from "@/data/mock-data";
import { useKnowledgeStore } from "@/store/knowledge-store";
import { cn, formatNumberFa, formatRelativeFa, getInitialsFa } from "@/lib/utils";

export function Navbar({ breadcrumb }: { breadcrumb?: React.ReactNode }) {
  const router = useRouter();
  const authUser = useKnowledgeStore((s) => s.authUser);
  const theme = useKnowledgeStore((s) => s.theme);
  const toggleTheme = useKnowledgeStore((s) => s.toggleTheme);
  const setCommandOpen = useKnowledgeStore((s) => s.setCommandOpen);
  const setAuthModalOpen = useKnowledgeStore((s) => s.setAuthModalOpen);
  const openCreateDocModal = useKnowledgeStore((s) => s.openCreateDocModal);
  const setMobileSidebarOpen = useKnowledgeStore((s) => s.setMobileSidebarOpen);
  const notifications = useKnowledgeStore((s) => s.notifications);
  const markNotificationRead = useKnowledgeStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useKnowledgeStore(
    (s) => s.markAllNotificationsRead
  );
  const logoutSession = useKnowledgeStore((s) => s.logoutSession);
  const pushToast = useKnowledgeStore((s) => s.pushToast);
  const clientNowMs = useKnowledgeStore((s) => s.clientNowMs);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-[var(--border)] bg-[var(--background)]/90 px-4 backdrop-blur sm:px-6">
      {/* Mobile sidebar toggle */}
      <button
        type="button"
        onClick={() => setMobileSidebarOpen(true)}
        aria-label="باز کردن منوی ناوبری"
        className="flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] lg:hidden"
      >
        <Menu size={19} />
      </button>

      {/* Breadcrumb */}
      <div className="min-w-0 flex-1 truncate">{breadcrumb}</div>

      {/* Global Search Trigger */}
      <button
        type="button"
        onClick={() => setCommandOpen(true)}
        className="hidden h-10 w-64 items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] px-3 text-sm text-[var(--muted-foreground)] transition-colors hover:border-[var(--ring)] md:flex xl:w-72"
        aria-label="جست‌وجوی سراسری"
      >
        <Search size={15} className="shrink-0" />
        <span className="flex-1 truncate text-right">
          جست‌وجو در دانش سازمان...
        </span>
        <kbd className="flex items-center gap-0.5 rounded border border-[var(--border)] bg-[var(--muted)] px-1.5 py-0.5 font-mono text-[10px]">
          <Command size={10} />K
        </kbd>
      </button>

      {/* Mobile Search icon */}
      <button
        type="button"
        onClick={() => setCommandOpen(true)}
        aria-label="جست‌وجوی سراسری"
        className="flex size-10 items-center justify-center rounded-[var(--radius-sm)] text-[var(--muted-foreground)] hover:bg-[var(--muted)] md:hidden"
      >
        <Search size={18} />
      </button>

      {/* Primary Action */}
      <Button
        size="sm"
        className="h-9 gap-1.5 whitespace-nowrap shrink-0"
        onClick={() => openCreateDocModal()}
      >
        <Plus size={15} />
        <span className="hidden sm:inline">سند جدید</span>
      </Button>

      {/* Theme Toggle */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={theme === "dark" ? "تغییر به حالت روشن" : "تغییر به حالت تاریک"}
        className="flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-[var(--muted-foreground)] transition-colors hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
      >
        {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
      </button>

      {/* Notifications Popover */}
      <PopoverPrimitive.Root>
        <PopoverPrimitive.Trigger asChild>
          <button
            type="button"
            className="relative flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-[var(--muted-foreground)] transition-colors hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
            aria-label="اعلان‌ها"
          >
            <Bell size={17} />
            {unreadCount > 0 && (
              <span className="absolute left-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-danger-500)] px-1 text-[10px] font-semibold tabular-fa text-white">
                {formatNumberFa(unreadCount)}
              </span>
            )}
          </button>
        </PopoverPrimitive.Trigger>
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content
            align="end"
            sideOffset={8}
            className="z-50 w-80 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-soft-lg)] sm:w-96"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
              <p className="text-sm font-semibold">اعلان‌ها</p>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={async () => {
                    await markAllNotificationsRead();
                    if (useKnowledgeStore.getState().authUser) {
                      pushToast({ title: "همه اعلان‌ها خوانده شدند" });
                    }
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--primary)] hover:underline"
                >
                  <CheckCheck size={13} />
                  خواندن همه
                </button>
              )}
            </div>
            <div className="max-h-80 divide-y divide-[var(--border)] overflow-y-auto">
              {notifications.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => void markNotificationRead(item.id)}
                  className={cn(
                    "block px-4 py-3 transition-colors hover:bg-[var(--muted)]",
                    !item.read && "bg-[var(--color-ink-50)]/55 dark:bg-[#1a2436]/55"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-[var(--foreground)]">
                      {item.title}
                    </p>
                    {!item.read && (
                      <span className="mt-1 shrink-0 text-[10px] font-semibold text-[var(--primary)]">
                        جدید
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--muted-foreground)]">
                    {item.description}
                  </p>
                  <p className="mt-1.5 text-[11px] text-[var(--muted-foreground)]">
                    {formatRelativeFa(item.createdAt, clientNowMs)}
                  </p>
                </Link>
              ))}
            </div>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>

      {/* Account Dropdown OR Sign In Button */}
      {authUser ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="منوی حساب کاربری"
              className="flex shrink-0 items-center gap-2 rounded-[var(--radius-sm)] p-1 transition-colors hover:bg-[var(--muted)]"
            >
              <Avatar className="size-8">
                <AvatarFallback>{getInitialsFa(authUser.fullName)}</AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <p className="font-semibold text-[var(--foreground)]">
                {authUser.fullName}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">
                {roleLabelsFa[authUser.role]} · {authUser.department}
              </p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => router.push("/settings")}>
              <User size={14} />
              پروفایل من
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => router.push("/settings")}>
              <Settings size={14} />
              تنظیمات سازمان
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setCommandOpen(true)}>
              <HelpCircle size={14} />
              جست‌وجوی سریع (⌘K)
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={async () => {
                await logoutSession();
                pushToast({ title: "از حساب کاربری خارج شدید" });
                router.push("/login");
              }}
              className="text-[var(--color-danger-500)]"
            >
              <LogOut size={14} />
              خروج از حساب
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="h-9 gap-1.5 whitespace-nowrap shrink-0"
          onClick={() => setAuthModalOpen(true)}
        >
          <LogIn size={14} />
          <span>ورود</span>
        </Button>
      )}
    </header>
  );
}
