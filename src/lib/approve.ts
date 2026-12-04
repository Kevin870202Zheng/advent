import fs from "node:fs";
import { candidatePath, readEvents, writeEvents } from "./data";
import { eraForYear, NOW_YEAR } from "./timeline";
import type { Candidate, Category, TechEvent } from "./types";
import { reachedConsensus } from "./approve-shared";

export { CONSENSUS_MIN_CONFIRM, CONSENSUS_RATIO, reachedConsensus } from "./approve-shared";

const VALID_CATEGORIES: Category[] = [
  "工具", "能源", "信息", "计算", "生命", "航天", "算法", "系统", "材料", "交互", "数据", "化学", "物理",
];
const clamp10 = (n: number) => Math.max(1, Math.min(10, Math.round(n)));

/** 把一条候选写入时间轴并移除候选文件。审核台与社区共识共用同一入口。 */
export function approveCandidate(candidate: Candidate, overrides?: Partial<TechEvent>): TechEvent {
  const events = readEvents();
  if (events.some((e) => e.id === candidate.id)) {
    fs.unlinkSync(candidatePath(candidate.id));
    throw new Error("该事件已存在");
  }

  const date = new Date(candidate.publishedAt);
  const year = Number.isFinite(date.getTime()) ? date.getUTCFullYear() : NOW_YEAR;
  const dateLabel = Number.isFinite(date.getTime())
    ? `${date.getUTCFullYear()} 年 ${String(date.getUTCMonth() + 1).padStart(2, "0")} 月`
    : "近期";
  const ai = Math.max(0, Math.min(1, candidate.contributionAi));
  const s = candidate.significance;

  const event: TechEvent = {
    id: candidate.id,
    year,
    dateLabel,
    title: candidate.title,
    titleEn: candidate.titleEn || candidate.title,
    era: eraForYear(year),
    category: VALID_CATEGORIES.includes(candidate.category as Category)
      ? (candidate.category as Category)
      : "系统",
    impact: Math.max(10, Math.round(candidate.impact)),
    dimensions: {
      E: clamp10(s / 11),
      I: clamp10(s / 10),
      C: clamp10(s / 10),
      A: clamp10(ai * 10),
    },
    contribution: { human: Math.round((1 - ai) * 100) / 100, ai: Math.round(ai * 100) / 100 },
    summary: candidate.summary || candidate.reason,
    narration: `${candidate.reason} —— 由社区审核收录于 ${dateLabel}。`,
    sources: [candidate.url],
    confidence: candidate.confidence,
    speculative: false,
    status: "published",
    addedAt: new Date().toISOString(),
    ...overrides,
  };

  writeEvents([...events, event].sort((a, b) => a.year - b.year || a.id.localeCompare(b.id)));
  fs.unlinkSync(candidatePath(candidate.id));
  return event;
}

