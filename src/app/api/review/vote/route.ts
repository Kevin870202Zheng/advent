import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { readCandidates, writeCandidate } from "@/lib/data";
import { approveCandidate, reachedConsensus } from "@/lib/approve";
import type { Candidate, ReviewVote, VoteSummary } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VOTES: ReviewVote[] = ["confirm", "doubt", "reject"];

/** 社区审核：一人一票（按浏览器访客 ID），达到 Wiki 式共识后自动收录 */
export async function POST(req: NextRequest) {
  let body: {
    id?: string;
    vote?: string;
    voterId?: string;
    author?: string;
    comment?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid JSON" }, { status: 400 });
  }

  const { id, vote, voterId } = body;
  if (!id || !VOTES.includes(vote as ReviewVote) || !voterId || voterId.length > 80) {
    return NextResponse.json({ ok: false, error: "参数非法" }, { status: 400 });
  }

  const candidate = readCandidates().find((c) => c.id === id);
  if (!candidate) return NextResponse.json({ ok: false, error: "候选不存在" }, { status: 404 });

  const voters = { ...(candidate.voters ?? {}) };
  const previous = voters[voterId];
  if (previous === vote) {
    return NextResponse.json({ ok: true, unchanged: true, votes: candidate.votes, discussion: candidate.discussion });
  }
  voters[voterId] = vote as ReviewVote;

  const votes: VoteSummary = { confirm: 0, doubt: 0, reject: 0 };
  for (const v of Object.values(voters)) votes[v]++;

  const discussion = [...(candidate.discussion ?? [])];
  const text = String(body.comment || "").trim().slice(0, 500);
  if (text) {
    discussion.push({
      id: crypto.randomUUID(),
      voterId,
      author: String(body.author || "匿名访客").trim().slice(0, 40) || "匿名访客",
      text,
      createdAt: new Date().toISOString(),
    });
  }

  const updated: Candidate = { ...candidate, votes, voters, discussion };

  if (reachedConsensus(votes)) {
    try {
      const event = approveCandidate(updated);
      return NextResponse.json({ ok: true, approved: true, votes, event });
    } catch (e) {
      return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 409 });
    }
  }

  writeCandidate(updated);
  return NextResponse.json({ ok: true, approved: false, previous, votes, discussion });
}
