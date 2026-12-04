"use client";

import { Pause, Play } from "lucide-react";
import type { Era } from "@/lib/types";
import { ERAS, TIME_RANGES, type RangeKey } from "@/lib/timeline";
import { useT } from "./i18n-context";

export type ColorMode = "overlay" | "human" | "ai";
export type TimeMode = "narrative" | "linear";

interface Props {
  focusEra: Era | "all";
  onEra: (era: Era | "all") => void;
  range: RangeKey;
  onRange: (range: RangeKey) => void;
  colorMode: ColorMode;
  onColor: (mode: ColorMode) => void;
  timeMode: TimeMode;
  onTime: (mode: TimeMode) => void;
  playing: boolean;
  onPlay: () => void;
  total: number;
}

export default function ControlBar({
  focusEra, onEra, range, onRange, colorMode, onColor, timeMode, onTime, playing, onPlay, total,
}: Props) {
  const t = useT();
  return (
    <div className="controls">
      <div className="control-group control-range">
        <span className="control-label">{t("controls.range")}</span>
        {TIME_RANGES.map((r) => (
          <button
            key={r.key}
            className={`chip ${range === r.key ? "active" : ""}`}
            onClick={() => onRange(r.key)}
            title={r.note}
          >
            {t(`range.${r.key}`)}
          </button>
        ))}
        {range === "custom" && (
          <button className="chip active" onClick={() => onRange("all")} title={t("controls.all")}>{t("controls.custom")}</button>
        )}
      </div>

      <div className="control-group">
        <span className="control-label">{t("controls.era")}</span>
        <button className={`chip ${focusEra === "all" ? "active" : ""}`} onClick={() => onEra("all")}>{t("controls.all")}</button>
        {ERAS.map((era) => (
          <button key={era} className={`chip ${focusEra === era ? "active" : ""}`} onClick={() => onEra(era)}>
            {t(`era.${era}`)}
          </button>
        ))}
      </div>

      <div className="control-group">
        <span className="control-label">{t("controls.source")}</span>
        <button className={`chip warm ${colorMode === "overlay" ? "active" : ""}`} onClick={() => onColor("overlay")}>{t("controls.overlay")}</button>
        <button className={`chip warm ${colorMode === "human" ? "active" : ""}`} onClick={() => onColor("human")}>{t("controls.human")}</button>
        <button className={`chip ${colorMode === "ai" ? "active" : ""}`} onClick={() => onColor("ai")}>{t("controls.ai")}</button>
      </div>

      <div className="control-group">
        <span className="control-label">{t("controls.scale")}</span>
        <button className={`chip ${timeMode === "linear" ? "active" : ""}`} onClick={() => onTime("linear")}>{t("controls.real")}</button>
        <button className={`chip ${timeMode === "narrative" ? "active" : ""}`} onClick={() => onTime("narrative")}>{t("controls.narrative")}</button>
      </div>

      <div className="control-spacer" />
      <span className="control-label">{total} {t("controls.nodes")}</span>
      <button className="play-btn" onClick={onPlay}>
        {playing ? <Pause size={12} /> : <Play size={12} />}
        {playing ? t("controls.pause") : t("controls.play")}
      </button>
    </div>
  );
}
