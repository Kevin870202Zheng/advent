import type { Candidate, Era, TechEvent } from "./types";

export const NOW_YEAR = 2026;
export const MIN_YEAR = -2_600_000;

/** CSS 百分比统一按浏览器 CSSOM 的 6 位有效数字输出，避免 SSR 长小数在 hydration 时被规范化而报错 */
export function cssPercent(value: number): string {
  return `${Number(value.toPrecision(6))}%`;
}

/** 以北京时间（Asia/Shanghai）为准的当前年份小数，例如 2026.925 */
export function beijingYearFraction(date: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value || 0);
  const year = get("year");
  const month = get("month");
  const day = get("day");
  const daysInYear = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 366 : 365;
  const dayOfYear = Math.floor((new Date(Date.UTC(year, month - 1, day)).getTime() - Date.UTC(year, 0, 1)) / 86_400_000) + 1;
  return year + (dayOfYear - 1) / daysInYear;
}

export const PRESENT = beijingYearFraction();
export const MAX_YEAR = PRESENT;

export const ERAS: Era[] = ["深时", "文明", "工业", "信息", "智能"];

export const ERA_RANGES: { era: Era; from: number; to: number }[] = [
  { era: "深时", from: MIN_YEAR, to: 1 },
  { era: "文明", from: 1, to: 1769 },
  { era: "工业", from: 1769, to: 1945 },
  { era: "信息", from: 1945, to: 2000 },
  { era: "智能", from: 2000, to: PRESENT },
];

/** 叙事压缩时间：早期压缩、近期展开，形成冰球杆曲线 */
export function warpYear(year: number, mode: "narrative" | "linear" = "narrative"): number {
  if (mode === "linear") return clamp01((year - MIN_YEAR) / (MAX_YEAR - MIN_YEAR));
  if (year <= 1) {
    const age = Math.max(0, -year);
    return (1 - Math.log10(1 + age) / Math.log10(2_600_001)) * 0.15;
  }
  if (year <= 1800) return 0.15 + ((year - 1) / 1799) * 0.25;
  if (year <= 2000) return 0.4 + ((year - 1800) / 200) * 0.3;
  if (year <= NOW_YEAR) return 0.7 + ((year - 2000) / (NOW_YEAR - 2000)) * 0.12;
  return clamp01(0.82 + ((year - NOW_YEAR) / (MAX_YEAR - NOW_YEAR)) * 0.18);
}

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export interface CandidatePoint {
  id: string;
  year: number;
  techPoints: number;
  candidate: Candidate;
}

/** 把待认领候选按时间插入已有科技点序列，得到曲线上的临时坐标 */
export function placeCandidates(events: TechEvent[], candidates: Candidate[]): CandidatePoint[] {
  const base = events.map((e) => ({
    id: e.id,
    year: e.year,
    impact: e.impact,
    candidate: null as Candidate | null,
  }));
  const pending = candidates.map((c) => {
    const d = new Date(c.publishedAt);
    const year = Number.isFinite(d.getTime())
      ? d.getUTCFullYear() + d.getUTCMonth() / 12
      : NOW_YEAR;
    return { id: c.id, year, impact: c.impact, candidate: c };
  });
  let total = 0;
  const out: CandidatePoint[] = [];
  for (const item of [...base, ...pending].sort((a, b) => a.year - b.year || a.id.localeCompare(b.id))) {
    total += item.impact;
    if (item.candidate) out.push({ id: item.id, year: item.year, techPoints: total, candidate: item.candidate });
  }
  return out;
}

export function computeTechPoints(events: TechEvent[]): TechEvent[] {
  let total = 0;
  return [...events]
    .sort((a, b) => a.year - b.year || a.id.localeCompare(b.id))
    .map((e) => {
      total += e.impact;
      return { ...e, techPoints: total };
    });
}

export function formatPoints(n: number): string {
  return new Intl.NumberFormat("zh-CN").format(Math.round(n));
}

export function formatYearLabel(e: TechEvent): string {
  return e.dateLabel;
}

/** 暖 → 紫 → 冷，由 AI 贡献比例驱动 */
export function contributionColor(ai: number): string {
  const t = clamp01(ai);
  const stops: [number, [number, number, number]][] = [
    [0, [217, 119, 87]],
    [0.5, [154, 90, 168]],
    [1, [47, 111, 237]],
  ];
  let a = stops[0];
  let b = stops[stops.length - 1];
  for (let i = 0; i < stops.length - 1; i++) {
    if (t >= stops[i][0] && t <= stops[i + 1][0]) {
      a = stops[i];
      b = stops[i + 1];
      break;
    }
  }
  const k = b[0] === a[0] ? 0 : (t - a[0]) / (b[0] - a[0]);
  const rgb = a[1].map((v, i) => Math.round(v + (b[1][i] - v) * k));
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

export const WARM = "#d97757";
export const COLD = "#2f6fed";

export function eraForYear(year: number): Era {
  if (year <= 1) return "深时";
  if (year <= 1769) return "文明";
  if (year <= 1945) return "工业";
  if (year <= 2000) return "信息";
  return "智能";
}

export const AXIS_TICKS = [
  { year: -2_600_000, label: "前260万年" },
  { year: -1_000_000, label: "前100万年" },
  { year: -10_000, label: "前1万年" },
  { year: 1, label: "公元元年" },
  { year: 1000, label: "1000" },
  { year: 1800, label: "1800" },
  { year: 1900, label: "1900" },
  { year: 2000, label: "2000" },
  { year: PRESENT, label: "现在" },
];

export type RangeKey = "all" | "10ky" | "1ky" | "100y" | "50y" | "5y" | "1y" | "6m" | "custom";

export interface TimeRange {
  key: RangeKey;
  label: string;
  from: number;
  to: number;
  note?: string;
}

/** 时间窗口阶梯：从近半年逐级放大到全部历史，都是真实时间比例 */
export const TIME_RANGES: TimeRange[] = [
  { key: "all", label: "全部", from: MIN_YEAR, to: PRESENT, note: "260 万年前至今" },
  { key: "10ky", label: "万年", from: PRESENT - 90_000, to: PRESENT, note: "约 1 万–9 万年前至今" },
  { key: "1ky", label: "千年", from: PRESENT - 9_000, to: PRESENT, note: "约 1000–9000 年" },
  { key: "100y", label: "百年", from: PRESENT - 900, to: PRESENT, note: "约 100–900 年" },
  { key: "50y", label: "近50年", from: 1976, to: PRESENT },
  { key: "5y", label: "近5年", from: 2021, to: PRESENT },
  { key: "1y", label: "近1年", from: 2025, to: PRESENT },
  { key: "6m", label: "近半年", from: 2026, to: PRESENT },
];

/** 比例尺的逆运算：把图上位置还原成年份（用于拖拽框选） */
export function unwarpYear(pos: number, mode: "narrative" | "linear"): number {
  const p = clamp01(pos);
  if (mode === "linear") return MIN_YEAR + p * (MAX_YEAR - MIN_YEAR);
  let lo = MIN_YEAR;
  let hi = MAX_YEAR;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (warpYear(mid, "narrative") < p) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** 为任意区间生成整齐的时间刻度 */
export function niceTicks(from: number, to: number, count = 9): number[] {
  const span = to - from;
  if (!Number.isFinite(span) || span <= 0) return [from];
  const raw = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  const step = (norm > 5 ? 10 : norm > 2 ? 5 : norm > 1 ? 2 : 1) * mag;
  const ticks: number[] = [];
  for (let v = Math.ceil(from / step) * step; v <= to + step * 1e-9; v += step) {
    ticks.push(Number(v.toFixed(6)));
  }
  return ticks;
}

export function formatTickYear(year: number): string {
  if (year < 0) {
    const abs = Math.abs(year);
    if (abs >= 10_000) return `前${Number((abs / 10_000).toFixed(1))}万年`;
    return `前${Math.round(abs)}年`;
  }
  return Number.isInteger(year) ? String(year) : String(Number(year.toFixed(1)));
}
