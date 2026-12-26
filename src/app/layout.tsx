import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "K SPACE — مساحة لاكتشاف وبيع المحتوى الرقمي",
  description: "K SPACE منصة لاكتشاف وبيع المحتوى التعليمي والموارد الرقمية."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}