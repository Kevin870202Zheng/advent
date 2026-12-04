"use client";

import { useMemo } from "react";
import type { TechEvent } from "@/lib/types";
import { cssPercent, formatPoints } from "@/lib/timeline";
import { useT } from "./i18n-context";

export default function ContributionMeter({
  events,
  from,
  to,
}: {
  events: TechEvent[];
  from: number;
  to: number;
}) {
  const t = useT();
  const stats = useMemo(() => {
    const rows = events.filter((e) => e.year >= from && e.year <= to);
    let human = 0;
    let ai = 0;
    for (const e of rows) {
      human += e.impact * e.contribution.human;
      ai += e.impact * e.contribution.ai;
    }
    const total = human + ai;
    return {
      rows: rows.length,
      human,
      ai,
      total,
      humanPct: total ? (human / total) * 100 : 0,
      aiPct: total ? (ai / total) * 100 : 0,
    };
  }, [events, from, to]);

  const h = stats.humanPct.toFixed(1);
  const a = stats.aiPct.toFixed(1);

  return (
    <div className="contrib-meter">
      <div className="contrib-head">
        <span className="contrib-title">{t("meter.title")}</span>
        <span className="contrib-sub">{t("meter.sub")}</span>
      </div>
      <div className="contrib-main">
        <div className="contrib-side warm">
          <strong>{h}%</strong>
          <span>{t("meter.human")}</span>
        </div>
        <div className="contrib-bar" aria-label={`${t("meter.human")} ${h}%, ${t("meter.ai")} ${a}%`}>
          <i style={{ width: cssPercent(stats.humanPct) }} />
          <b style={{ width: cssPercent(stats.aiPct) }} />
        </div>
        <div className="contrib-side cold">
          <strong>{a}%</strong>
          <span>{t("meter.ai")}</span>
        </div>
      </div>
      <div className="contrib-foot">
        {t("meter.human")} {formatPoints(stats.human)} {t("meter.points")} · {t("meter.ai")} {formatPoints(stats.ai)} {t("meter.points")} · {formatPoints(stats.total)} {t("meter.points")} · {stats.rows} {t("meter.nodes")}
      </div>
    </div>
  );
}
