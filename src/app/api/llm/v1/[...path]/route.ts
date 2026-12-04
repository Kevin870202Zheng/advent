import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BASE = (process.env.LLM_BASE_URL || "http://127.0.0.1:38081/v1").replace(/\/$/, "");
const UPSTREAM_KEY = process.env.LLM_API_KEY || "";
const PROXY_KEY = process.env.LLM_PROXY_KEY || "";
const ALLOWED_MODELS = (process.env.LLM_PROXY_MODELS || "qwen3.8-flash-next-nvfp4")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
const RATE_LIMIT = Number(process.env.LLM_PROXY_RATE_LIMIT || 60);
const hits = new Map<string, number[]>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < 60_000);
  if (arr.length >= RATE_LIMIT) {
    hits.set(key, arr);
    return true;
  }
  arr.push(now);
  hits.set(key, arr);
  return false;
}

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

type Ctx = { params: Promise<{ path: string[] }> };

async function handler(req: NextRequest, ctx: Ctx) {
  const cors = {
    "access-control-allow-origin": "*",
    "access-control-allow-headers": "authorization, content-type",
    "access-control-allow-methods": "GET, POST, OPTIONS",
  };
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: cors });
  }

  const auth = req.headers.get("authorization");
  if (!PROXY_KEY || auth !== `Bearer ${PROXY_KEY}`) {
    return json({ error: { message: "Invalid API key", type: "invalid_request_error" } }, 401);
  }
  if (rateLimited(PROXY_KEY)) {
    return json({ error: { message: "Rate limit exceeded", type: "rate_limit_error" } }, 429);
  }

  const { path } = await ctx.params;
  const endpoint = (path || []).join("/");
  if (!["models", "chat/completions"].includes(endpoint)) {
    return json({ error: { message: "Unsupported endpoint", type: "invalid_request_error" } }, 404);
  }

  let body: string | undefined;
  if (req.method === "POST") {
    body = await req.text();
    try {
      const parsed = JSON.parse(body);
      if (parsed.model && !ALLOWED_MODELS.includes(String(parsed.model))) {
        return json({ error: { message: "Model not allowed", type: "invalid_request_error" } }, 400);
      }
    } catch {
      return json({ error: { message: "Invalid JSON body", type: "invalid_request_error" } }, 400);
    }
  }

  try {
    const upstream = await fetch(`${BASE}/${endpoint}`, {
      method: req.method,
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${UPSTREAM_KEY}`,
      },
      body,
      signal: AbortSignal.timeout(180_000),
    });
    const headers = new Headers(cors);
    const ct = upstream.headers.get("content-type");
    headers.set("content-type", ct || "application/json");
    headers.set("cache-control", "no-store");
    return new Response(upstream.body, { status: upstream.status, headers });
  } catch (e) {
    return json({ error: { message: `Upstream unavailable: ${(e as Error).message}`, type: "server_error" } }, 502);
  }
}

export { handler as GET, handler as POST, handler as OPTIONS };
