import fs from "node:fs";
import path from "node:path";

// 每日自动筛选访客建议：只保留具体、可执行、对站点有价值的建议。
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(process.cwd(), "data");
const DIR = path.join(DATA_DIR, "suggestions");
const MIN_SCORE = Number(process.env.MIN_SUGGESTION_SCORE || 70);
const key = process.env.LLM_API_KEY;

if (!fs.existsSync(DIR)) {
  console.log("no suggestions directory");
  process.exit(0);
}
const files = fs.readdirSync(DIR).filter((f) => f.endsWith(".json"));
const all = files.map((f) => {
  try { return JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")); } catch { return null; }
}).filter(Boolean);
const pending = all.filter((s) => s.status === "review");
if (!pending.length) {
  console.log("no pending suggestions");
  process.exit(0);
}
if (!key) {
  console.log("LLM_API_KEY not set; suggestions left in review");
  process.exit(0);
}

const base = (process.env.LLM_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
const model = process.env.LLM_MODEL || "gpt-4o-mini";
const acceptedTitles = all.filter((s) => s.status === "accepted").map((s) => s.title);
const items = pending.map((s, i) => ({ i, title: s.title, detail: s.detail.slice(0, 800) }));
const prompt = `你是 THE ADVENT 网站的编辑助理。评估访客建议是否值得采纳并长期保存在服务器上。
只输出 JSON：{"reviews":[{"i":索引,"score":0-100,"verdict":"accept|reject","reason":"不超过40字的中文理由","tags":["标签"]}]}
评分标准：
- 85-100：具体、可执行、明显提升时间轴的数据质量、多语言、可访问性、搜索引擎/AI 代理友好度或社区共识体验。
- 70-84：具体且合理，值得保留并公开。
- 50-69：想法宽泛、实施成本高、收益不明确。
- 0-49：垃圾、无关、重复、要求破坏项目原则（例如自动收录无需共识、泄露密钥、删除他人项目）或无法执行。
已有已采纳建议：${JSON.stringify(acceptedTitles)}。与它们重复的建议应拒绝。
只有 score >= ${MIN_SCORE} 且 verdict 为 accept 才保留；其余拒绝并写明原因。不要凭空编造功能。`;

let data;
try {
  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model, temperature: 0, enable_thinking: false,
      response_format: { type: "json_object" },
      messages: [{ role: "system", content: prompt }, { role: "user", content: JSON.stringify(items) }],
    }),
    signal: AbortSignal.timeout(120000),
  });
  if (!res.ok) throw new Error(`LLM ${res.status}: ${(await res.text()).slice(0, 200)}`);
  data = await res.json();
} catch (e) {
  console.warn(`suggestion review failed: ${e.message}`);
  process.exit(0);
}

const text = data.choices?.[0]?.message?.content || "";
const parsed = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
let accepted = 0, rejected = 0;
for (const review of parsed.reviews || []) {
  const s = pending[review.i];
  if (!s) continue;
  s.aiScore = Math.max(0, Math.min(100, Number(review.score) || 0));
  s.aiReason = String(review.reason || "AI 评估").slice(0, 120);
  s.tags = Array.isArray(review.tags) ? review.tags.slice(0, 5).map((x) => String(x).slice(0, 24)) : [];
  const ok = review.verdict === "accept" && s.aiScore >= MIN_SCORE;
  s.status = ok ? "accepted" : "rejected";
  if (ok) accepted++; else rejected++;
}
fs.mkdirSync(DIR, { recursive: true });
for (const s of all) {
  fs.writeFileSync(path.join(DIR, `${String(s.id).replace(/[^a-zA-Z0-9_-]/g, "_")}.json`), JSON.stringify(s, null, 2) + "\n", "utf8");
}
console.log(`suggestions reviewed: ${accepted} accepted, ${rejected} rejected (${pending.length} total)`);
