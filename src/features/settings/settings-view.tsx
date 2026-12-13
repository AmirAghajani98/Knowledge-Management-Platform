"use client";

import { useEffect, useState } from "react";
import {
  User,
  Building2,
  Palette,
  ShieldCheck,
  Sun,
  Moon,
  RotateCcw,
  Save,
  LogIn,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageTransition } from "@/components/layout/page-transition";
import { useKnowledgeStore } from "@/store/knowledge-store";
import { cn } from "@/lib/utils";

export function SettingsView() {
  const authUser = useKnowledgeStore((s) => s.authUser);
  const setAuthModalOpen = useKnowledgeStore((s) => s.setAuthModalOpen);
  const orgSettings = useKnowledgeStore((s) => s.orgSettings);
  const theme = useKnowledgeStore((s) => s.theme);
  const setTheme = useKnowledgeStore((s) => s.setTheme);
  const updateCurrentUser = useKnowledgeStore((s) => s.updateCurrentUser);
  const updateOrgSettings = useKnowledgeStore((s) => s.updateOrgSettings);
  const resetDemoData = useKnowledgeStore((s) => s.resetDemoData);
  const pushToast = useKnowledgeStore((s) => s.pushToast);

  // Profile local state
  const [fullName, setFullName] = useState(authUser?.fullName ?? "");
  const [title, setTitle] = useState(authUser?.title ?? "");
  const [department, setDepartment] = useState(authUser?.department ?? "");
  const [email, setEmail] = useState(authUser?.email ?? "");
  const [savingProfile, setSavingProfile] = useState(false);

  // Org local state
  const [orgName, setOrgName] = useState(orgSettings.orgName);
  const [orgDomain, setOrgDomain] = useState(orgSettings.orgDomain);
  const [orgTagline, setOrgTagline] = useState(orgSettings.orgTagline);
  const [savingOrg, setSavingOrg] = useState(false);
  const [resetting, setResetting] = useState(false);

  const authUserId = authUser?.id ?? "";
  const authUserFullName = authUser?.fullName ?? "";
  const authUserTitle = authUser?.title ?? "";
  const authUserDepartment = authUser?.department ?? "";
  const authUserEmail = authUser?.email ?? "";

  useEffect(() => {
    setFullName(authUserFullName);
    setTitle(authUserTitle);
    setDepartment(authUserDepartment);
    setEmail(authUserEmail);
  }, [authUserId, authUserFullName, authUserTitle, authUserDepartment, authUserEmail]);

  useEffect(() => {
    setOrgName(orgSettings.orgName);
    setOrgDomain(orgSettings.orgDomain);
    setOrgTagline(orgSettings.orgTagline);
  }, [orgSettings.orgName, orgSettings.orgDomain, orgSettings.orgTagline]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingProfile) return;
    setSavingProfile(true);
    const ok = await updateCurrentUser({ fullName, title, department, email });
    setSavingProfile(false);
    if (ok) {
      pushToast({
        title: "اطلاعات پروفایل ذخیره شد",
        variant: "success",
      });
    }
  };

  const handleSaveOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingOrg) return;
    setSavingOrg(true);
    const ok = await updateOrgSettings({ orgName, orgDomain, orgTagline });
    setSavingOrg(false);
    if (ok) {
      pushToast({
        title: "تنظیمات سازمان به‌روزرسانی شد",
        variant: "success",
      });
    }
  };

  return (
    <PageTransition className="space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--foreground)] sm:text-2xl">
          تنظیمات سامانه و حساب کاربری
        </h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          مدیریت پروفایل فردی، پیکربندی سازمان، ظاهر رابط کاربری و سیاست‌های امنیتی
        </p>
      </div>

      <Tabs defaultValue="profile" className="space-y-5">
        <TabsList className="flex-wrap">
          <TabsTrigger value="profile" className="gap-1.5">
            <User size={14} />
            پروفایل کاربری
          </TabsTrigger>
          <TabsTrigger value="org" className="gap-1.5">
            <Building2 size={14} />
            سازمان و دانش
          </TabsTrigger>
          <TabsTrigger value="appearance" className="gap-1.5">
            <Palette size={14} />
            ظاهر و نمایش
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-1.5">
            <ShieldCheck size={14} />
            اعلان‌ها و امنیت
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>اطلاعات فردی</CardTitle>
              <CardDescription>
                نام و سمت شما در اسناد، نظرات و تاریخچه نسخه‌ها نمایش داده می‌شود.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!authUser ? (
                <div className="flex flex-col items-start justify-between gap-4 rounded-[var(--radius-md)] border border-dashed border-[var(--border)] p-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-sm font-semibold text-[var(--foreground)]">
                      برای مشاهده و ویرایش پروفایل ابتدا وارد شوید
                    </p>
                    <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                      تغییرات پروفایل به‌صورت مستقیم در سرور پایگاه دانش ذخیره می‌شوند.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    className="gap-1.5"
                    onClick={() => setAuthModalOpen(true)}
                  >
                    <LogIn size={14} />
                    ورود به حساب کاربری
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium">نام و نام خانوادگی</label>
                      <Input
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium">سمت سازمانی</label>
                      <Input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium">واحد سازمانی</label>
                      <Input
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium">ایمیل سازمانی</label>
                      <Input
                        type="email"
                        dir="ltr"
                        className="text-left"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end pt-2">
                    <Button
                      type="submit"
                      disabled={savingProfile}
                      className="gap-1.5"
                    >
                      <Save size={15} />
                      {savingProfile ? "در حال ذخیره..." : "ذخیره پروفایل"}
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Organization Tab */}
        <TabsContent value="org">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>پیکربندی سازمان</CardTitle>
              <CardDescription>
                نام سازمان و قوانین پیش‌فرض انتشار اسناد در کل پایگاه دانش
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <form onSubmit={handleSaveOrg} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">نام سازمان</label>
                    <Input
                      value={orgName}
                      onChange={(e) => setOrgName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">دامنه ایمیل مجاز</label>
                    <Input
                      dir="ltr"
                      className="text-left"
                      value={orgDomain}
                      onChange={(e) => setOrgDomain(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium">معرفی کوتاه پایگاه دانش</label>
                  <Input
                    value={orgTagline}
                    onChange={(e) => setOrgTagline(e.target.value)}
                  />
                </div>

                <ToggleRow
                  label="الزام بازبینی پیش از انتشار رسمی"
                  description="اسناد جدید پیش از انتشار عمومی باید توسط بازبین واحد تأیید شوند."
                  checked={orgSettings.requireReviewBeforePublish}
                  onChange={async (v) => {
                    const ok = await updateOrgSettings({
                      requireReviewBeforePublish: v,
                    });
                    if (ok) {
                      pushToast({ title: "سیاست بازبینی اسناد ذخیره شد" });
                    }
                  }}
                />

                <div className="flex justify-end pt-2">
                  <Button
                    type="submit"
                    disabled={savingOrg}
                    className="gap-1.5"
                  >
                    <Save size={15} />
                    {savingOrg ? "در حال ذخیره..." : "ذخیره تنظیمات سازمان"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Appearance Tab */}
        <TabsContent value="appearance">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>ظاهر و پوسته نمایشی</CardTitle>
              <CardDescription>
                حالت روشنایی رابط کاربری کسرا دانش را مطابق ترجیح خود انتخاب کنید.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    setTheme("light");
                    pushToast({ title: "حالت روشن فعال شد" });
                  }}
                  className={cn(
                    "flex items-center gap-3.5 rounded-[var(--radius-md)] border p-4 text-right transition-colors",
                    theme === "light"
                      ? "border-[var(--primary)] bg-[var(--color-ink-50)]/60 dark:bg-[#1a283d]/60"
                      : "border-[var(--border)] hover:bg-[var(--muted)]"
                  )}
                >
                  <div className="flex size-10 items-center justify-center rounded-[var(--radius-sm)] bg-[#faf9f7] text-[#1f3a5f] border border-[#e7e4dd]">
                    <Sun size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">حالت روشن (کاغذی)</p>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      مناسب مطالعه طولانی در نور روز
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setTheme("dark");
                    pushToast({ title: "حالت تاریک فعال شد" });
                  }}
                  className={cn(
                    "flex items-center gap-3.5 rounded-[var(--radius-md)] border p-4 text-right transition-colors",
                    theme === "dark"
                      ? "border-[var(--primary)] bg-[var(--color-ink-50)]/60 dark:bg-[#1a283d]/60"
                      : "border-[var(--border)] hover:bg-[var(--muted)]"
                  )}
                >
                  <div className="flex size-10 items-center justify-center rounded-[var(--radius-sm)] bg-[#0b0e14] text-[#93b4db] border border-[#232b3b]">
                    <Moon size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">حالت تاریک (شبانه)</p>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      کاهش خستگی چشم در محیط کم‌نور
                    </p>
                  </div>
                </button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security & Notifications Tab */}
        <TabsContent value="security" className="space-y-5">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>امنیت و اعلان‌ها</CardTitle>
              <CardDescription>
                تنظیمات ورود یکپارچه، احراز هویت دوعاملی و اطلاع‌رسانی ایمیلی
              </CardDescription>
            </CardHeader>
            <CardContent className="divide-y divide-[var(--border)]">
              <ToggleRow
                label="ورود یکپارچه سازمانی (SSO / SAML 2.0)"
                description="اجازه ورود کارکنان با حساب ایمیل مرکزی سازمان"
                checked={orgSettings.ssoEnabled}
                onChange={async (v) => {
                  const ok = await updateOrgSettings({ ssoEnabled: v });
                  if (ok) {
                    pushToast({ title: "تنظیمات SSO ذخیره شد" });
                  }
                }}
              />
              <ToggleRow
                label="الزام احراز هویت دوعاملی (2FA)"
                description="برای تمام اعضای دارای نقش مدیر و ویرایشگر اجباری است"
                checked={orgSettings.twoFactorRequired}
                onChange={async (v) => {
                  const ok = await updateOrgSettings({ twoFactorRequired: v });
                  if (ok) {
                    pushToast({ title: "سیاست احراز هویت دوعاملی ذخیره شد" });
                  }
                }}
              />
              <ToggleRow
                label="اعلان ایمیلی برای نظرات و بازبینی‌ها"
                description="ارسال ایمیل هنگام ثبت نظر جدید روی اسناد شما"
                checked={orgSettings.emailNotifications}
                onChange={async (v) => {
                  const ok = await updateOrgSettings({ emailNotifications: v });
                  if (ok) {
                    pushToast({ title: "تنظیمات اعلان ایمیلی ذخیره شد" });
                  }
                }}
              />
              <ToggleRow
                label="گزارش خلاصه هفتگی پایگاه دانش"
                description="ارسال خلاصه اسناد جدید و پربازدید در صبح هر شنبه"
                checked={orgSettings.weeklyDigest}
                onChange={async (v) => {
                  const ok = await updateOrgSettings({ weeklyDigest: v });
                  if (ok) {
                    pushToast({ title: "تنظیمات گزارش هفتگی ذخیره شد" });
                  }
                }}
              />
            </CardContent>
          </Card>

          <Card className="max-w-2xl border-dashed p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold">بازنشانی داده‌های نمونه</p>
                <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                  بازگرداندن تمام اسناد، فضاها، نظرات و کاربران در سرور JSON به حالت اولیه (ویژه مدیر سیستم)
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                disabled={resetting}
                className="gap-1.5 self-start sm:self-auto"
                onClick={async () => {
                  setResetting(true);
                  const ok = await resetDemoData();
                  setResetting(false);
                  if (ok) {
                    pushToast({
                      title: "داده‌های نمونه در سرور بازنشانی شدند",
                      variant: "success",
                    });
                  }
                }}
              >
                <RotateCcw size={14} />
                {resetting ? "در حال بازنشانی..." : "بازنشانی داده‌ها"}
              </Button>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </PageTransition>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div className="min-w-0">
        <p className="text-sm font-medium text-[var(--foreground)]">{label}</p>
        <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
          {description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors",
          checked ? "bg-[var(--primary)]" : "bg-[var(--border)]"
        )}
      >
        <span
          className={cn(
            "inline-block size-4 rounded-full bg-white shadow-xs transition-transform",
            checked ? "-translate-x-6" : "-translate-x-1"
          )}
        />
      </button>
    </div>
  );
}
