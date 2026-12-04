import Link from "next/link";
import { Sparkles, ShieldCheck, Search, Users2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const metadata = { title: "ورود به حساب کاربری" };

export default function LoginPage() {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Brand panel */}
      <div className="kasra-graph-motif relative hidden flex-col justify-between overflow-hidden bg-[var(--color-ink-900)] p-12 text-white lg:flex">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-[var(--radius-sm)] bg-white/10">
            <Sparkles size={18} />
          </div>
          <span className="text-lg font-bold">کسرا دانش</span>
        </div>

        <div className="max-w-md">
          <h1 className="text-3xl font-bold leading-relaxed">
            یک مرجع واحد برای تمام دانش سازمان شما
          </h1>
          <p className="mt-4 text-sm leading-8 text-white/70">
            کسرا دانش، دانش پراکنده در ایمیل، چت و فایل‌های محلی را در یک پلتفرم
            امن و جست‌وجوپذیر گرد هم می‌آورد تا هیچ تجربه‌ای در سازمان شما گم
            نشود.
          </p>

          <div className="mt-8 space-y-4">
            <Feature
              icon={Search}
              text="جست‌وجوی هوشمند در میان هزاران سند سازمانی"
            />
            <Feature
              icon={ShieldCheck}
              text="کنترل دسترسی دقیق بر اساس نقش و واحد سازمانی"
            />
            <Feature
              icon={Users2}
              text="همکاری هم‌زمان تیم‌ها روی اسناد مشترک"
            />
          </div>
        </div>

        <p className="text-xs text-white/40">
          © ۱۴۰۴ شرکت فناوری آریان. کلیه حقوق محفوظ است.
        </p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex size-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-ink-700)] text-white">
              <Sparkles size={18} />
            </div>
            <span className="text-lg font-bold">کسرا دانش</span>
          </div>

          <h2 className="text-xl font-bold">ورود به حساب کاربری</h2>
          <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">
            برای دسترسی به پایگاه دانش سازمان خود وارد شوید.
          </p>

          <form className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-sm font-medium">
                ایمیل سازمانی
              </label>
              <Input
                id="email"
                type="email"
                placeholder="name@company.com"
                dir="ltr"
                className="text-left"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-sm font-medium">
                  رمز عبور
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs text-[var(--color-ink-700)] hover:underline"
                >
                  فراموشی رمز عبور؟
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                dir="ltr"
                className="text-left"
              />
            </div>

            <Button type="submit" className="w-full" size="lg">
              ورود
            </Button>

            <div className="relative py-2 text-center text-xs text-[var(--muted-foreground)]">
              <span className="relative bg-[var(--background)] px-2">
                یا ورود از طریق
              </span>
              <div className="absolute inset-x-0 top-1/2 -z-10 h-px bg-[var(--border)]" />
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              size="lg"
            >
              ورود با حساب سازمانی (SSO)
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[var(--muted-foreground)]">
            حساب کاربری ندارید؟{" "}
            <Link
              href="/contact"
              className="font-medium text-[var(--color-ink-700)] hover:underline"
            >
              با مدیر سیستم تماس بگیرید
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function Feature({
  icon: Icon,
  text,
}: {
  icon: React.ElementType;
  text: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-white/10">
        <Icon size={15} />
      </div>
      <p className="text-sm text-white/80">{text}</p>
    </div>
  );
}
