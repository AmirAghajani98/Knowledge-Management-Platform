import type { Metadata } from "next";
import "./globals.css";
import { AppClientRuntime } from "@/components/layout/app-client-runtime";
import { MotionProvider } from "@/components/layout/motion-provider";

export const metadata: Metadata = {
  title: {
    default: "کسرا دانش | پلتفرم مدیریت دانش سازمانی",
    template: "%s | کسرا دانش",
  },
  description:
    "کسرا دانش، مرجع واحد دانش سازمان شما — گردآوری، سازمان‌دهی، جست‌وجو و بازاشتراک‌گذاری دانش در یک پلتفرم یکپارچه.",
  openGraph: {
    title: "کسرا دانش | پلتفرم مدیریت دانش سازمانی",
    description:
      "مرجع واحد دانش سازمان شما — گردآوری، سازمان‌دهی، جست‌وجو و بازاشتراک‌گذاری دانش.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <MotionProvider>
          {children}
          <AppClientRuntime />
        </MotionProvider>
      </body>
    </html>
  );
}
