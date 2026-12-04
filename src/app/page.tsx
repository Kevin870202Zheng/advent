import type { Metadata } from "next";
import Experience from "@/components/Experience";
import { LangProvider } from "@/components/i18n-context";
import { readCandidates, readEvents } from "@/lib/data";
import { SEO_BASE } from "@/lib/i18n";
import HreflangLinks from "@/components/HreflangLinks";
import { serverLang } from "@/lib/server-lang";

export const revalidate = 1800;

export const metadata: Metadata = {
  title: "降临 · THE ADVENT — 科技事件时间轴",
  description:
    "335 个已确认科技突破组成的时间轴，从石器到今天。每个节点标注日期、科技点、四维能力、人类与 AI 的贡献比例及可核查来源。支持 9 种语言。",
  openGraph: { url: "/", title: "降临 · THE ADVENT — 科技事件时间轴" },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SEO_BASE}/#website`,
      url: SEO_BASE,
      name: "THE ADVENT",
      alternateName: "降临",
      description: "A multilingual timeline of confirmed technology events from stone tools to the present.",
      inLanguage: ["zh", "en", "ja", "ko", "es", "fr", "de", "pt", "ru"],
    },
    {
      "@type": "Dataset",
      "@id": `${SEO_BASE}/#events`,
      name: "THE ADVENT technology events",
      description: "335 confirmed technology events with dates, sources and human/AI contribution ratios.",
      url: SEO_BASE,
      license: "https://creativecommons.org/licenses/by/4.0/",
      distribution: {
        "@type": "DataDownload",
        contentUrl: `${SEO_BASE}/api/events?lang=en`,
        encodingFormat: "application/json",
      },
    },
  ],
};

export default async function Home() {
  const events = readEvents();
  const candidates = readCandidates();
  const lang = await serverLang();
  return (
    <LangProvider lang={lang}>
      <HreflangLinks path="/" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <Experience events={events} candidates={candidates} />
    </LangProvider>
  );
}
