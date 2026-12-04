import type { Metadata } from "next";
import { SoundProvider } from "@/components/sound-context";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://adventcurve.com"),
  title: {
    default: "降临 · THE ADVENT — 科技事件时间轴",
    template: "%s · THE ADVENT",
  },
  description:
    "从石器到今天的科技事件时间轴：335 个已确认突破，标注人类与 AI 的贡献、来源与可信度。支持 9 种语言，并提供机器可读的事件数据接口。",
  applicationName: "THE ADVENT",
  keywords: ["technology timeline", "AI history", "tech events", "科技史", "人工智能", "timeline"],
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    siteName: "THE ADVENT",
    locale: "zh_CN",
    url: "/",
    title: "降临 · THE ADVENT — 科技事件时间轴",
    description: "从石器到今天的科技事件时间轴，每个节点都有来源与贡献记录。",
  },
  twitter: {
    card: "summary",
    title: "降临 · THE ADVENT — 科技事件时间轴",
    description: "从石器到今天的科技事件时间轴，每个节点都有来源与贡献记录。",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="site-grid" aria-hidden="true" />
        <SoundProvider>{children}</SoundProvider>
      </body>
    </html>
  );
}
