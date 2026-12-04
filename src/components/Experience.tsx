"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { Candidate, Era, TechEvent } from "@/lib/types";
import { ERA_RANGES, TIME_RANGES, formatPoints, placeCandidates, type RangeKey } from "@/lib/timeline";
import ControlBar, { type ColorMode, type TimeMode } from "./ControlBar";
import Timeline from "./Timeline";
import EventDrawer from "./EventDrawer";
import CandidateDrawer from "./CandidateDrawer";
import RangeBrush from "./RangeBrush";
import FrontierBar from "./FrontierBar";
import ContributionMeter from "./ContributionMeter";
import { useLang, useT } from "./i18n-context";
import { AI_OPS_PERCENT, localizeEvent } from "@/lib/i18n";
import LanguageSwitcher from "./LanguageSwitcher";
import SoundToggle from "./SoundToggle";

export default function Experience({
  events,
  candidates,
}: {
  events: TechEvent[];
  candidates: Candidate[];
}) {
  const router = useRouter();
  const t = useT();
  const lang = useLang();
  const [focusEra, setFocusEra] = useState<Era | "all">("all");
  const [colorMode, setColorMode] = useState<ColorMode>("overlay");
  // 默认实际时间比例；叙事压缩作为可选视图
  const [timeMode, setTimeMode] = useState<TimeMode>("linear");
  const [rangeKey, setRangeKey] = useState<RangeKey>("all");
  const [customRange, setCustomRange] = useState<{ from: number; to: number } | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [pendingList, setPendingList] = useState<Candidate[]>(candidates);
  const [playing, setPlaying] = useState(false);
  const [playIndex, setPlayIndex] = useState(0);

  const published = useMemo(() => events.filter((e) => !e.speculative), [events]);
  // 取最近一段时期的最高硅基占比，避免被最后一条无关事件拉低
  const progress = (
    Math.max(...published.slice(-12).map((e) => e.contribution.ai), 0.9) * 100
  ).toFixed(1);

  const pending = useMemo(() => placeCandidates(events, pendingList), [events, pendingList]);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setPlayIndex((i) => i + 1), 360);
    return () => clearInterval(timer);
  }, [playing]);

  const cursorId = playing ? events[playIndex % events.length]?.id ?? null : null;

  const active = useMemo(() => {
    const id = hoveredId || cursorId || selectedId;
    return events.find((e) => e.id === id) ?? published[published.length - 1];
  }, [events, published, hoveredId, cursorId, selectedId]);
  const activeText = active ? localizeEvent(active, lang) : null;

  const range =
    rangeKey === "custom" && customRange
      ? { key: "custom" as RangeKey, ...customRange }
      : TIME_RANGES.find((r) => r.key === rangeKey) ?? TIME_RANGES[0];

  const changeRange = (key: RangeKey) => {
    setRangeKey(key);
    setFocusEra("all");
    setPlaying(false);
  };

  const changeEra = (era: Era | "all") => {
    setFocusEra(era);
    setPlaying(false);
    if (era === "all") {
      setRangeKey("all");
    } else {
      const r = ERA_RANGES.find((x) => x.era === era);
      if (r) {
        setCustomRange({ from: r.from, to: r.to });
        setRangeKey("custom");
      }
    }
  };

  const onRangeSelect = (from: number, to: number) => {
    setCustomRange({ from, to });
    setRangeKey("custom");
    setFocusEra("all");
    setPlaying(false);
  };

  const onSelectCandidate = (id: string | null) => {
    setSelectedCandidateId(id);
    if (id) setSelectedId(null);
    setPlaying(false);
  };

  const onApproved = (id: string) => {
    setPendingList((prev) => prev.filter((c) => c.id !== id));
    setSelectedCandidateId(null);
    router.refresh();
  };

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="#timeline">
          <span className="brand-en">THE ADVENT</span>
        </a>
        <div className="topbar-right">
          <span className="boot-readout">BOOT LOADER · <b>{progress}%</b></span>
          <span className="nav-link" style={{ color: "#ffd27a" }}>{pendingList.length} · {t("header.pending")}</span>
          <SoundToggle />
          <a className="ops-badge" href="/docs#ops" title={t("ops.desc")}>
            <b>{AI_OPS_PERCENT}%</b> {t("ops.badge")}
          </a>
          <a className="nav-link" href="/docs">{t("nav.docs")}</a>
          <a className="nav-link" href="/feedback">{t("nav.feedback")}</a>
          <LanguageSwitcher />
        </div>
      </header>

      <FrontierBar events={events} onSelectEvent={(id) => { setSelectedId(id); setSelectedCandidateId(null); setPlaying(false); }} />

      {/* 打开页面即进入时间轴：不做前置介绍 */}
      <section className="section" id="timeline">
        <ContributionMeter events={events} from={range.from} to={range.to} />

        <ControlBar
          focusEra={focusEra}
          onEra={changeEra}
          range={rangeKey}
          onRange={changeRange}
          colorMode={colorMode}
          onColor={setColorMode}
          timeMode={timeMode}
          onTime={setTimeMode}
          playing={playing}
          onPlay={() => setPlaying((p) => !p)}
          total={events.length}
        />

        <Timeline
          events={events}
          timeMode={timeMode}
          colorMode={colorMode}
          focusEra={focusEra}
          range={range}
          pending={pending}
          hoveredId={hoveredId}
          selectedId={selectedId}
          selectedCandidateId={selectedCandidateId}
          cursorId={cursorId}
          onHover={setHoveredId}
          onSelect={setSelectedId}
          onSelectCandidate={onSelectCandidate}
          onRangeSelect={onRangeSelect}
        />

        <RangeBrush
          from={range.from}
          to={range.to}
          mode={timeMode}
          events={events}
          onSelect={onRangeSelect}
        />

        {active && (
          <div className="narration-strip">
            <span className="narration-tag">{t("narration.current")} · {activeText?.dateLabel ?? active.dateLabel}</span>
            <span className="narration-text">「{activeText?.narration ?? active.narration}」</span>
            <span className="narration-meta">
              {activeText?.title ?? active.title} · {formatPoints(active.techPoints ?? 0)} {t("narration.points")} ·
              AI {(active.contribution.ai * 100).toFixed(0)}%
            </span>
          </div>
        )}
      </section>

      <footer className="footer">
        <span>{t("footer.brand")}</span>
        <span>{t("footer.model")}</span>
        <span>{t("footer.pending")}</span>
      </footer>

      <EventDrawer event={selectedId ? events.find((e) => e.id === selectedId) ?? null : null} onClose={() => setSelectedId(null)} />
      <CandidateDrawer
        candidate={pendingList.find((c) => c.id === selectedCandidateId) ?? null}
        onClose={() => setSelectedCandidateId(null)}
        onUpdate={(c) => setPendingList((prev) => prev.map((x) => (x.id === c.id ? c : x)))}
        onApproved={onApproved}
      />
    </div>
  );
}
