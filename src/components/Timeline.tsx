"use client";

import { useMemo, useRef, useState } from "react";
import type { Era, TechEvent } from "@/lib/types";
import type { RangeKey } from "@/lib/timeline";
import {
  AXIS_TICKS, COLD, ERA_RANGES, PRESENT, WARM,
  clamp01, contributionColor, eraForYear, formatPoints, formatTickYear,
  niceTicks, unwarpYear, warpYear,
} from "@/lib/timeline";
import type { CandidatePoint } from "@/lib/timeline";
import type { ColorMode, TimeMode } from "./ControlBar";
import { useLang, useT } from "./i18n-context";
import { localizeCandidate, localizeEvent, localizeYear } from "@/lib/i18n";

const W = 1280;
const H = 680;
const M = { l: 78, r: 48, t: 78, b: 66 };
const plotW = W - M.l - M.r;
const plotH = H - M.t - M.b;

interface Range {
  key: RangeKey;
  from: number;
  to: number;
}

interface Props {
  events: TechEvent[];
  timeMode: TimeMode;
  colorMode: ColorMode;
  focusEra: Era | "all";
  range: Range;
  pending: CandidatePoint[];
  hoveredId: string | null;
  selectedId: string | null;
  selectedCandidateId: string | null;
  cursorId: string | null;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
  onSelectCandidate: (id: string | null) => void;
  onRangeSelect: (from: number, to: number) => void;
}

export default function Timeline({
  events, timeMode, colorMode, focusEra, range, pending,
  hoveredId, selectedId, selectedCandidateId, cursorId,
  onHover, onSelect, onSelectCandidate, onRangeSelect,
}: Props) {
  const t = useT();
  const lang = useLang();
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<{ start: number; current: number } | null>(null);
  const [drag, setDrag] = useState<{ start: number; current: number } | null>(null);

  const view = useMemo(() => {
    const base = (year: number) => warpYear(year, timeMode);
    const a = base(range.from);
    const b = base(range.to);
    const posOf = (year: number) => clamp01((base(year) - a) / (b - a || 1));
    const xOf = (year: number) => Number((M.l + posOf(year) * plotW).toFixed(2));
    const yearAt = (x: number) => unwarpYear(a + ((x - M.l) / plotW) * (b - a), timeMode);

    const visible = events.filter(
      (e) => e.year >= range.from && e.year <= range.to && (focusEra === "all" || e.era === focusEra),
    );
    const pendingVisible = pending.filter(
      (p) => p.year >= range.from && p.year <= range.to && (focusEra === "all" || eraForYear(p.year) === focusEra),
    );
    const pts = [...visible.map((e) => e.techPoints ?? 0), ...pendingVisible.map((p) => p.techPoints)];
    const lo = Math.log1p(Math.max(0, pts.length ? Math.min(...pts) : 0));
    const hi = Math.log1p(Math.max(0, pts.length ? Math.max(...pts) : 1));
    const local = range.key !== "all" || focusEra !== "all";
    const yMin = local ? Math.max(0, lo - (hi - lo) * 0.12) : 0;
    const yMax = hi === lo ? hi + 0.6 : hi + (hi - yMin) * (local ? 0.08 : 0.05);
    // 固定小数位：避免 Node 与浏览器 V8 在 log 等函数末位精度上的差异导致 hydration 不一致
    const yOf = (p: number) =>
      Number((M.t + plotH - ((Math.log1p(Math.max(0, p)) - yMin) / (yMax - yMin || 1)) * plotH).toFixed(2));
    return { visible, pendingVisible, xOf, yOf, yMin, yMax, posOf, yearAt };
  }, [events, pending, timeMode, range, focusEra]);

  const { visible, pendingVisible, xOf, yOf, yMin, yMax, yearAt } = view;
  const pathD = visible.map((e, i) => `${i === 0 ? "M" : "L"} ${xOf(e.year).toFixed(1)} ${yOf(e.techPoints ?? 0).toFixed(1)}`).join(" ");

  const milestones = useMemo(() => {
    const placed: { x: number; y: number }[] = [];
    const ids = new Set<string>();
    const ordered = [...visible].sort((a, b) => b.impact - a.impact).slice(0, 9);
    for (const e of ordered) {
      const x = xOf(e.year);
      const y = yOf(e.techPoints ?? 0);
      // 右端所有现代事件在真实尺度下挤在同一点，标签会叠成一团，只保留最重大的一个
      if (x > M.l + plotW - 170 && ids.size > 0) continue;
      if (placed.some((p) => Math.abs(p.x - x) < 150 && Math.abs(p.y - y) < 24)) continue;
      placed.push({ x, y });
      ids.add(e.id);
    }
    for (const id of [hoveredId, selectedId, cursorId]) if (id) ids.add(id);
    return ids;
  }, [visible, xOf, yOf, hoveredId, selectedId, cursorId]);

  const cursor = cursorId ? visible.find((e) => e.id === cursorId) : null;
  const xEnd = M.l + plotW;
  const showNow = PRESENT >= range.from && PRESENT <= range.to;
  const xNow = xOf(PRESENT);

  // 时间刻度：全览沿用叙事刻度，缩放区间按"整齐步长"生成
  const rawTicks: { year: number; label: string }[] =
    range.key === "all" && timeMode === "narrative"
      ? AXIS_TICKS
      : [
          ...niceTicks(range.from, range.to).map((year) => ({ year, label: formatTickYear(year) })),
          ...(PRESENT >= range.from && PRESENT <= range.to ? [{ year: PRESENT, label: "现在" }] : []),
        ];
  let lastTickX = -Infinity;
  const axisTicks = rawTicks
    .map((t) => ({ ...t, x: xOf(t.year) }))
    .filter((t) => {
      if (t.x < M.l - 2 || t.x > xEnd + 2 || t.x - lastTickX < 76) return false;
      lastTickX = t.x;
      return true;
    });

  function pointerX(e: React.PointerEvent<SVGRectElement>) {
    const svg = svgRef.current;
    if (!svg) return M.l;
    const rect = svg.getBoundingClientRect();
    return ((e.clientX - rect.left) / rect.width) * W;
  }

  function endDrag(e: React.PointerEvent<SVGRectElement>) {
    const d = dragRef.current;
    dragRef.current = null;
    setDrag(null);
    if (!d) return;
    const x1 = Math.min(d.start, d.current);
    const x2 = Math.max(d.start, d.current);
    if (x2 - x1 > 18) {
      const from = yearAt(x1);
      const to = yearAt(x2);
      if (to - from > 0.0001) onRangeSelect(from, to);
    }
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* noop */ }
  }

  return (
    <div className="chart-shell">
      <div className="chart-hint">{t("chart.hint")}</div>
      <div className="chart-scroll">
        <svg className="chart-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t("chart.aria")} ref={svgRef}>
          <defs>
            <linearGradient id="curveGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={WARM} />
              <stop offset="52%" stopColor="#9a5aa8" />
              <stop offset="100%" stopColor={COLD} />
            </linearGradient>
            <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>

          {/* 纪元带 */}
          {ERA_RANGES.filter((r) => r.to >= range.from && r.from <= range.to).map((r) => {
            const a = M.l + view.posOf(r.from) * plotW;
            const b = M.l + view.posOf(r.to) * plotW;
            return (
              <g key={r.era} pointerEvents="none">
                <rect x={a} y={M.t} width={Math.max(0, b - a)} height={plotH} fill="#111111" fillOpacity="0.012" />
                <line x1={a} y1={M.t} x2={a} y2={M.t + plotH} stroke="#111111" strokeOpacity="0.04" />
                {range.key === "all" && b - a > 62 && (
                  <text className="era-band-label" x={(a + b) / 2} y={M.t + plotH - 14} textAnchor="middle">{r.era}</text>
                )}
              </g>
            );
          })}

          {/* 刻度 */}
          {axisTicks.map((tick) => (
            <g key={`${localizeYear(tick.year, lang)}-${tick.year}`} pointerEvents="none">
              <line x1={tick.x} y1={M.t} x2={tick.x} y2={M.t + plotH} stroke="#111111" strokeOpacity="0.045" />
              <text className="axis-label" x={tick.x} y={M.t + plotH + 22} textAnchor="middle">{localizeYear(tick.year, lang)}</text>
            </g>
          ))}
          {[0, 0.25, 0.5, 0.75, 1].map((f) => {
            const y = M.t + plotH - f * plotH;
            const value = Math.expm1(yMin + (yMax - yMin) * f);
            return (
              <g key={f} pointerEvents="none">
                <line x1={M.l} y1={y} x2={xEnd} y2={y} stroke="#111111" strokeOpacity="0.04" />
                <text className="axis-label" x={M.l - 12} y={y + 4} textAnchor="end">{formatPoints(value)}</text>
              </g>
            );
          })}
          <text className="axis-label" x={M.l - 12} y={M.t - 22} textAnchor="end">{t("chart.axisPoints")}</text>

          {/* 框选交互层（在曲线与节点之下） */}
          <rect
            x={M.l} y={M.t} width={plotW} height={plotH}
            fill="transparent" style={{ cursor: "crosshair" }}
            onPointerDown={(e) => {
              const x = pointerX(e);
              dragRef.current = { start: x, current: x };
              setDrag({ start: x, current: x });
              try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* noop */ }
            }}
            onPointerMove={(e) => {
              if (!dragRef.current) return;
              const next = { ...dragRef.current, current: pointerX(e) };
              dragRef.current = next;
              setDrag(next);
            }}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
          />
          {drag && Math.abs(drag.current - drag.start) > 2 && (
            <rect
              x={Math.min(drag.start, drag.current)} y={M.t}
              width={Math.abs(drag.current - drag.start)} height={plotH}
              fill="rgba(98, 231, 255, 0.09)" stroke={COLD} strokeOpacity="0.6" strokeWidth="1"
              pointerEvents="none"
            />
          )}

          {/* 曲线 */}
          <path
            className="curve-glow"
            key={`glow-${focusEra}-${timeMode}-${range.key}`}
            d={pathD}
            pathLength={1}
            fill="none"
            stroke="url(#curveGradient)"
            strokeWidth="9"
            strokeOpacity="0.38"
            filter="url(#softGlow)"
            pointerEvents="none"
          />
          <path d={pathD} fill="none" stroke="url(#curveGradient)" strokeWidth="1.6" strokeOpacity="0.55" pointerEvents="none" />

          {visible.slice(1).map((e, i) => {
            const prev = visible[i];
            const ai = e.contribution.ai;
            let stroke = contributionColor(ai);
            let opacity = 0.95;
            if (colorMode === "human") { stroke = WARM; opacity = 0.1 + e.contribution.human * 0.9; }
            if (colorMode === "ai") { stroke = COLD; opacity = 0.05 + ai * 0.95; }
            const width = 1.6 + Math.min(2.4, e.impact / 260);
            const dim = hoveredId && hoveredId !== e.id && hoveredId !== prev.id;
            return (
              <line
                key={`seg-${e.id}`}
                x1={xOf(prev.year)} y1={yOf(prev.techPoints ?? 0)}
                x2={xOf(e.year)} y2={yOf(e.techPoints ?? 0)}
                stroke={stroke} strokeWidth={width} strokeOpacity={opacity * (dim ? 0.32 : 1)}
                strokeLinecap="round"
                pointerEvents="none"
              />
            );
          })}

          {/* 现在：仅标记当下，不含任何未来预测 */}
          {showNow && (
            <g pointerEvents="none">
              <line x1={xNow} y1={M.t} x2={xNow} y2={M.t + plotH} stroke={WARM} strokeWidth="1" strokeOpacity="0.45" strokeDasharray="2 6" />
              <text className="now-label" x={xNow - 10} y={M.t - 22} textAnchor="end">{t("chart.now")} · NOW</text>
            </g>
          )}

          {/* 节点 */}
          {visible.map((e) => {
            const x = xOf(e.year);
            const y = yOf(e.techPoints ?? 0);
            const color = contributionColor(e.contribution.ai);
            const r = Number((2.4 + Math.min(4.2, Math.log10(e.impact + 1) * 1.7)).toFixed(2));
            const active = hoveredId === e.id || selectedId === e.id || cursorId === e.id;
            const text = localizeEvent(e, lang);
            return (
              <g
                key={e.id}
                className="node-hit"
                tabIndex={0}
                role="button"
                aria-label={`${text.dateLabel} ${text.title} · ${t("meter.human")} ${(e.contribution.human * 100).toFixed(0)}% · AI ${(e.contribution.ai * 100).toFixed(0)}%`}
                onMouseEnter={() => onHover(e.id)}
                onMouseLeave={() => onHover(null)}
                onFocus={() => onHover(e.id)}
                onBlur={() => onHover(null)}
                onClick={() => onSelect(e.id)}
                onKeyDown={(ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); onSelect(e.id); } }}
              >
                <circle cx={x} cy={y} r={r + 9} fill="transparent" />
                {active && <circle cx={x} cy={y} r={r + 8} fill="none" stroke={color} strokeOpacity="0.55" strokeWidth="1" />}
                <circle cx={x} cy={y} r={r} fill={color} fillOpacity={active ? 1 : 0.88} stroke={color} strokeWidth="0.6" />
                {milestones.has(e.id) && (
                  <text
                    className="node-label"
                    x={x > W - 210 ? x - 11 : x + 11}
                    y={y - (active ? 13 : 9)}
                    textAnchor={x > W - 210 ? "end" : "start"}
                    fill={active ? color : undefined}
                  >
                    {text.title}
                  </text>
                )}
              </g>
            );
          })}

          {/* 待社区认领的候选：空心脉冲节点，点击即可认领并做共识判定 */}
          {pendingVisible.map((p) => {
            const x = xOf(p.year);
            const y = yOf(p.techPoints);
            const active = selectedCandidateId === p.id;
            const text = localizeCandidate(p.candidate, lang);
            return (
              <g
                key={`pending-${p.id}`}
                className="pending-node"
                tabIndex={0}
                role="button"
                aria-label={`${t("candidate.claim")} ${text.title} · ${t("candidate.signal")} ${p.candidate.significance}`}
                onClick={() => onSelectCandidate(p.id)}
                onKeyDown={(ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); onSelectCandidate(p.id); } }}
              >
                <circle cx={x} cy={y} r="12" fill="transparent" />
                <circle className="pending-pulse" cx={x} cy={y} r="7" fill="none" stroke="var(--warm)" strokeWidth="1" />
                <circle cx={x} cy={y} r={active ? 6 : 5} fill="rgba(5,7,13,0.85)" stroke="var(--warm)" strokeWidth="1.6" strokeDasharray="2 2" />
                <circle cx={x} cy={y} r="1.8" fill="var(--warm)" />
                {(active || pendingVisible.length <= 4) && (
                  <text className="pending-label" x={x + 11} y={y - 10}>{t("header.pending")} · {text.title.slice(0, 14)}</text>
                )}
              </g>
            );
          })}

          {/* 时间巡游游标 */}
          {cursor && (
            <g pointerEvents="none">
              <line x1={xOf(cursor.year)} y1={M.t} x2={xOf(cursor.year)} y2={M.t + plotH} stroke={contributionColor(cursor.contribution.ai)} strokeOpacity="0.4" strokeWidth="1" strokeDasharray="3 5" />
              <circle cx={xOf(cursor.year)} cy={yOf(cursor.techPoints ?? 0)} r="12" fill="none" stroke={contributionColor(cursor.contribution.ai)} strokeOpacity="0.7" strokeWidth="1" />
            </g>
          )}
        </svg>
      </div>
      <div className="chart-foot">
        <div className="legend">
          <span><i className="l-warm" />{t("chart.legendHuman")}</span>
          <span><i className="l-cold" />{t("chart.legendAi")}</span>
          <span>{t("chart.nodeSize")}</span>
          <span style={{ color: "#d97757" }}>{t("chart.pending")}</span>
        </div>
        <span>{t("chart.foot")}</span>
      </div>
    </div>
  );
}
