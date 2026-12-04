import { NextRequest, NextResponse } from "next/server";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

const run = promisify(execFile);

function authorized(req: NextRequest): boolean {
  const tokens = [process.env.ADMIN_TOKEN, process.env.CRON_SECRET].filter(Boolean) as string[];
  if (!tokens.length) return true;
  const bearer = req.headers.get("authorization");
  const header = req.headers.get("x-admin-token");
  return tokens.some((t) => bearer === `Bearer ${t}` || header === t);
}

async function handler(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  try {
    const { stdout, stderr } = await run("node", ["scripts/ingest.mjs"], {
      cwd: process.cwd(),
      env: process.env,
      maxBuffer: 4 * 1024 * 1024,
      timeout: 110_000,
    });
    return NextResponse.json({ ok: true, output: stdout, stderr });
  } catch (e) {
    const err = e as { stdout?: string; stderr?: string; message?: string };
    return NextResponse.json(
      { ok: false, error: err.message, output: err.stdout, stderr: err.stderr },
      { status: 500 },
    );
  }
}

export const GET = handler;
export const POST = handler;
