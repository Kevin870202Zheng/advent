import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { readComments, writeComments } from "@/lib/data";
import type { EventComment } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const eventId = req.nextUrl.searchParams.get("eventId");
  if (!eventId) return NextResponse.json({ ok: false, error: "eventId 必填" }, { status: 400 });
  return NextResponse.json({ ok: true, comments: readComments(eventId) });
}

/** 已确认科技点的访客评论：可补充来源、质疑证据，或对已有评论投"有用" */
export async function POST(req: NextRequest) {
  let body: {
    eventId?: string;
    voterId?: string;
    author?: string;
    text?: string;
    source?: string;
    helpfulId?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid JSON" }, { status: 400 });
  }

  const { eventId, voterId, helpfulId } = body;
  if (!eventId || !voterId || voterId.length > 80) {
    return NextResponse.json({ ok: false, error: "参数非法" }, { status: 400 });
  }
  const comments = readComments(eventId);

  if (helpfulId) {
    const target = comments.find((c) => c.id === helpfulId);
    if (!target) return NextResponse.json({ ok: false, error: "评论不存在" }, { status: 404 });
    target.helpful = target.helpful.includes(voterId)
      ? target.helpful.filter((v) => v !== voterId)
      : [...target.helpful, voterId];
    writeComments(eventId, comments);
    return NextResponse.json({ ok: true, comments });
  }

  const text = String(body.text || "").trim().slice(0, 600);
  if (text.length < 2) return NextResponse.json({ ok: false, error: "评论过短" }, { status: 400 });
  if (comments.length >= 200) return NextResponse.json({ ok: false, error: "评论数已达上限" }, { status: 400 });

  const source = String(body.source || "").trim().slice(0, 300);
  const comment: EventComment = {
    id: crypto.randomUUID(),
    eventId,
    voterId,
    author: String(body.author || "匿名访客").trim().slice(0, 40) || "匿名访客",
    text,
    source: /^https?:\/\//.test(source) ? source : undefined,
    createdAt: new Date().toISOString(),
    helpful: [],
  };
  const next = [comment, ...comments];
  writeComments(eventId, next);
  return NextResponse.json({ ok: true, comments: next });
}
