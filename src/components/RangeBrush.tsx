"use client";

import { useRef, useState } from "react";
import type { TechEvent } from "@/lib/types";
import {
  clamp01, cssPercent, formatTickYear, unwarpYear, warpYear,
} from "@/lib/timeline";
import { useLang, useT } from "./i18n-context";
import { localizeYear } from "@/lib/i18n";

type DragType = "from" | "to" | "pan" | "jump";

interface Props {
  from: number;
  to: number;
  mode: "linear" | "narrative";
  events: TechEvent[];
  onSelect: (from: number, to: number) => void;
}

interface DragState {
  type: DragType;
  startX: number;
  fromP: number;
  toP: number;
  rect: DOMRect;
}

export default function RangeBrush({ from, to, mode, events, onSelect }: Props) {
  const t = useT();
  const lang = useLang();
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const [dragging, setDragging] = useState(false);

  const fromP = clamp01(warpYear(from, mode));
  const toP = clamp01(warpYear(to, mode));
  const left = cssPercent(fromP * 100);
  const width = cssPercent(Math.max(0.6, (toP - fromP) * 100));

  function fraction(clientX: number, rect: DOMRect) {
    return clamp01((clientX - rect.left) / rect.width);
  }

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const target = e.target as HTMLElement;
    const handle = target.dataset.handle as DragType | undefined;
    const p = fraction(e.clientX, rect);
    const state: DragState = {
      type: handle || "jump",
      startX: e.clientX,
      fromP,
      toP,
      rect,
    };
    dragRef.current = state;
    setDragging(true);
    try { track.setPointerCapture(e.pointerId); } catch { /* noop */ }

    // 点击窗口以外的轨道：把当前窗口平移到该位置
    if (state.type === "jump") {
      const span = toP - fromP;
      const nf = clamp01(p - span / 2);
      onSelect(unwarpYear(nf, mode), unwarpYear(clamp01(nf + span), mode));
      state.fromP = nf;
      state.toP = clamp01(nf + span);
    }
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const d = dragRef.current;
    if (!d) return;
    const delta = (e.clientX - d.startX) / d.rect.width;
    let nf = d.fromP;
    let nt = d.toP;
    if (d.type === "from") nf = Math.min(d.toP - 0.004, Math.max(0, d.fromP + delta));
    else if (d.type === "to") nt = Math.max(d.fromP + 0.004, Math.min(1, d.toP + delta));
    else {
      const span = d.toP - d.fromP;
      nf = Math.max(0, Math.min(1 - span, d.fromP + delta));
      nt = nf + span;
    }
    onSelect(unwarpYear(nf, mode), unwarpYear(nt, mode));
  }

  function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    dragRef.current = null;
    setDragging(false);
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* noop */ }
  }

  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className={`range-brush ${dragging ? "dragging" : ""}`}>
      <div className="brush-head">
        <span>{t("brush.title")}</span>
        <span>{localizeYear(from, lang)} — {localizeYear(to, lang)}</span>
      </div>
      <div
        className="brush-track"
        ref={trackRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="brush-density" aria-hidden="true">
          {events.map((e) => (
            <i
              key={e.id}
              style={{
                left: cssPercent(warpYear(e.year, mode) * 100),
                height: cssPercent(20 + Math.min(80, Math.log10(e.impact + 1) * 32)),
              }}
            />
          ))}
        </div>
        <div className="brush-window" data-handle="pan" style={{ left, width }}>
          <span className="brush-handle left" data-handle="from" />
          <span className="brush-handle right" data-handle="to" />
        </div>
      </div>
      <div className="brush-ticks">
        {ticks.map((t) => (
          <span key={t}>{localizeYear(unwarpYear(t, mode), lang)}</span>
        ))}
      </div>
    </div>
  );
}
