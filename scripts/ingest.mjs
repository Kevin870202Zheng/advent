/**
 * 互联网突破监测 → 候选队列
 *
 * 流程：抓取 RSS / API → 归一化 → 与已有事件及候选去重 → LLM 或启发式评分
 *      → 写入 data/candidates/*.json（状态 review），等待人工审核。
 * 绝不直接写入 events.json。
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { XMLParser } from "fast-xml-parser";

const ROOT = process.cwd();
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, "data");
const CANDIDATES_DIR = path.join(DATA_DIR, "candidates");
const EVENTS_PATH = path.join(DATA_DIR, "events.json");
const MAX_CANDIDATES = Number(process.env.MAX_CANDIDATES || 5);
// 只有影响力达到"里程碑级"的突破才进入候选队列，避免把日常新闻放上曲线
const MIN_SIGNIFICANCE = Number(process.env.MIN_SIGNIFICANCE || 70);
const PER_SOURCE_LIMIT = Number(process.env.PER_SOURCE_LIMIT || 1);
const TIMEOUT_MS = 12_000;

const SOURCES = [
  { name: "arXiv cs.AI", url: "https://export.arxiv.org/api/query?search_query=cat:cs.AI+OR+cat:cs.LG&sortBy=submittedDate&sortOrder=descending&max_results=25", kind: "atom", weight: 9 },
  { name: "Hugging Face Papers", url: "https://huggingface.co/api/daily_papers?limit=20", kind: "hf", weight: 8 },
  { name: "OpenAI News", url: "https://openai.com/news/rss.xml", kind: "rss", weight: 10 },
  { name: "MIT Technology Review", url: "https://www.technologyreview.com/feed/", kind: "rss", weight: 8 },
  { name: "The Verge AI", url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", kind: "rss", weight: 6 },
  { name: "TechCrunch AI", url: "https://techcrunch.com/category/artificial-intelligence/feed/", kind: "rss", weight: 6 },
  { name: "量子位", url: "https://www.qbitai.com/feed", kind: "rss", weight: 6 },
];

const KEYWORDS = [
  ["breakthrough", 12], ["state-of-the-art", 11], ["sota", 9], ["new model", 10],
  ["frontier", 8], ["reasoning", 9], ["agent", 8], ["multimodal", 8], ["agi", 12],
  ["superhuman", 12], ["benchmark", 6], ["open source", 8], ["release", 5],
  ["突破", 12], ["刷新", 9], ["首次", 8], ["开源", 7], ["大模型", 7], ["推理", 8],
  ["智能体", 8], ["多模态", 8], ["通用人工智能", 12], ["新一代", 6],
];

// 标题里出现这些词，才像是"里程碑"而非普通论文
const MAJOR_SIGNALS = [
  "breakthrough", "new model", "release", "launch", "introducing", "agi", "superhuman",
  "gpt", "claude", "gemini", "openai", "deepmind", "anthropic", "frontier model",
  "突破", "发布", "开源", "新一代", "通用人工智能", "首次实现", "刷新纪录",
];

// 商业合作、地区落地等不是科技突破
const NEGATIVE_SIGNALS = [
  "partner", "collaborat", "partnership", "case study", "customer", "for sales",
  "wallet", "cfo", "expand", "join forces", "agreement", "invest", "hiring",
  "合作", "签约", "入驻", "落地", "招聘", "融资",
];

const parser = new XMLParser({ ignoreAttributes: false, parseAttributeValue: true, trimValues: true });
const arr = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
const text = (v) => (typeof v === "string" ? v : v && typeof v === "object" ? (v["#text"] || v.title || "") : "");
const clean = (s) => String(s || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const slug = (s) => crypto.createHash("sha1").update(s).digest("hex").slice(0, 12);

async function fetchSource(src) {
  const res = await fetch(src.url, {
    headers: { "user-agent": "SiliconDawnMonitor/1.0 (+timeline bot)" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  const raw = await res.text();
  const items = [];

  if (src.kind === "hf") {
    const data = JSON.parse(raw);
    for (const row of arr(data).slice(0, 25)) {
      const p = row.paper || row;
      if (!p?.title) continue;
      items.push({
        title: clean(p.title),
        url: p.url || `https://huggingface.co/papers/${p.id || ""}`,
        publishedAt: row.publishedAt || p.publishedAt || new Date().toISOString(),
        summary: clean(p.summary).slice(0, 600),
      });
    }
  } else {
    const doc = parser.parse(raw);
    const feed = doc.feed || doc.rss?.channel || {};
    for (const item of arr(feed.entry || feed.item)) {
      const link = arr(item.link).map((l) => (typeof l === "object" ? l?.["@_href"] : l)).find(Boolean);
      const title = clean(text(item.title));
      if (!title) continue;
      items.push({
        title,
        url: link || item.link || item.guid || "",
        publishedAt: item.published || item.pubDate || item.updated || new Date().toISOString(),
        summary: clean(text(item.summary) || text(item.description)).slice(0, 600),
      });
    }
  }
  return items.map((it) => ({ ...it, source: src.name, weight: src.weight })).filter((it) => it.url);
}

function normalizeTitle(t) {
  return clean(t).toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, " ").trim();
}

function similarity(a, b) {
  const A = new Set(normalizeTitle(a).split(" ").filter((x) => x.length > 1));
  const B = new Set(normalizeTitle(b).split(" ").filter((x) => x.length > 1));
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  return inter / Math.min(A.size, B.size);
}

function heuristicScore(item) {
  const title = item.title.toLowerCase();
  const hay = `${item.title} ${item.summary}`.toLowerCase();
  const titleHits = MAJOR_SIGNALS.filter((k) => title.includes(k)).length;
  let score = 26 + item.weight * 1.6 + titleHits * 14;
  let hits = 0;
  for (const [kw, w] of KEYWORDS) {
    if (hay.includes(kw.toLowerCase())) {
      score += w * 0.6;
      hits++;
    }
  }
  // 没有里程碑信号的论文一律降权，避免把普通 preprint 当成"突破"
  if (titleHits === 0 && (item.source.startsWith("arXiv") || item.source.startsWith("Hugging"))) score -= 20;
  const negatives = NEGATIVE_SIGNALS.filter((k) => title.includes(k)).length;
  score -= negatives * 22;
  const ageDays = (Date.now() - new Date(item.publishedAt).getTime()) / 86_400_000;
  if (Number.isFinite(ageDays) && ageDays < 30) score += 8;
  score = Math.max(0, Math.min(96, Math.round(score)));
  return {
    significance: score,
    impact: Math.max(5, Math.round(score / 5)),
    contributionAi: Math.min(0.95, 0.5 + (titleHits + hits) * 0.04),
    reason: `启发式评分（未配置 LLM_API_KEY）：里程碑信号 ${titleHits} 项、关键词 ${hits} 项、来源权重 ${item.weight}。`,
    confidence: "low",
    scoring: "heuristic",
  };
}

async function llmScore(items) {
  const key = process.env.LLM_API_KEY;
  if (!key) return null;
  const base = (process.env.LLM_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const model = process.env.LLM_MODEL || "gpt-4o-mini";
  const prompt = `你是技术史编辑。评估以下科技新闻/论文是否为值得写入文明科技时间轴的"重大突破"。
只输出 JSON：{"scores":[{"i":索引,"significance":0-100,"impact":科技点增量整数,"contributionAi":0-1,"category":"算法|算力|模型|生命|系统|材料|能源|交互|其他","reason":"不超过40字的中文理由","confidence":"high|medium|low"}]}
评分尺度（significance）：
 - 90-100：改变能力边界的历史级突破，例如首次证明重大数学猜想、全新计算范式、通用推理能力的代际跃迁。
 - 75-89：重大突破，影响整个领域，且有独立来源或权威机构验证。
 - 60-74：值得关注但不足以进入时间轴：常规产品发布、功能更新、单一基准刷新、性能提升、论文增量改进。
 - 0-59：日常新闻、商业合作、融资、招聘、地区落地。
 只有 significance >= ${MIN_SIGNIFICANCE} 的事件才会被收录为候选；不要把普通发布、合作、小幅基准提升或未被独立验证的预印本评到 70 以上。
 impact 使用本项目科技点尺度：常规突破 5-15，明显能力跃迁 20-60，历史级突破 80-200；不要一律填 10。
 contributionAi 表示关键认知突破由谁完成，AI 相关的重大进展应较高。不要凭空编造事实。`;
  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: prompt },
        { role: "user", content: JSON.stringify(items.map((x, i) => ({ i, title: x.title, summary: x.summary.slice(0, 300), source: x.source }))) },
      ],
    }),
    signal: AbortSignal.timeout(60_000),
  });
  if (!res.ok) throw new Error(`LLM ${res.status} ${await res.text()}`);
  const data = await res.json();
  const parsed = JSON.parse(data.choices?.[0]?.message?.content || "{}");
  return parsed.scores || [];
}

async function main() {
  fs.mkdirSync(CANDIDATES_DIR, { recursive: true });
  const existingEvents = JSON.parse(fs.readFileSync(EVENTS_PATH, "utf8"));
  const existingCandidates = fs.existsSync(CANDIDATES_DIR)
    ? fs.readdirSync(CANDIDATES_DIR).filter((f) => f.endsWith(".json")).map((f) => {
        try { return JSON.parse(fs.readFileSync(path.join(CANDIDATES_DIR, f), "utf8")); } catch { return null; }
      }).filter(Boolean)
    : [];

  const results = await Promise.allSettled(SOURCES.map(fetchSource));
  const fetched = [];
  results.forEach((r, i) => {
    if (r.status === "fulfilled") {
      console.log(`✓ ${SOURCES[i].name}: ${r.value.length} 条`);
      fetched.push(...r.value);
    } else {
      console.warn(`✗ ${SOURCES[i].name}: ${r.reason?.message || r.reason}`);
    }
  });

  // 去重
  const seen = [];
  const fresh = [];
  for (const item of fetched) {
    if (!item.title || item.title.length < 8) continue;
    const dup =
      existingEvents.some((e) => similarity(e.title, item.title) > 0.78) ||
      existingCandidates.some((c) => similarity(c.title, item.title) > 0.8) ||
      seen.some((t) => similarity(t, item.title) > 0.85);
    if (dup) continue;
    seen.push(item.title);
    fresh.push(item);
  }

  if (!fresh.length) {
    console.log("没有新的候选突破。");
    return;
  }

  // 先用启发式做预排序，确保官方发布/重大新闻能进入 LLM 评估名额
  const shortlist = fresh
    .map((item) => ({ item, s: heuristicScore(item).significance }))
    .sort((a, b) => b.s - a.s)
    .slice(0, 16)
    .map((x) => x.item);
  let scored;
  try {
    scored = await llmScore(shortlist);
  } catch (e) {
    console.warn(`LLM 评分失败，回退启发式：${e.message}`);
    scored = null;
  }

  const perSource = new Map();
  const candidates = shortlist
    .map((item, i) => {
      const s = scored?.find((x) => x.i === i);
      if (!s || !Number.isFinite(s.significance)) return { item, score: heuristicScore(item) };
      return {
        item,
        score: {
          significance: Math.max(0, Math.min(100, Number(s.significance))),
          impact: Math.max(5, Math.min(250, Math.round(Number(s.impact) || Number(s.significance) / 5))),
          contributionAi: Math.max(0, Math.min(1, Number(s.contributionAi))),
          reason: String(s.reason || "LLM 评估").slice(0, 120),
          confidence: ["high", "medium", "low"].includes(s.confidence) ? s.confidence : "medium",
          scoring: "llm",
          category: s.category || "其他",
        },
      };
    })
    .filter((x) => x.score.significance >= MIN_SIGNIFICANCE)
    .filter((x) => x.score.confidence !== "low")
    .sort((a, b) => b.score.significance - a.score.significance)
    .filter((x) => {
      // 单一来源最多 2 条，避免候选队列被一家公司的新闻刷屏
      const n = perSource.get(x.item.source) || 0;
      if (n >= PER_SOURCE_LIMIT) return false;
      perSource.set(x.item.source, n + 1);
      return true;
    })
    .slice(0, MAX_CANDIDATES);

  let written = 0;
  for (const { item, score } of candidates) {
    const id = `cand_${slug(item.title + item.publishedAt)}`;
    const file = path.join(CANDIDATES_DIR, `${id}.json`);
    if (fs.existsSync(file)) continue;
    const candidate = {
      id,
      title: item.title,
      url: item.url,
      source: item.source,
      publishedAt: item.publishedAt,
      summary: item.summary,
      category: score.category || "其他",
      significance: score.significance,
      impact: score.impact,
      contributionAi: score.contributionAi,
      reason: score.reason,
      confidence: score.confidence,
      scoring: score.scoring,
      status: "review",
      createdAt: new Date().toISOString(),
    };
    fs.writeFileSync(file, JSON.stringify(candidate, null, 2) + "\n", "utf8");
    written++;
  }
  console.log(`抓取 ${fetched.length} 条，去重后 ${fresh.length} 条，新增候选 ${written} 条。`);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
