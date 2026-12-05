"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookMarked,
  ArrowRight,
  CheckCircle2,
  Lock,
  Mail,
  KeyRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { roleLabelsFa } from "@/data/mock-data";
import { useKnowledgeStore } from "@/store/knowledge-store";

export function LoginForm() {
  const router = useRouter();
  const accounts = useKnowledgeStore((s) => s.authAccounts);
  const hasEnvAdminPasscode = useKnowledgeStore((s) => s.hasEnvAdminPasscode);
  const refreshAuthAccounts = useKnowledgeStore((s) => s.refreshAuthAccounts);
  const loginWithCredentials = useKnowledgeStore((s) => s.loginWithCredentials);
  const claimAccountCredentials = useKnowledgeStore(
    (s) => s.claimAccountCredentials
  );
  const pushToast = useKnowledgeStore((s) => s.pushToast);

  const [mode, setMode] = useState<"login" | "forgot" | "forgot-sent">("login");
  const [email, setEmail] = useState("s.ahmadi@arian-tech.ir");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void refreshAuthAccounts();
  }, [refreshAuthAccounts]);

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

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setError("لطفاً یک ایمیل سازمانی معتبر وارد کنید.");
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
          title: "رمز عبور اولیه ثبت شد",
          description: `خوش آمدید، ${res.user.fullName}`,
          variant: "success",
        });
        router.push("/dashboard");
      } else {
        const res = await loginWithCredentials(email, password);
        if (!res.ok) {
          setError(res.error);
          return;
        }
        pushToast({
          title: "ورود موفق به کسرا دانش",
          description: `نشست فعال برای ${res.user.fullName} در سرور ثبت شد.`,
          variant: "success",
        });
        router.push("/dashboard");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setError("لطفاً ایمیل سازمانی خود را وارد کنید.");
      return;
    }
    setError("");
    setMode("forgot-sent");
  };

  return (
    <div className="w-full max-w-sm">
      <div className="mb-8 flex items-center gap-2.5 lg:hidden">
        <div className="flex size-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-ink-700)] text-white">
          <BookMarked size={18} />
        </div>
        <span className="text-lg font-bold">کسرا دانش</span>
      </div>

      {mode === "login" && (
        <>
          <h2 className="text-xl font-bold text-[var(--foreground)]">
            {needsClaim ? "تنظیم رمز عبور و ورود" : "ورود به حساب کاربری"}
          </h2>
          <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">
            {needsClaim
              ? "برای نخستین ورود با این حساب، یک رمز عبور دلخواه تعیین کنید تا با هش امن در سرور ذخیره شود."
              : "برای دسترسی به عملیات ویرایش و مدیریت پایگاه دانش وارد شوید."}
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            {accounts.length > 0 && (
              <div className="space-y-1.5">
                <label htmlFor="account-picker" className="text-sm font-medium">
                  حساب‌های ثبت‌شده در سازمان
                </label>
                <select
                  id="account-picker"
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
              <label htmlFor="email" className="text-sm font-medium">
                ایمیل سازمانی
              </label>
              <div className="relative">
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="name@arian-tech.ir"
                  dir="ltr"
                  className="pl-9 text-left"
                />
                <Mail
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-sm font-medium">
                  {needsClaim ? "رمز عبور جدید (حداقل ۶ کاراکتر)" : "رمز عبور"}
                </label>
                {!needsClaim && (
                  <button
                    type="button"
                    onClick={() => {
                      setError("");
                      setMode("forgot");
                    }}
                    className="text-xs font-medium text-[var(--primary)] hover:underline"
                  >
                    فراموشی رمز عبور؟
                  </button>
                )}
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="••••••••"
                  dir="ltr"
                  className="pl-9 text-left"
                />
                {needsClaim ? (
                  <KeyRound
                    size={15}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
                  />
                ) : (
                  <Lock
                    size={15}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
                  />
                )}
              </div>
            </div>

            {error && (
              <p className="text-xs font-medium text-[var(--color-danger-500)]">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" size="lg" loading={loading}>
              {needsClaim ? "تنظیم رمز عبور و ورود" : "ورود به سامانه"}
            </Button>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              size="lg"
              onClick={() => router.push("/dashboard")}
              disabled={loading}
            >
              مشاهده پایگاه دانش (نمای خواندنی)
            </Button>
          </form>
        </>
      )}

      {mode === "forgot" && (
        <>
          <button
            type="button"
            onClick={() => setMode("login")}
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          >
            <ArrowRight size={14} />
            بازگشت به ورود
          </button>
          <h2 className="text-xl font-bold">بازیابی رمز عبور</h2>
          <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">
            ایمیل سازمانی خود را وارد کنید تا درخواست بازنشانی برای مدیر سیستم ثبت شود.
          </p>

          <form onSubmit={handleForgot} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="reset-email" className="text-sm font-medium">
                ایمیل سازمانی
              </label>
              <Input
                id="reset-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                dir="ltr"
                className="text-left"
              />
            </div>
            {error && (
              <p className="text-xs font-medium text-[var(--color-danger-500)]">
                {error}
              </p>
            )}
            <Button type="submit" className="w-full" size="lg">
              ثبت درخواست بازیابی
            </Button>
          </form>
        </>
      )}

      {mode === "forgot-sent" && (
        <div className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)] p-6 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[var(--color-success-100)] text-[var(--color-success-500)]">
            <CheckCircle2 size={24} />
          </div>
          <h2 className="text-lg font-bold">درخواست بازیابی ثبت شد</h2>
          <p className="text-sm leading-7 text-[var(--muted-foreground)]">
            در صورت وجود حساب کاربری با نشانی{" "}
            <span className="font-mono text-xs text-[var(--foreground)]" dir="ltr">
              {email}
            </span>
            ، لینک بازنشانی برای شما ارسال خواهد شد.
          </p>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => setMode("login")}
          >
            بازگشت به صفحه ورود
          </Button>
        </div>
      )}
    </div>
  );
}
