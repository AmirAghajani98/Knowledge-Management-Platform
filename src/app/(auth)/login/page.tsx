import { BookMarked, ShieldCheck, Search, Users2 } from "lucide-react";
import { LoginForm } from "@/features/auth/login-form";

export const metadata = { title: "ورود به حساب کاربری" };

export default function LoginPage() {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[var(--color-ink-900)] p-12 text-white lg:flex">
        <div className="kasra-dot-grid-light pointer-events-none absolute inset-0" />

        <div className="relative z-10 flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-[var(--radius-sm)] bg-white/10">
            <BookMarked size={18} />
          </div>
          <span className="text-lg font-bold">کسرا دانش</span>
        </div>

        <div className="relative z-10 max-w-md">
          <h1 className="text-balance text-3xl font-bold leading-relaxed">
            یک مرجع واحد برای تمام دانش سازمان شما
          </h1>
          <p className="mt-4 text-sm leading-8 text-white/75">
            کسرا دانش، مستندات و تجربه‌های پراکنده در ایمیل، پیام‌رسان‌ها و
            فایل‌های محلی را در یک پایگاه امن و جست‌وجوپذیر گرد هم می‌آورد تا
            هیچ دانش ارزشمندی در سازمان شما گم نشود.
          </p>

          <div className="mt-8 space-y-4">
            <Feature
              icon={Search}
              text="جست‌وجوی فوری در میان تمام اسناد، برچسب‌ها و فضاهای سازمانی"
            />
            <Feature
              icon={ShieldCheck}
              text="کنترل دسترسی دقیق بر اساس نقش و واحد سازمانی"
            />
            <Feature
              icon={Users2}
              text="مدیریت چرخه عمر سند، بازبینی نسخه‌ها و گفت‌وگوی تیمی"
            />
          </div>
        </div>

        <p className="relative z-10 text-xs text-white/50">
          © ۱۴۰۵ شرکت فناوری آریان. کلیه حقوق محفوظ است.
        </p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <LoginForm />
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
      <p className="text-sm text-white/85">{text}</p>
    </div>
  );
}
