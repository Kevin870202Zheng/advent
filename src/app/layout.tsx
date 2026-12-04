import type { Metadata } from "next";
import { SoundProvider } from "@/components/sound-context";
import "./globals.css";

export const metadata: Metadata = {
  title: "降临 · THE ADVENT",
  description: "从石器到奇点的文明能力曲线。每个节点是一次科技事件，标注人类与 AI 的贡献。",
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
