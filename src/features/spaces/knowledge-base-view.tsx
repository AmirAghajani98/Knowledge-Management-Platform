"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Users, FileText, Plus, Search, FolderPlus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { SpaceIconBadge, spaceIconMap } from "@/components/ui/space-icon";
import { PageTransition } from "@/components/layout/page-transition";
import { useKnowledgeStore } from "@/store/knowledge-store";
import { cn, formatNumberFa } from "@/lib/utils";
import type { KSpace, SpaceIconKey } from "@/types/knowledge";

const iconChoices: SpaceIconKey[] = [
  "server",
  "users",
  "landmark",
  "factory",
  "megaphone",
  "scale",
  "book",
  "shield",
  "code",
  "briefcase",
];

const colorChoices: { key: KSpace["color"]; label: string }[] = [
  { key: "ink", label: "جوهری" },
  { key: "gold", label: "طلایی" },
  { key: "success", label: "سبز" },
  { key: "info", label: "آبی" },
  { key: "warning", label: "کهربایی" },
  { key: "danger", label: "زرشکی" },
];

export function KnowledgeBaseView() {
  const spaces = useKnowledgeStore((s) => s.spaces);
  const createSpace = useKnowledgeStore((s) => s.createSpace);
  const pushToast = useKnowledgeStore((s) => s.pushToast);

  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState<SpaceIconKey>("book");
  const [color, setColor] = useState<KSpace["color"]>("ink");
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);

  const filteredSpaces = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return spaces;
    return spaces.filter(
      (sp) =>
        sp.name.toLowerCase().includes(q) ||
        sp.description.toLowerCase().includes(q) ||
        sp.department.toLowerCase().includes(q)
    );
  }, [spaces, query]);

  const totalDocs = useMemo(
    () => spaces.reduce((sum, x) => sum + x.documentCount, 0),
    [spaces]
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creating) return;
    if (name.trim().length < 2) {
      setError("نام فضای دانش باید حداقل ۲ کاراکتر باشد.");
      return;
    }
    setCreating(true);
    const created = await createSpace({
      name,
      department: department || name,
      description:
        description || "مخزن مستندات، راهنماها و رویه‌های رسمی این واحد.",
      icon,
      color,
    });
    setCreating(false);
    if (!created) return;
    pushToast({
      title: "فضای دانش جدید ایجاد شد",
      description: `فضای «${created.name}» به پایگاه دانش اضافه شد.`,
      variant: "success",
    });
    setModalOpen(false);
    setName("");
    setDepartment("");
    setDescription("");
    setError("");
  };

  return (
    <PageTransition className="space-y-6 p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--foreground)] sm:text-2xl">
            پایگاه دانش سازمان
          </h1>
          <p className="mt-1 text-sm tabular-fa text-[var(--muted-foreground)]">
            {formatNumberFa(spaces.length)} فضای دانش ·{" "}
            {formatNumberFa(totalDocs)} سند ثبت‌شده
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search
              size={15}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جست‌وجوی فضای دانش..."
              className="pr-9"
            />
          </div>
          <Button
            size="sm"
            className="h-10 gap-1.5 whitespace-nowrap"
            onClick={() => setModalOpen(true)}
          >
            <Plus size={15} />
            فضای جدید
          </Button>
        </div>
      </div>

      {filteredSpaces.length === 0 ? (
        <EmptyState
          icon={<FolderPlus size={20} />}
          title="فضای دانشی با این عنوان یافت نشد"
          description="عبارت جست‌وجو را تغییر دهید یا یک فضای دانش جدید برای تیم خود بسازید."
          action={
            <Button size="sm" onClick={() => setQuery("")}>
              نمایش همه فضاها
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredSpaces.map((space) => (
            <Link key={space.id} href={`/knowledge-base/${space.id}`}>
              <Card className="group flex h-full flex-col p-5 transition-colors hover:border-[var(--ring)]">
                <div className="flex items-start justify-between">
                  <SpaceIconBadge
                    icon={space.icon}
                    color={space.color}
                    size="lg"
                  />
                  <ArrowLeft
                    size={16}
                    className="mt-2 -translate-x-1 text-[var(--muted-foreground)] opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100"
                  />
                </div>
                <h2 className="mt-4 text-base font-semibold text-[var(--foreground)] group-hover:text-[var(--primary)]">
                  {space.name}
                </h2>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[var(--muted-foreground)]">
                  {space.description}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs text-[var(--muted-foreground)]">
                  <div className="flex items-center gap-3.5">
                    <span className="flex items-center gap-1.5 tabular-fa">
                      <FileText size={13} /> {formatNumberFa(space.documentCount)}{" "}
                      سند
                    </span>
                    <span className="flex items-center gap-1.5 tabular-fa">
                      <Users size={13} /> {formatNumberFa(space.memberCount)} عضو
                    </span>
                  </div>
                  <span className="truncate">راهبر: {space.leadName}</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Create Space Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>ایجاد فضای دانش جدید</DialogTitle>
            <DialogDescription>
              برای سازمان‌دهی مستندات یک واحد یا پروژه جدید فضای اختصاصی بسازید.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="space-name" className="text-sm font-medium">
                  نام فضای دانش
                </label>
                <Input
                  id="space-name"
                  placeholder="مثلاً: محصول و طراحی"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError("");
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="space-dept" className="text-sm font-medium">
                  واحد سازمانی
                </label>
                <Input
                  id="space-dept"
                  placeholder="مثلاً: مدیریت محصول"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                />
              </div>
            </div>
            {error && (
              <p className="text-xs text-[var(--color-danger-500)]">{error}</p>
            )}

            <div className="space-y-1.5">
              <label htmlFor="space-desc" className="text-sm font-medium">
                توضیحات فضا
              </label>
              <textarea
                id="space-desc"
                rows={3}
                placeholder="چه نوع اسناد و راهنماهایی در این فضا نگهداری می‌شود؟"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus-visible:border-[var(--ring)] focus-visible:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-sm font-medium">انتخاب نماد</span>
              <div className="flex flex-wrap gap-2">
                {iconChoices.map((k) => {
                  const IconComp = spaceIconMap[k];
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setIcon(k)}
                      className={cn(
                        "flex size-9 items-center justify-center rounded-[var(--radius-sm)] border transition-colors",
                        icon === k
                          ? "border-[var(--primary)] bg-[var(--color-ink-50)] text-[var(--primary)] dark:bg-[#1a283d]"
                          : "border-[var(--border)] text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
                      )}
                    >
                      <IconComp size={16} />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-sm font-medium">رنگ شاخص</span>
              <div className="flex flex-wrap gap-2">
                {colorChoices.map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => setColor(c.key)}
                    className={cn(
                      "rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-medium transition-colors",
                      color === c.key
                        ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]"
                        : "border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--muted)]"
                    )}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
                disabled={creating}
              >
                انصراف
              </Button>
              <Button type="submit" disabled={creating}>
                {creating ? "در حال ایجاد..." : "ایجاد فضای دانش"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </PageTransition>
  );
}
