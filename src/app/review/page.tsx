import type { Metadata } from "next";
import ReviewPanel from "@/components/ReviewPanel";
import { LangProvider } from "@/components/i18n-context";
import { readCandidates } from "@/lib/data";
import { serverLang } from "@/lib/server-lang";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "候选审核 · 方法与共识",
  description: "由访问者核查来源、投票并决定候选事件是否进入时间轴。",
  robots: { index: false, follow: true },
};

export default async function ReviewPage() {
  const lang = await serverLang();
  return (
    <LangProvider lang={lang}>
      <ReviewPanel initial={readCandidates()} />
    </LangProvider>
  );
}
