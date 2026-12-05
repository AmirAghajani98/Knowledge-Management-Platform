"use client";

import { useEffect, useState } from "react";
import { Lock, Mail, ShieldCheck, KeyRound } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { roleLabelsFa } from "@/data/mock-data";
import { useKnowledgeStore } from "@/store/knowledge-store";

export function AuthModal() {
  const open = useKnowledgeStore((s) => s.authModalOpen);
  const setOpen = useKnowledgeStore((s) => s.setAuthModalOpen);
  const accounts = useKnowledgeStore((s) => s.authAccounts);
  const hasEnvAdminPasscode = useKnowledgeStore((s) => s.hasEnvAdminPasscode);
  const loginWithCredentials = useKnowledgeStore((s) => s.loginWithCredentials);
  const claimAccountCredentials = useKnowledgeStore(
    (s) => s.claimAccountCredentials
  );
  const pushToast = useKnowledgeStore((s) => s.pushToast);

  const [email, setEmail] = useState("s.ahmadi@arian-tech.ir");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const selectedAccount = accounts.find(
    (a) => a.email.toLowerCase() === email.trim().toLowerCase()
  );

  const isPrivileged =
    selectedAccount?.role === "ADMIN" ||
    selectedAccount?.role === "OWNER" ||
    selectedAccount?.role === "MANAGER";

  const needsClaim =
    Boolean(selectedAccount) &&
    !selectedAccount!.claimed &&
    !(hasEnvAdminPasscode && isPrivileged);

  useEffect(() => {
    if (open) {
      setPassword("");
      setError("");
      if (accounts.length > 0 && !selectedAccount) {
        setEmail(accounts[0]!.email);
      }
    }
  }, [open, accounts, selectedAccount]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setError("لطفاً ایمیل سازمانی معتبر وارد کنید.");
      return;
    }
    if (password.length < 6) {
      setError("رمز عبور باید حداقل ۶ کاراکتر باشد.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      if (needsClaim) {
        const res = await claimAccountCredentials(email, password);
        if (!res.ok) {
          setError(res.error);
          return;
        }
        pushToast({
          title: "رمز عبور ثبت شد و وارد شدید",
          description: `خوش آمدید، ${res.user.fullName}`,
          variant: "success",
        });
      } else {
        const res = await loginWithCredentials(email, password);
        if (!res.ok) {
          setError(res.error);
          return;
        }
        pushToast({
          title: "ورود موفق به سامانه",
          description: `نشست فعال برای ${res.user.fullName} ثبت شد.`,
          variant: "success",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {needsClaim ? (
              <KeyRound size={17} className="text-[var(--primary)]" />
            ) : (
              <ShieldCheck size={17} className="text-[var(--primary)]" />
            )}
            {needsClaim ? "تنظیم رمز عبور اولیه و ورود" : "ورود به حساب کاربری"}
          </DialogTitle>
          <DialogDescription>
            {needsClaim
              ? "برای فعال‌سازی این حساب در سرور JSON، یک رمز عبور دلخواه (حداقل ۶ کاراکتر) تعیین کنید تا نشست شما ذخیره شود."
              : "برای ایجاد، ویرایش یا مدیریت تنظیمات، با حساب سازمانی خود وارد شوید."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {accounts.length > 0 && (
            <div className="space-y-1.5">
              <label htmlFor="modal-account" className="text-sm font-medium">
                انتخاب حساب سازمانی
              </label>
              <select
                id="modal-account"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                className="flex h-10 w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] px-3 text-sm text-[var(--foreground)] focus-visible:border-[var(--ring)] focus-visible:outline-none"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.email}>
                    {acc.fullName} — {roleLabelsFa[acc.role]} (
                    {acc.claimed ? "دارای رمز" : "نیاز به تنظیم رمز"})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="modal-email" className="text-sm font-medium">
              ایمیل سازمانی
            </label>
            <div className="relative">
              <Input
                id="modal-email"
                type="email"
                dir="ltr"
                className="pl-9 text-left"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError("");
                }}
              />
              <Mail
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="modal-password" className="text-sm font-medium">
              {needsClaim ? "تعیین رمز عبور جدید (حداقل ۶ کاراکتر)" : "رمز عبور"}
            </label>
            <div className="relative">
              <Input
                id="modal-password"
                type="password"
                dir="ltr"
                autoFocus
                placeholder="••••••••"
                className="pl-9 text-left"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError("");
                }}
              />
              <Lock
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
              />
            </div>
          </div>

          {error && (
            <p className="text-xs font-medium text-[var(--color-danger-500)]">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              انصراف
            </Button>
            <Button type="submit" loading={loading}>
              {needsClaim ? "ثبت رمز و ورود" : "ورود به سامانه"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
