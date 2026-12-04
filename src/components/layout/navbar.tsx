"use client";

import { Search, Bell, Plus, Command } from "lucide-react";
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
import { currentUser, roleLabelsFa } from "@/data/mock-data";

export function Navbar({ breadcrumb }: { breadcrumb?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-(--border) bg-(--background)/85 px-6 backdrop-blur">
      <div className="min-w-0 flex-1">{breadcrumb}</div>

      <button
        className="flex w-72 items-center gap-2 rounded-md border border-(--border) bg-(--card) px-3 py-2 text-sm text-(--muted-foreground) transition-colors hover:border-(--ring)"
        aria-label="جست‌وجوی سراسری"
      >
        <Search size={16} />
        <span className="flex-1 text-right">جست‌وجو در دانش سازمان...</span>
        <kbd className="flex items-center gap-0.5 rounded border border-(--border) px-1.5 py-0.5 text-[10px]">
          <Command size={10} />K
        </kbd>
      </button>

      <Button size="sm" className="gap-1.5">
        <Plus size={16} />
        سند جدید
      </Button>

      <button
        className="relative flex size-10 items-center justify-center rounded-md text-(--muted-foreground) hover:bg-(--muted)"
        aria-label="اعلان‌ها"
      >
        <Bell size={18} />
        <span className="absolute left-2 top-2 size-2 rounded-full bg-danger-500" />
      </button>

      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center gap-2 rounded-md p-1 pl-2 hover:bg-(--muted)">
          <Avatar>
            <AvatarFallback>{currentUser.fullName.slice(0, 1)}</AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>
            <p className="font-semibold text-(--foreground)">
              {currentUser.fullName}
            </p>
            <p className="text-[11px]">
              {roleLabelsFa[currentUser.role]} · {currentUser.department}
            </p>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem>پروفایل من</DropdownMenuItem>
          <DropdownMenuItem>تنظیمات حساب</DropdownMenuItem>
          <DropdownMenuItem>راهنما و پشتیبانی</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-danger-500">
            خروج از حساب
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
