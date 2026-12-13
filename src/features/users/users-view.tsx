"use client";

import { useMemo, useState } from "react";
import {
  Search,
  UserPlus,
  Shield,
  Users as UsersIcon,
  CheckCircle2,
  Clock,
  Ban,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { motion } from "motion/react";
import { PageTransition } from "@/components/layout/page-transition";
import { SpaceIconBadge } from "@/components/ui/space-icon";
import { roleLabelsFa, userStatusLabelsFa } from "@/data/mock-data";
import { useKnowledgeStore } from "@/store/knowledge-store";
import { cn, formatAbsoluteFa, formatNumberFa, getInitialsFa } from "@/lib/utils";
import type { UserRole, UserStatus } from "@/types/knowledge";

const assignableRoles: UserRole[] = [
  "ADMIN",
  "MANAGER",
  "EDITOR",
  "REVIEWER",
  "VIEWER",
];

export function UsersView() {
  const users = useKnowledgeStore((s) => s.users);
  const spaces = useKnowledgeStore((s) => s.spaces);
  const inviteUser = useKnowledgeStore((s) => s.inviteUser);
  const updateUserRole = useKnowledgeStore((s) => s.updateUserRole);
  const toggleUserStatus = useKnowledgeStore((s) => s.toggleUserStatus);
  const pushToast = useKnowledgeStore((s) => s.pushToast);

  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | UserRole>("ALL");
  const [inviteOpen, setInviteOpen] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState(spaces[0]?.department ?? "فناوری اطلاعات");
  const [role, setRole] = useState<UserRole>("EDITOR");
  const [error, setError] = useState("");
  const [inviting, setInviting] = useState(false);

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q) ||
        u.title.toLowerCase().includes(q)
      );
    });
  }, [users, query, roleFilter]);

  const activeCount = users.filter((u) => u.status === "ACTIVE").length;
  const invitedCount = users.filter((u) => u.status === "INVITED").length;

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inviting) return;
    if (fullName.trim().length < 2 || !email.includes("@")) {
      setError("لطفاً نام کامل و ایمیل سازمانی معتبر وارد کنید.");
      return;
    }
    setInviting(true);
    const created = await inviteUser({ fullName, email, title, department, role });
    setInviting(false);
    if (!created) return;
    pushToast({
      title: "دعوت‌نامه همکاری ارسال شد",
      description: `${created.fullName} با نقش ${roleLabelsFa[created.role]} به فهرست اضافه شد.`,
      variant: "success",
    });
    setInviteOpen(false);
    setFullName("");
    setEmail("");
    setTitle("");
    setError("");
  };

  return (
    <PageTransition className="space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--foreground)] sm:text-2xl">
            کاربران و تیم‌ها
          </h1>
          <p className="mt-1 text-sm tabular-fa text-[var(--muted-foreground)]">
            {formatNumberFa(users.length)} عضو ثبت‌شده ·{" "}
            {formatNumberFa(activeCount)} فعال · {formatNumberFa(invitedCount)}{" "}
            در انتظار پذیرش دعوت
          </p>
        </div>

        <Button
          size="sm"
          className="h-10 gap-1.5 self-start sm:self-auto"
          onClick={() => setInviteOpen(true)}
        >
          <UserPlus size={15} />
          دعوت عضو جدید
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            size={15}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جست‌وجو بر اساس نام، ایمیل یا واحد..."
            className="pr-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-[var(--radius-sm)] bg-[var(--muted)] p-1">
          {(["ALL", ...assignableRoles] as const).map((r) => {
            const isActive = roleFilter === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={cn(
                  "relative rounded-[6px] px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap",
                  isActive
                    ? "text-[var(--foreground)]"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="users-role-filter-pill"
                    transition={{ type: "spring", stiffness: 460, damping: 34 }}
                    className="absolute inset-0 rounded-[6px] bg-[var(--card)] shadow-xs"
                  />
                )}
                <span className="relative z-10">
                  {r === "ALL" ? "همه نقش‌ها" : roleLabelsFa[r]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Directory Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-right text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--muted)]/50 text-xs font-semibold text-[var(--muted-foreground)]">
                <th className="px-4 py-3">عضو سازمان</th>
                <th className="px-4 py-3">واحد و سمت</th>
                <th className="px-4 py-3">نقش دسترسی</th>
                <th className="px-4 py-3">اسناد</th>
                <th className="px-4 py-3">وضعیت</th>
                <th className="px-4 py-3">تاریخ عضویت</th>
                <th className="px-4 py-3 text-left">اقدام</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {filteredUsers.map((user) => (
                <tr
                  key={user.id}
                  className="transition-colors hover:bg-[var(--muted)]/40"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="size-8">
                        <AvatarFallback>
                          {getInitialsFa(user.fullName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[var(--foreground)]">
                          {user.fullName}
                        </p>
                        <p
                          dir="ltr"
                          className="truncate text-right font-mono text-xs text-[var(--muted-foreground)]"
                        >
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[var(--foreground)]">
                      {user.department}
                    </p>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      {user.title}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      aria-label={`تغییر نقش ${user.fullName}`}
                      value={user.role}
                      onChange={async (e) => {
                        const nextRole = e.target.value as UserRole;
                        const ok = await updateUserRole(user.id, nextRole);
                        if (ok) {
                          pushToast({
                            title: "نقش کاربری به‌روزرسانی شد",
                            description: `نقش ${user.fullName} به «${roleLabelsFa[nextRole]}» تغییر یافت.`,
                          });
                        }
                      }}
                      className="h-8 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--card)] px-2 text-xs font-medium text-[var(--foreground)] focus-visible:border-[var(--ring)] focus-visible:outline-none"
                    >
                      {assignableRoles.map((r) => (
                        <option key={r} value={r}>
                          {roleLabelsFa[r]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 tabular-fa font-medium">
                    {formatNumberFa(user.documentsCount)}
                  </td>
                  <td className="px-4 py-3">
                    <UserStatusLabel status={user.status} />
                  </td>
                  <td className="px-4 py-3 text-xs tabular-fa text-[var(--muted-foreground)]">
                    {formatAbsoluteFa(user.joinedAt)}
                  </td>
                  <td className="px-4 py-3 text-left">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={async () => {
                        const wasActive = user.status === "ACTIVE";
                        const ok = await toggleUserStatus(user.id);
                        if (ok) {
                          pushToast({
                            title: wasActive
                              ? "حساب غیرفعال شد"
                              : "حساب فعال شد",
                          });
                        }
                      }}
                    >
                      {user.status === "ACTIVE" ? "غیرفعال‌سازی" : "فعال‌سازی"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Departmental Teams Overview */}
      <div>
        <div className="mb-3 flex items-center gap-2">
          <UsersIcon size={16} className="text-[var(--primary)]" />
          <h2 className="text-base font-bold">واحدهای سازمانی و راهبران دانش</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {spaces.map((sp) => (
            <Card key={sp.id} className="flex items-center gap-3.5 p-4">
              <SpaceIconBadge icon={sp.icon} color={sp.color} size="md" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{sp.name}</p>
                <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                  راهبر: {sp.leadName}
                </p>
                <p className="mt-1 text-xs tabular-fa text-[var(--muted-foreground)]">
                  {formatNumberFa(sp.memberCount)} عضو ·{" "}
                  {formatNumberFa(sp.documentCount)} سند
                </p>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Invite Member Modal */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>دعوت عضو جدید به سازمان</DialogTitle>
            <DialogDescription>
              مشخصات همکار جدید و سطح دسترسی او را در پایگاه دانش تعیین کنید.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleInvite} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="inv-name" className="text-sm font-medium">
                نام و نام خانوادگی
              </label>
              <Input
                id="inv-name"
                placeholder="مثلاً: رضا محمدی"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (error) setError("");
                }}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="inv-email" className="text-sm font-medium">
                ایمیل سازمانی
              </label>
              <Input
                id="inv-email"
                type="email"
                dir="ltr"
                className="text-left"
                placeholder="r.mohammadi@arian-tech.ir"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError("");
                }}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="inv-title" className="text-sm font-medium">
                سمت شغلی
              </label>
              <Input
                id="inv-title"
                placeholder="مثلاً: مهندس نرم‌افزار ارشد"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="inv-dept" className="text-sm font-medium">
                  واحد سازمانی
                </label>
                <select
                  id="inv-dept"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="flex h-10 w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] px-2.5 text-sm"
                >
                  {spaces.map((sp) => (
                    <option key={sp.id} value={sp.department}>
                      {sp.department}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="inv-role" className="text-sm font-medium">
                  نقش دسترسی
                </label>
                <select
                  id="inv-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="flex h-10 w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] px-2.5 text-sm"
                >
                  {assignableRoles.map((r) => (
                    <option key={r} value={r}>
                      {roleLabelsFa[r]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {error && (
              <p className="text-xs text-[var(--color-danger-500)]">{error}</p>
            )}

            <div className="flex items-center justify-between pt-2">
              <span className="inline-flex items-center gap-1 text-xs text-[var(--muted-foreground)]">
                <Shield size={13} />
                دسترسی قابل ویرایش پس از عضویت
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setInviteOpen(false)}
                  disabled={inviting}
                >
                  انصراف
                </Button>
                <Button type="submit" disabled={inviting}>
                  {inviting ? "در حال ارسال..." : "ارسال دعوت‌نامه"}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </PageTransition>
  );
}

function UserStatusLabel({ status }: { status: UserStatus }) {
  if (status === "ACTIVE") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-success-500)] dark:text-[#63c399]">
        <CheckCircle2 size={13} />
        {userStatusLabelsFa[status]}
      </span>
    );
  }
  if (status === "INVITED") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-warning-500)] dark:text-[#e4b35a]">
        <Clock size={13} />
        {userStatusLabelsFa[status]}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted-foreground)]">
      <Ban size={13} />
      {userStatusLabelsFa[status]}
    </span>
  );
}
