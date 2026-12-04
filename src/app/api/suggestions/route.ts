import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { readSuggestions, writeSuggestion } from "@/lib/data";
import type { Suggestion } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_PENDING_PER_VISITOR = 3;

export async function GET() {
  const accepted = readSuggestions()
    .filter((s) => s.status === "accepted")
    .sort((a, b) => (b.aiScore || 0) - (a.aiScore || 0))
    .map((s) => ({
      id: s.id,
      title: s.title,
      detail: s.detail,
      author: s.author,
      source: s.source,
      createdAt: s.createdAt,
      aiScore: s.aiScore,
      aiReason: s.aiReason,
      tags: s.tags,
    }));
  return NextResponse.json(
    { count: accepted.length, suggestions: accepted },
    { headers: { "Cache-Control": "public, max-age=300" } },
  );
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid JSON" }, { status: 400 });
  }
  const title = String(body.title || "").trim();
  const detail = String(body.detail || "").trim();
  const author = String(body.author || "").trim().slice(0, 40) || "Anonymous";
  const source = String(body.source || "").trim();
  const visitorId = String(body.visitorId || "").trim();

  if (title.length < 6 || title.length > 120) {
    return NextResponse.json({ ok: false, error: "title must be 6-120 characters" }, { status: 400 });
  }
  if (detail.length < 10 || detail.length > 2000) {
    return NextResponse.json({ ok: false, error: "detail must be 10-2000 characters" }, { status: 400 });
  }
  if (source && !/^https?:\/\//i.test(source)) {
    return NextResponse.json({ ok: false, error: "source must be an http(s) URL" }, { status: 400 });
  }
  if (!visitorId || visitorId.length > 80) {
    return NextResponse.json({ ok: false, error: "missing visitor id" }, { status: 400 });
  }

  const all = readSuggestions();
  const pending = all.filter((s) => s.visitorId === visitorId && s.status === "review").length;
  if (pending >= MAX_PENDING_PER_VISITOR) {
    return NextResponse.json({ ok: false, error: "too many pending suggestions" }, { status: 429 });
  }

  const id = `sg_${crypto.createHash("sha1").update(`${title}|${visitorId}|${Date.now()}`).digest("hex").slice(0, 12)}`;
  const suggestion: Suggestion = {
    id,
    title,
    detail,
    author,
    source: source || undefined,
    visitorId,
    createdAt: new Date().toISOString(),
    status: "review",
  };
  writeSuggestion(suggestion);
  return NextResponse.json({ ok: true, id }, { status: 201 });
}
