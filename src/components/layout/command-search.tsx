"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  FileText,
  ArrowLeft,
  LayoutDashboard,
  Library,
  Star,
  Clock,
  Users,
  BarChart3,
  Settings,
  Plus,
  Loader2,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { SpaceIconBadge } from "@/components/ui/space-icon";
import { DocumentStatusLabel } from "@/components/ui/status-indicator";
import { useKnowledgeStore } from "@/store/knowledge-store";
import { apiClient } from "@/lib/api-client";
import type { KDocument, KSpace } from "@/types/knowledge";

const quickNavItems = [
  { href: "/dashboard", label: "داشبورد", icon: LayoutDashboard },
  { href: "/knowledge-base", label: "پایگاه دانش", icon: Library },
  { href: "/favorites", label: "علاقه‌مندی‌ها", icon: Star },
  { href: "/recent", label: "اخیر مشاهده‌شده", icon: Clock },
  { href: "/users", label: "کاربران و تیم‌ها", icon: Users },
  { href: "/analytics", label: "تحلیل و گزارش", icon: BarChart3 },
  { href: "/settings", label: "تنظیمات سازمان", icon: Settings },
];

export function CommandSearchDialog() {
  const router = useRouter();
  const open = useKnowledgeStore((s) => s.commandOpen);
  const setOpen = useKnowledgeStore((s) => s.setCommandOpen);
  const openCreateDocModal = useKnowledgeStore((s) => s.openCreateDocModal);
  const storeDocs = useKnowledgeStore((s) => s.documents);
  const storeSpaces = useKnowledgeStore((s) => s.spaces);

  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [serverDocs, setServerDocs] = useState<KDocument[] | null>(null);
  const [serverSpaces, setServerSpaces] = useState<KSpace[] | null>(null);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setServerDocs(null);
      setServerSpaces(null);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setSearching(true);
      try {
        const res = await apiClient.search(query.trim(), 6);
        if (!cancelled) {
          setServerDocs(res.documents);
          setServerSpaces(res.spaces);
        }
      } catch {
        if (!cancelled) {
          setServerDocs(null);
          setServerSpaces(null);
        }
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 160);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [open, query]);

  const normalized = query.trim().toLowerCase();

  const matchedDocs = serverDocs ?? storeDocs.slice(0, 5);
  const matchedSpaces = serverSpaces ?? storeSpaces.slice(0, 4);

  const matchedNav = useMemo(() => {
    if (!normalized) return quickNavItems.slice(0, 4);
    return quickNavItems.filter((item) =>
      item.label.toLowerCase().includes(normalized)
    );
  }, [normalized]);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent hideClose className="max-w-xl overflow-hidden p-0">
        <DialogTitle className="sr-only">
          جست‌وجوی سراسری در کسرا دانش
        </DialogTitle>

        <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3.5">
          {searching ? (
            <Loader2
              size={18}
              className="shrink-0 animate-spin text-[var(--primary)]"
            />
          ) : (
            <Search
              size={18}
              className="shrink-0 text-[var(--muted-foreground)]"
            />
          )}
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جست‌وجوی سمت سرور در متن اسناد، برچسب‌ها و فضاها..."
            className="w-full bg-transparent text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none"
          />
          <kbd className="rounded border border-[var(--border)] bg-[var(--muted)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--muted-foreground)]">
            ESC
          </kbd>
        </div>

        <div className="max-h-[60vh] space-y-4 overflow-y-auto p-3">
          {/* Quick action */}
          <div>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openCreateDocModal();
              }}
              className="flex w-full items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium text-[var(--primary)] transition-colors hover:bg-[var(--muted)]"
            >
              <Plus size={16} />
              <span>ایجاد سند جدید در پایگاه دانش</span>
            </button>
          </div>

          {/* Documents */}
          {matchedDocs.length > 0 && (
            <div>
              <p className="px-3 pb-1.5 text-xs font-medium text-[var(--muted-foreground)]">
                اسناد ({matchedDocs.length})
              </p>
              <div className="space-y-0.5">
                {matchedDocs.map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => go(`/documents/${doc.id}`)}
                    className="flex w-full items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2.5 text-right transition-colors hover:bg-[var(--muted)]"
                  >
                    <FileText
                      size={16}
                      className="shrink-0 text-[var(--muted-foreground)]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[var(--foreground)]">
                        {doc.title}
                      </p>
                      <p className="mt-0.5 flex items-center gap-2 truncate text-xs text-[var(--muted-foreground)]">
                        <span>{doc.spaceName}</span>
                        <span aria-hidden="true">·</span>
                        <DocumentStatusLabel status={doc.status} />
                      </p>
                    </div>
                    <ArrowLeft
                      size={14}
                      className="shrink-0 text-[var(--muted-foreground)]"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Spaces */}
          {matchedSpaces.length > 0 && (
            <div>
              <p className="px-3 pb-1.5 text-xs font-medium text-[var(--muted-foreground)]">
                فضاهای دانش
              </p>
              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                {matchedSpaces.map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => go(`/knowledge-base/${sp.id}`)}
                    className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 text-right transition-colors hover:bg-[var(--muted)]"
                  >
                    <SpaceIconBadge icon={sp.icon} color={sp.color} size="sm" />
                    <span className="truncate text-sm font-medium text-[var(--foreground)]">
                      {sp.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quick Navigation */}
          {matchedNav.length > 0 && (
            <div>
              <p className="px-3 pb-1.5 text-xs font-medium text-[var(--muted-foreground)]">
                دسترسی سریع صفحات
              </p>
              <div className="space-y-0.5">
                {matchedNav.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => go(item.href)}
                      className="flex w-full items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 text-sm text-[var(--foreground)] transition-colors hover:bg-[var(--muted)]"
                    >
                      <Icon
                        size={15}
                        className="text-[var(--muted-foreground)]"
                      />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {!searching &&
            matchedDocs.length === 0 &&
            matchedSpaces.length === 0 &&
            matchedNav.length === 0 && (
              <div className="py-10 text-center text-sm text-[var(--muted-foreground)]">
                نتیجه‌ای برای «{query}» در سرور یافت نشد.
              </div>
            )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
