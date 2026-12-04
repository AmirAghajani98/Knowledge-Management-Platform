import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-[var(--muted)] text-[var(--muted-foreground)]">
        <FileQuestion size={28} />
      </div>
      <div>
        <h1 className="text-xl font-bold">صفحه یا سند مورد نظر یافت نشد</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          ممکن است این مورد حذف یا جابه‌جا شده باشد.
        </p>
      </div>
      <Button asChild>
        <Link href="/dashboard">بازگشت به داشبورد</Link>
      </Button>
    </div>
  );
}
