import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs";
import path from "node:path";

// 每日运营任务：抓取评估 → 候选草稿 → 翻译 → 访客建议 AI 筛选。
// 只生成草稿与筛选建议，绝不自动写入 events.json。
const run = promisify(execFile);
const WORK = process.env.AGENT_WORK_DIR || "/srv/advent-agent/work";
const DATA = process.env.DATA_DIR || "/srv/advent-agent/data";
const LOG = process.env.AGENT_LOG || "/srv/advent-agent/logs/agent.log";

function out(msg) {
  const line = `[${new Date().toISOString()}] ${msg}\n`;
  fs.mkdirSync(path.dirname(LOG), { recursive: true });
  fs.appendFileSync(LOG, line);
  process.stdout.write(line);
}

async function step(label, args, timeout = 110000) {
  try {
    const r = await run("node", args, { cwd: WORK, env: process.env, maxBuffer: 4 * 1024 * 1024, timeout });
    out(`${label} ok: ${r.stdout.trim().split("\n").slice(-3).join(" | ")}`);
  } catch (e) {
    out(`${label} failed: ${String(e.stdout || e.message).slice(0, 600)}`);
    process.exitCode = 1;
  }
}

out("daily curator run start");
await step("ingest", ["scripts/ingest.mjs"]);
await step("translate", ["scripts/translate-events.mjs", "--llm"]);
await step("suggestions", ["scripts/review-suggestions.mjs"]);

const candidatesDir = path.join(DATA, "candidates");
const suggestionsDir = path.join(DATA, "suggestions");
const candidates = fs.existsSync(candidatesDir) ? fs.readdirSync(candidatesDir).filter((f) => f.endsWith(".json")).length : 0;
const suggestions = fs.existsSync(suggestionsDir) ? fs.readdirSync(suggestionsDir).filter((f) => f.endsWith(".json")).length : 0;
out(`done: ${candidates} draft candidates, ${suggestions} stored suggestions (no auto-publish)`);
