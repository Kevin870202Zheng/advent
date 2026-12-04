import fs from "node:fs";
import path from "node:path";

// 为 events.json 与 candidates/*.json 补齐 en/ja 文本（title / summary / narration）。
// 增量运行：已有译文的字段会跳过；新收录的事件或候选只需再次执行本脚本。
// 使用免费的 Google Translate gtx 端点，无需 API key。
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(process.cwd(), "data");
const EVENTS_PATH = path.join(DATA_DIR, "events.json");
const CANDIDATES_DIR = path.join(DATA_DIR, "candidates");
const FORCE = process.argv.includes("--force");
const USE_LLM = process.argv.includes("--llm");
const ALL_LANGS = ["en", "ja", "ko", "es", "fr", "de", "pt", "ru"];
const langsIndex = process.argv.findIndex((a) => a === "--langs" || a.startsWith("--langs="));
const TARGET_LANGS = langsIndex >= 0
  ? (process.argv[langsIndex].includes("=")
      ? process.argv[langsIndex].split("=")[1]
      : process.argv[langsIndex + 1]).split(",")
  : process.argv.includes("--all") ? ALL_LANGS : ["en", "ja"];
const limitArg = process.argv.indexOf("--limit");
const LIMIT = limitArg >= 0 ? Number(process.argv[limitArg + 1]) : Infinity;
const BATCH = process.argv.includes("--llm") ? 40 : 30;

const files = new Map();
function loadJson(file) {
  if (!files.has(file)) files.set(file, { data: JSON.parse(fs.readFileSync(file, "utf8")), dirty: false });
  return files.get(file);
}

const eventFile = loadJson(EVENTS_PATH);
const records = eventFile.data.slice(0, LIMIT).map((record) => ({
  file: eventFile, record, narrationField: "narration",
}));
if (fs.existsSync(CANDIDATES_DIR)) {
  for (const name of fs.readdirSync(CANDIDATES_DIR).filter((f) => f.endsWith(".json"))) {
    const file = loadJson(path.join(CANDIDATES_DIR, name));
    for (const record of Array.isArray(file.data) ? file.data : [file.data]) {
      records.push({ file, record, narrationField: "reason" });
    }
  }
}

/** @type {{ file: any, record: any, lang: "en"|"ja", field: string, text: string, sl: string, tl: string }[]} */
const jobs = [];
for (const { file, record, narrationField } of records) {
  const i18n = (record.i18n ||= {});
  const en = (i18n.en ||= {});
  const push = (lang, field, text, sl, tl) => {
    if (text && (FORCE || !i18n[lang]?.[field])) jobs.push({ file, record, lang, field, text, sl, tl });
  };
  // 英文标题沿用已有的 titleEn，无需机器翻译
  if (!en.title && (record.titleEn || record.title)) {
    en.title = record.titleEn || record.title;
    file.dirty = true;
  }
  for (const lang of TARGET_LANGS) {
    if (lang !== "en") {
      push(lang, "title", record.titleEn || record.title, "en", lang);
    }
    if (record.summary) push(lang, "summary", record.summary, "zh-CN", lang);
    if (record[narrationField]) push(lang, "narration", record[narrationField], "zh-CN", lang);
  }
}

async function translateBatch(texts, sl, tl) {
  const url = new URL("https://translate.googleapis.com/translate_a/single");
  url.searchParams.set("client", "gtx");
  url.searchParams.set("sl", sl);
  url.searchParams.set("tl", tl);
  url.searchParams.set("dt", "t");
  url.searchParams.set("q", texts.join("\n"));
  const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const lines = (data[0] || []).map((part) => part[0]).join("").split("\n");
  if (lines.length !== texts.length) throw new Error(`line count ${lines.length} != ${texts.length}`);
  return lines;
}

const LANG_NAMES = {
  "zh-CN": "Simplified Chinese", en: "English", ja: "Japanese", ko: "Korean",
  es: "Spanish", fr: "French", de: "German", pt: "Portuguese", ru: "Russian",
};

async function translateWithLLM(texts, sl, tl) {
  const base = (process.env.LLM_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const model = process.env.LLM_MODEL || "gpt-4o-mini";
  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${process.env.LLM_API_KEY || ""}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0,
      enable_thinking: false,
      messages: [
        {
          role: "system",
          content: `Translate each line from ${LANG_NAMES[sl] || sl} to ${LANG_NAMES[tl] || tl}. Output exactly one translated line per input line, in the same order. No numbering, no explanations. Keep proper nouns and technical terms accurate.`,
        },
        { role: "user", content: texts.join("\n") },
      ],
    }),
    signal: AbortSignal.timeout(120000),
  });
  if (!res.ok) throw new Error(`LLM ${res.status} ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  const lines = (data.choices?.[0]?.message?.content || "").split("\n").map((s) => s.trim());
  if (lines.length !== texts.length) throw new Error(`LLM returned ${lines.length} lines for ${texts.length} inputs`);
  return lines;
}

async function translateWithRetry(texts, sl, tl) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      return await (USE_LLM ? translateWithLLM : translateBatch)(texts, sl, tl);
    } catch (err) {
      if (attempt === 4) {
        // 最后手段：逐条翻译，避免整批失败
        if (texts.length === 1) throw err;
        const out = [];
        for (const text of texts) out.push((await translateWithRetry([text], sl, tl))[0]);
        return out;
      }
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
}

// 按语言对分组，减少请求数
const groups = new Map();
for (const job of jobs) {
  const key = `${job.sl}|${job.tl}`;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(job);
}

const CONCURRENCY = USE_LLM ? 4 : 1;
let done = 0;
for (const [key, groupJobs] of groups) {
  const [sl, tl] = key.split("|");
  const chunks = [];
  for (let i = 0; i < groupJobs.length; i += BATCH) chunks.push(groupJobs.slice(i, i + BATCH));
  for (let i = 0; i < chunks.length; i += CONCURRENCY) {
    const batch = chunks.slice(i, i + CONCURRENCY);
    const results = await Promise.all(batch.map((chunk) => translateWithRetry(chunk.map((j) => j.text), sl, tl)));
    batch.forEach((chunk, ci) => {
      chunk.forEach((job, idx) => {
        const i18n = (job.record.i18n ||= {});
        const bucket = (i18n[job.lang] ||= {});
        bucket[job.field] = results[ci][idx];
        job.file.dirty = true;
      });
      done += chunk.length;
    });
    console.log(`translated ${done}/${jobs.length} (${tl})`);
  }
}

for (const [file, content] of files) {
  if (content.dirty) fs.writeFileSync(file, JSON.stringify(content.data, null, 2) + "\n", "utf8");
}
console.log(`done: ${jobs.length} strings translated across ${records.length} records -> ${DATA_DIR}`);
