"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getVisitorId } from "@/lib/client-id";
import { CONSENSUS_MIN_CONFIRM, CONSENSUS_RATIO } from "@/lib/approve-shared";
import { useT } from "./i18n-context";
import LanguageSwitcher from "./LanguageSwitcher";
import type { Candidate, ReviewVote } from "@/lib/types";

export default function ReviewPanel({ initial }: { initial: Candidate[] }) {
  const t = useT();
  const [items, setItems] = useState(initial);
  const [voterId, setVoterId] = useState("");
  const [author, setAuthor] = useState("");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setVoterId(getVisitorId());
    setAuthor(window.localStorage.getItem("silicon-dawn-author") || "");
  }, []);

  const headers: Record<string, string> = token ? { "x-admin-token": token } : {};

  const voteLabels: Record<ReviewVote, string> = {
    confirm: t("candidate.confirm"),
    doubt: t("candidate.doubt"),
    reject: t("candidate.reject"),
  };

  async function vote(c: Candidate, v: ReviewVote) {
    if (!voterId) return;
    setBusy(c.id);
    setMessage("");
    try {
      const res = await fetch("/api/review/vote", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          id: c.id,
          vote: v,
          voterId,
          author: author.trim() || "Anonymous",
          comment: drafts[c.id] || "",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Request failed");
      if (data.approved) {
        setItems((prev) => prev.filter((x) => x.id !== c.id));
        setMessage(`${t("candidate.rule")}: ${c.title}`);
      } else {
        setItems((prev) => prev.map((x) => (x.id === c.id ? {
          ...x,
          votes: data.votes,
          voters: { ...(x.voters || {}), [voterId]: v },
          discussion: data.discussion,
        } : x)));
        setDrafts((d) => ({ ...d, [c.id]: "" }));
        setMessage(voteLabels[v]);
      }
    } catch (e) {
      setMessage(`Failed: ${(e as Error).message}`);
    } finally {
      setBusy(null);
    }
  }

  async function adminAction(c: Candidate, action: "approve" | "reject") {
    setBusy(c.id);
    setMessage("");
    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "content-type": "application/json", ...headers },
        body: JSON.stringify({ id: c.id, action, overrides: { title: c.title } }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Request failed");
      setItems((prev) => prev.filter((x) => x.id !== c.id));
      setMessage(action === "approve" ? t("review.approve") : t("candidate.reject"));
    } catch (e) {
      setMessage(`Failed: ${(e as Error).message}`);
    } finally {
      setBusy(null);
    }
  }

  async function ingest() {
    setBusy("ingest");
    setMessage("");
    try {
      const res = await fetch("/api/ingest", { headers });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Request failed");
      setMessage(`OK. ${data.output || ""}`);
      setTimeout(() => location.reload(), 900);
    } catch (e) {
      setMessage(`Failed: ${(e as Error).message}`);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="review-wrap">
      <div className="section-index">CURATION / 02</div>
      <h1 className="section-title">{t("review.title")}</h1>
      <p className="section-desc">{t("review.desc")}</p>

      <div className="review-tools">
        <input className="btn" style={{ minWidth: 220 }} placeholder={t("review.author")} value={author}
          onChange={(e) => { setAuthor(e.target.value); window.localStorage.setItem("silicon-dawn-author", e.target.value); }} />
        <input className="btn" style={{ minWidth: 220 }} placeholder={t("review.token")} value={token} onChange={(e) => setToken(e.target.value)} />
        <button className="btn approve" onClick={ingest} disabled={busy !== null}>{t("review.ingest")}</button>
        <Link className="btn" href="/">← {t("nav.timeline")}</Link>
        <span className="token-note">{items.length} · {t("header.pending")}</span>
        <LanguageSwitcher />
      </div>
      {message && <p className="token-note" style={{ color: "var(--warm)", marginBottom: 20 }}>{message}</p>}

      {items.length === 0 && <div className="empty">Queue empty.</div>}

      {items.map((c) => {
        const votes = c.votes || { confirm: 0, doubt: 0, reject: 0 };
        const total = votes.confirm + votes.doubt + votes.reject;
        const myVote = c.voters?.[voterId];
        const ratio = total ? Math.round((votes.confirm / total) * 100) : 0;
        return (
          <div className="review-card" key={c.id}>
            <h3>{c.title}</h3>
            <div className="review-meta">
              <span>{c.source}</span>
              <span style={{ color: "var(--warm)" }}>{votes.confirm} · {votes.doubt} · {votes.reject}</span>
              <span>{c.confidence} · {c.scoring}</span>
              <a href={c.url} target="_blank" rel="noreferrer">Source ↗</a>
            </div>
            <p>{c.summary || "—"}</p>
            <p style={{ color: "var(--dim)" }}>{t("review.reason")}: {c.reason}</p>

            <div className="consensus">
              <div className="consensus-line">
                <span>{t("candidate.consensus")}</span>
                <span>{votes.confirm} / {votes.doubt} / {votes.reject}</span>
                <span>{ratio}%</span>
              </div>
              <div className="consensus-track"><i style={{ width: `${Math.min(100, (votes.confirm / CONSENSUS_MIN_CONFIRM) * 100)}%` }} /></div>
              <div className="consensus-hint">{t("candidate.rule")}: ≥{CONSENSUS_MIN_CONFIRM} · ≥{Math.round(CONSENSUS_RATIO * 100)}%</div>
            </div>

            <div className="vote-row">
              {(["confirm", "doubt", "reject"] as ReviewVote[]).map((v) => (
                <button key={v} className={`vote-btn ${v} ${myVote === v ? "mine" : ""}`}
                  disabled={busy === c.id || !voterId} onClick={() => vote(c, v)}>
                  {voteLabels[v]} {votes[v]}
                </button>
              ))}
            </div>

            <textarea className="comment-input" placeholder={t("candidate.discussion")}
              value={drafts[c.id] || ""} onChange={(e) => setDrafts((d) => ({ ...d, [c.id]: e.target.value }))} rows={2} />

            {!!c.discussion?.length && (
              <div className="discussion">
                {c.discussion.map((d) => (
                  <div className="comment" key={d.id}>
                    <div className="comment-meta">{d.author} · {new Date(d.createdAt).toLocaleString()}</div>
                    <div className="comment-text">{d.text}</div>
                  </div>
                ))}
              </div>
            )}

            <div className="review-admin">
              <span className="token-note">{t("review.admin")}</span>
              <button className="btn approve" disabled={busy !== null} onClick={() => adminAction(c, "approve")}>{t("review.approve")}</button>
              <button className="btn reject" disabled={busy !== null} onClick={() => adminAction(c, "reject")}>{t("candidate.reject")}</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
