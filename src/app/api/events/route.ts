import { NextRequest, NextResponse } from "next/server";
import { readEvents } from "@/lib/data";
import { isLang, localizeEvent } from "@/lib/i18n";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** 只读、机器可读的事件数据接口，供搜索代理与 AI 代理使用。 */
export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const langParam = params.get("lang");
  const lang = isLang(langParam) ? langParam : "zh";
  const limitParam = Number(params.get("limit"));
  const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(Math.floor(limitParam), 335) : 0;
  const all = readEvents();
  const rows = limit ? all.slice(0, limit) : all;
  const events = rows.map((e) => {
    const text = localizeEvent(e, lang);
    return {
      id: e.id,
      year: e.year,
      dateLabel: text.dateLabel,
      title: text.title,
      summary: text.summary,
      narration: text.narration,
      impact: e.impact,
      techPoints: e.techPoints ?? 0,
      contribution: e.contribution,
      dimensions: e.dimensions,
      category: e.category,
      era: e.era,
      sources: e.sources,
      confidence: e.confidence,
    };
  });
  return NextResponse.json(
    { lang, count: events.length, total: all.length, events },
    { headers: { "Cache-Control": "public, max-age=600, s-maxage=600" } },
  );
}
