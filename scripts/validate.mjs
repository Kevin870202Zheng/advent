import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, "data");
const events = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "events.json"), "utf8"));

const problems = [];
const ids = new Set();
let points = 0;
for (const e of events) {
  if (ids.has(e.id)) problems.push(`重复 id: ${e.id}`);
  ids.add(e.id);
  for (const key of ["year", "dateLabel", "title", "titleEn", "era", "category", "impact", "contribution", "dimensions", "summary", "narration", "confidence"]) {
    if (e[key] === undefined || e[key] === null) problems.push(`${e.id} 缺少 ${key}`);
  }
  const sum = e.contribution.human + e.contribution.ai;
  if (Math.abs(sum - 1) > 0.001) problems.push(`${e.id} 贡献比例之和为 ${sum}`);
  if (!Number.isFinite(e.impact) || e.impact <= 0) problems.push(`${e.id} impact 非法`);
  if (e.speculative && e.era !== "推演") problems.push(`${e.id} 推演标记与纪元不符`);
  points += e.impact;
}

const sorted = [...events].sort((a, b) => a.year - b.year);
for (let i = 1; i < sorted.length; i++) {
  if (sorted[i].year < sorted[i - 1].year) problems.push(`时间顺序异常: ${sorted[i].id}`);
}

console.log(`事件 ${events.length} 条，累计科技点 ${points}，问题 ${problems.length} 条`);
problems.forEach((p) => console.error("  ✗", p));
process.exitCode = problems.length ? 1 : 0;
