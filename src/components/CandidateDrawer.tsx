"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, X } from "lucide-react";
import { useEffect, useState } from "react";
import { getVisitorId } from "@/lib/client-id";
import { CONSENSUS_MIN_CONFIRM, CONSENSUS_RATIO } from "@/lib/approve-shared";
import { localizeCandidate } from "@/lib/i18n";
import { cssPercent } from "@/lib/timeline";
import { useLang, useT } from "./i18n-context";
import type { Candidate, ReviewVote } from "@/lib/types";

interface Props {
  candidate: Candidate | null;
  onClose: () => void;
  onUpdate: (c: Candidate) => void;
  onApproved: (id: string) => void;
}

export default function CandidateDrawer({ candidate, onClose, onUpdate, onApproved }: Props) {
  const t = useT();
  const lang = useLang();
  const [voterId, setVoterId] = useState("");
  const [author, setAuthor] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const text = candidate ? localizeCandidate(candidate, lang) : null;

  useEffect(() => {
    setVoterId(getVisitorId());
    setAuthor(window.localStorage.getItem("silicon-dawn-author") || "");
    setComment("");
    setMessage("");
  }, [candidate?.id]);

  async function decide(vote: ReviewVote) {
    if (!candidate || !voterId || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch("/api/review/vote", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: candidate.id, vote, voterId, author, comment }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "提交失败");
      window.localStorage.setItem("silicon-dawn-author", author);
      if (data.approved) {
        setMessage(t("candidate.done"));
        setTimeout(() => onApproved(candidate.id), 700);
      } else {
        onUpdate({
          ...candidate,
          votes: data.votes,
          discussion: data.discussion,
          voters: { ...(candidate.voters || {}), [voterId]: vote },
        });
        setComment("");
        setMessage(t("candidate.voted"));
      }
    } catch (e) {
      setMessage(`${t("candidate.failed")}${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AnimatePresence>
      {candidate && (
        <>
          <motion.div className="drawer-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside
            className="drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 240 }}
            role="dialog"
            aria-modal="true"
            aria-label={text?.title ?? candidate.title}
          >
            <button className="drawer-close" onClick={onClose} aria-label={t("common.close")}><X size={15} /></button>
            <div className="drawer-era">{t("candidate.claim")}</div>
            <div className="drawer-year">{text?.dateLabel} · {t("candidate.signal")} {candidate.significance}</div>
            <h2 className="drawer-title">{text?.title ?? candidate.title}</h2>
            <div className="drawer-title-en">{candidate.source}</div>
            <span className="drawer-tag">{candidate.scoring === "llm" ? t("candidate.llm") : t("candidate.heuristic")}</span>
            <span className="drawer-tag">{t("drawer.confidence")} {t(`confidence.${candidate.confidence}`)}</span>

            <p className="drawer-summary">{text?.summary || t("candidate.noSummary")}</p>
            <blockquote className="drawer-quote">「{text?.narration ?? candidate.reason}」</blockquote>

            <div className="source-list" style={{ marginBottom: 22 }}>
              <a href={candidate.url} target="_blank" rel="noreferrer"><ExternalLink size={10} /> {t("candidate.source")} ↗</a>
            </div>

            <div className="drawer-block-title">{t("candidate.consensus")}</div>
            {(() => {
              const votes = candidate.votes || { confirm: 0, doubt: 0, reject: 0 };
              const total = votes.confirm + votes.doubt + votes.reject;
              const ratio = total ? Math.round((votes.confirm / total) * 100) : 0;
              const mine = candidate.voters?.[voterId];
              return (
                <>
                  <div className="consensus-line">
                    <span>{votes.confirm} {t("vote.confirm")} / {votes.doubt} {t("vote.doubt")} / {votes.reject} {t("vote.reject")}</span>
                    <span>{t("candidate.agreement")} {ratio}%</span>
                  </div>
                  <div className="consensus-track" style={{ marginBottom: 10 }}>
                    <i style={{ width: cssPercent(Math.min(100, (votes.confirm / CONSENSUS_MIN_CONFIRM) * 100)) }} />
                  </div>
                  <div className="vote-row">
                    <button className={`vote-btn confirm ${mine === "confirm" ? "mine" : ""}`} disabled={busy} onClick={() => decide("confirm")}>{t("candidate.confirm")} {votes.confirm}</button>
                    <button className={`vote-btn doubt ${mine === "doubt" ? "mine" : ""}`} disabled={busy} onClick={() => decide("doubt")}>{t("candidate.doubt")} {votes.doubt}</button>
                    <button className={`vote-btn reject ${mine === "reject" ? "mine" : ""}`} disabled={busy} onClick={() => decide("reject")}>{t("candidate.reject")} {votes.reject}</button>
                  </div>
                  <div className="consensus-hint">{t("candidate.rule")}：≥{CONSENSUS_MIN_CONFIRM} {t("vote.confirm")} · {t("candidate.agreement")} ≥{Math.round(CONSENSUS_RATIO * 100)}%</div>
                </>
              );
            })()}

            {message && <p className="cand-meta" style={{ color: "var(--warm)", marginTop: 12 }}>{message}</p>}

            <div className="drawer-block-title" style={{ marginTop: 26 }}>{t("candidate.discussion")}</div>
            <div className="comment-form">
              <input placeholder={t("drawer.author")} value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={40} />
              <textarea placeholder={t("drawer.comment")} value={comment} onChange={(e) => setComment(e.target.value)} rows={3} maxLength={500} />
            </div>
            {candidate.discussion?.map((d) => (
              <div className="drawer-comment" key={d.id}>
                <div className="comment-meta">{d.author} · {new Date(d.createdAt).toLocaleString("zh-CN")}</div>
                <div className="comment-text">{d.text}</div>
              </div>
            ))}
            {!candidate.discussion?.length && <div className="empty">{t("candidate.discussionEmpty")}</div>}

            <p className="disclaimer">{t("candidate.disclaimer")}</p>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
