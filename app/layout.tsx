import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HueForm AI | 人物色彩分析图生成器",
  description: "上传人像，生成可交付的 AI 个人色彩分析报告图。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
