"use client";

import { useEffect, useState } from "react";
import { getVisitorId } from "@/lib/client-id";
import type { Suggestion } from "@/lib/types";
import { useLang, useT } from "./i18n-context";
import SoundToggle from "./SoundToggle";
import LanguageSwitcher from "./LanguageSwitcher";
import Link from "next/link";

type Accepted = Pick<Suggestion, "id" | "title" | "detail" | "author" | "source" | "createdAt" | "aiScore" | "aiReason" | "tags">;

export default function FeedbackPanel({ accepted }: { accepted: Accepted[] }) {
  const t = useT();
  const lang = useLang();
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [author, setAuthor] = useState("");
  const [source, setSource] = useState("");
  const [visitorId, setVisitorId] = useState("");
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setVisitorId(getVisitorId());
    setAuthor(window.localStorage.getItem("silicon-dawn-author") || "");
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (sending || !visitorId) return;
    setSending(true);
    setMessage("");
    try {
      const res = await fetch("/api/suggestions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title, detail, author, source, visitorId }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Request failed");
      setTitle("");
      setDetail("");
      setSource("");
      window.localStorage.setItem("silicon-dawn-author", author);
      setMessage(t("feedback.sent"));
    } catch (err) {
      setMessage(`Failed: ${(err as Error).message}`);
    } finally {
      setSending(false);
    }
  }

  const locale = lang === "zh" ? "zh-CN" : lang === "ja" ? "ja-JP" : lang === "ko" ? "ko-KR" : lang === "ru" ? "ru-RU" : "en-US";

  return (
    <div className="app docs">
      <header className="topbar">
        <Link className="brand" href="/"><span className="brand-en">THE ADVENT</span></Link>
        <div className="topbar-right">
          <SoundToggle />
          <Link className="nav-link" href="/">← {t("nav.timeline")}</Link>
          <Link className="nav-link" href="/docs">{t("nav.docs")}</Link>
          <LanguageSwitcher />
        </div>
      </header>
      <main className="docs-main" style={{ maxWidth: 860 }}>
        <div className="section-index">FEEDBACK / 03</div>
        <h1 className="docs-title">{t("feedback.title")}</h1>
        <p className="section-desc">{t("feedback.desc")}</p>

        <form className="comment-form" onSubmit={submit} style={{ margin: "24px 0 40px" }}>
          <input placeholder={t("feedback.subject")} value={title} onChange={(e) => setTitle(e.target.value)} minLength={6} maxLength={120} required />
          <textarea placeholder={t("feedback.detail")} value={detail} onChange={(e) => setDetail(e.target.value)} minLength={10} maxLength={2000} rows={5} required />
          <input placeholder={t("feedback.author")} value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={40} />
          <input placeholder="Source URL (optional, https://…)" value={source} onChange={(e) => setSource(e.target.value)} maxLength={300} />
          <button type="submit" disabled={sending || !visitorId || title.length < 6 || detail.length < 10}>{t("feedback.submit")}</button>
        </form>
        {message && <p className="token-note" style={{ color: "var(--warm)", marginBottom: 24 }}>{message}</p>}

        <div className="doc-section">
          <h2>{t("feedback.accepted")} · {accepted.length}</h2>
          <p className="method-note">{t("feedback.aiNote")}</p>
          {accepted.length === 0 && <div className="empty">{t("feedback.empty")}</div>}
          {accepted.map((s) => (
            <article className="review-card" key={s.id}>
              <h3>{s.title}</h3>
              <div className="review-meta">
                <span>{s.author}</span>
                <span>{new Date(s.createdAt).toLocaleDateString(locale)}</span>
                {typeof s.aiScore === "number" && <span style={{ color: "var(--warm)" }}>AI {s.aiScore}</span>}
                {s.tags?.map((tag) => <span key={tag}>#{tag}</span>)}
              </div>
              <p>{s.detail}</p>
              {s.aiReason && <p style={{ color: "var(--dim)" }}>AI: {s.aiReason}</p>}
              {s.source && <a href={s.source} target="_blank" rel="noreferrer">Source ↗</a>}
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
