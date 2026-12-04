"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X, ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import type { EventComment, TechEvent } from "@/lib/types";
import { COLD, WARM, contributionColor, formatPoints } from "@/lib/timeline";
import { getVisitorId } from "@/lib/client-id";
import { useLang, useT } from "./i18n-context";
import { DIMENSION_LABELS, localizeEvent } from "@/lib/i18n";

interface Props {
  event: TechEvent | null;
  onClose: () => void;
}

export default function EventDrawer({ event, onClose }: Props) {
  const t = useT();
  const lang = useLang();
  const [comments, setComments] = useState<EventComment[]>([]);
  const [visitorId, setVisitorId] = useState("");
  const [author, setAuthor] = useState("");
  const [text, setText] = useState("");
  const [source, setSource] = useState("");
  const [sending, setSending] = useState(false);
  const localized = event ? localizeEvent(event, lang) : null;

  useEffect(() => {
    if (!event) return;
    setVisitorId(getVisitorId());
    setAuthor(window.localStorage.getItem("silicon-dawn-author") || "");
    setText("");
    setSource("");
    fetch(`/api/comments?eventId=${encodeURIComponent(event.id)}`)
      .then((r) => r.json())
      .then((d) => setComments(d.comments || []))
      .catch(() => {});
  }, [event?.id]);

  async function submitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!event || !visitorId || text.trim().length < 2 || sending) return;
    setSending(true);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ eventId: event.id, voterId: visitorId, author, text, source }),
      });
      const data = await res.json();
      if (data.ok) {
        setComments(data.comments);
        setText("");
        setSource("");
        window.localStorage.setItem("silicon-dawn-author", author);
      }
    } finally {
      setSending(false);
    }
  }

  async function toggleHelpful(id: string) {
    if (!event || !visitorId) return;
    const res = await fetch("/api/comments", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ eventId: event.id, voterId: visitorId, helpfulId: id }),
    });
    const data = await res.json();
    if (data.ok) setComments(data.comments);
  }

  useEffect(() => {
    if (!event) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [event, onClose]);

  return (
    <AnimatePresence>
      {event && (
        <>
          <motion.div
            className="drawer-backdrop"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className="drawer"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 240 }}
            role="dialog" aria-modal="true" aria-label={localized?.title ?? event.title}
          >
            <button className="drawer-close" onClick={onClose} aria-label={t("common.close")}><X size={15} /></button>
            <div className="drawer-era">{t(`era.${event.era}`)}</div>
            <div className="drawer-year">{localized?.dateLabel ?? event.dateLabel} ·  {formatPoints(event.techPoints ?? 0)} {t("drawer.points")}</div>
            <h2 className="drawer-title">{localized?.title ?? event.title}</h2>
            <div className="drawer-title-en">{lang === "zh" ? event.titleEn : `${t("drawer.original")}: ${event.title}`}</div>
            <span className="drawer-tag">{t(`category.${event.category}`)}</span>
            <span className="drawer-tag">{t("drawer.confidence")} {t(`confidence.${event.confidence}`)}</span>

            <p className="drawer-summary">{localized?.summary ?? event.summary}</p>
            <blockquote className="drawer-quote">「{localized?.narration ?? event.narration}」</blockquote>
            {lang !== "zh" && (
              <details className="drawer-original">
                <summary>{t("drawer.original")}</summary>
                <p className="drawer-summary">{event.summary}</p>
                <blockquote className="drawer-quote">「{event.narration}」</blockquote>
              </details>
            )}

            <div className="drawer-block-title">{t("drawer.contribution")}</div>
            <div className="contrib-row">
              <span className="contrib-name">{t("meter.human")}</span>
              <span className="contrib-track"><i className="contrib-fill" style={{ width: `${event.contribution.human * 100}%`, background: WARM, boxShadow: `0 0 10px ${WARM}` }} /></span>
              <span className="contrib-val" style={{ color: WARM }}>{(event.contribution.human * 100).toFixed(0)}%</span>
            </div>
            <div className="contrib-row">
              <span className="contrib-name">AI</span>
              <span className="contrib-track"><i className="contrib-fill" style={{ width: `${event.contribution.ai * 100}%`, background: COLD, boxShadow: `0 0 10px ${COLD}` }} /></span>
              <span className="contrib-val" style={{ color: COLD }}>{(event.contribution.ai * 100).toFixed(0)}%</span>
            </div>
            <div style={{ height: 12 }} />

            <div className="drawer-block-title">{t("drawer.dimensions")}</div>
            <div className="dim-grid">
              {(["E", "I", "C", "A"] as const).map((k) => (
                <div className="dim-item" key={k}>
                  {k} · {DIMENSION_LABELS[lang][k]}
                  <div className="dim-bar"><i style={{ width: `${event.dimensions[k] * 10}%` }} /></div>
                </div>
              ))}
            </div>

            <div className="stat-row">
              <div><div className="stat-value">+{formatPoints(event.impact)}</div><div className="stat-label">{t("drawer.increment")}</div></div>
              <div><div className="stat-value" style={{ color: contributionColor(event.contribution.ai) }}>{(event.contribution.ai * 100).toFixed(0)}%</div><div className="stat-label">{t("drawer.silicon")}</div></div>
              <div><div className="stat-value">{event.sources.length}</div><div className="stat-label">{t("drawer.sources")}</div></div>
            </div>

            {event.sources.length > 0 && (
              <>
                <div className="drawer-block-title">{t("drawer.sources")}</div>
                <ul className="source-list">
                  {event.sources.map((url) => (
                    <li key={url}>
                      <a href={url} target="_blank" rel="noreferrer"><ExternalLink size={10} /> {url}</a>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <div className="drawer-block-title">{t("drawer.community")} · {comments.length}</div>
            <p className="method-note">{t("drawer.note")}</p>
            <form className="comment-form" onSubmit={submitComment}>
              <input
                placeholder={t("drawer.author")}
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                maxLength={40}
              />
              <textarea
                placeholder={t("drawer.comment")}
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={600}
                rows={3}
              />
              <input
                placeholder={t("drawer.source")}
                value={source}
                onChange={(e) => setSource(e.target.value)}
                maxLength={300}
              />
              <button type="submit" disabled={sending || text.trim().length < 2}>{t("drawer.submit")}</button>
            </form>
            <div className="drawer-comments">
              {comments.length === 0 && <div className="empty">{t("drawer.empty")}</div>}
              {comments.map((c) => (
                <div className="drawer-comment" key={c.id}>
                  <div className="comment-meta">{c.author} · {new Date(c.createdAt).toLocaleString(lang === "zh" ? "zh-CN" : lang === "ja" ? "ja-JP" : "en-US")}</div>
                  <div className="comment-text">{c.text}</div>
                  {c.source && (
                    <a className="comment-source" href={c.source} target="_blank" rel="noreferrer">{c.source} ↗</a>
                  )}
                  <button
                    className="helpful"
                    onClick={() => toggleHelpful(c.id)}
                    disabled={!visitorId}
                  >
                    {t("drawer.helpful")} {c.helpful.length}
                  </button>
                </div>
              ))}
            </div>

            <p className="disclaimer">
              {t("drawer.disclaimer")}
            </p>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
