import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "کسرا دانش | پلتفرم مدیریت دانش سازمانی",
    template: "%s | کسرا دانش",
  },
  description:
    "کسرا دانش، مرجع واحد دانش سازمان شما — گردآوری، سازمان‌دهی، جست‌وجو و بازاشتراک‌گذاری دانش در یک پلتفرم یکپارچه.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
