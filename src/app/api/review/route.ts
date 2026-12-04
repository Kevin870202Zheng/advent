import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import { candidatePath, readCandidates } from "@/lib/data";
import { approveCandidate } from "@/lib/approve";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function authorized(req: NextRequest): boolean {
  const tokens = [process.env.ADMIN_TOKEN, process.env.CRON_SECRET].filter(Boolean) as string[];
  if (!tokens.length) return true;
  const bearer = req.headers.get("authorization");
  const header = req.headers.get("x-admin-token");
  return tokens.some((t) => bearer === `Bearer ${t}` || header === t);
}

/** 维护者直接收录/驳回（社区共识入口见 /api/review/vote） */
export async function POST(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });

  let body: { id?: string; action?: string; overrides?: Record<string, unknown> };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid JSON" }, { status: 400 });
  }
  const { id, action, overrides } = body;
  if (!id || (action !== "approve" && action !== "reject")) {
    return NextResponse.json({ ok: false, error: "id 与 action 必填" }, { status: 400 });
  }
  if (!readCandidates().some((c) => c.id === id)) {
    return NextResponse.json({ ok: false, error: "候选不存在" }, { status: 404 });
  }

  if (action === "reject") {
    fs.unlinkSync(candidatePath(id));
    return NextResponse.json({ ok: true, action: "rejected", id });
  }

  try {
    const event = approveCandidate(readCandidates().find((c) => c.id === id)!, overrides);
    return NextResponse.json({ ok: true, action: "approved", id, event });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 409 });
  }
}
