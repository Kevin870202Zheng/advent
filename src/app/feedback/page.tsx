import type { Metadata } from "next";
import FeedbackPanel from "@/components/FeedbackPanel";
import HreflangLinks from "@/components/HreflangLinks";
import { LangProvider } from "@/components/i18n-context";
import { readSuggestions } from "@/lib/data";
import { serverLang } from "@/lib/server-lang";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "建议 · 参与改进时间轴",
  description: "向 THE ADVENT 提交改进建议。AI 每天筛选，具体可行的建议会被保留并公开。",
  robots: { index: false, follow: true },
};

export default async function FeedbackPage() {
  const lang = await serverLang();
  const accepted = readSuggestions()
    .filter((s) => s.status === "accepted")
    .sort((a, b) => (b.aiScore || 0) - (a.aiScore || 0))
    .map(({ id, title, detail, author, source, createdAt, aiScore, aiReason, tags }) => ({
      id, title, detail, author, source, createdAt, aiScore, aiReason, tags,
    }));
  return (
    <LangProvider lang={lang}>
      <HreflangLinks path="/feedback" />
      <FeedbackPanel accepted={accepted} />
    </LangProvider>
  );
}
