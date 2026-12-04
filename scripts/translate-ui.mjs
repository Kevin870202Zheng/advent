import fs from "node:fs";

// 用 OpenAI 兼容模型批量翻译 UI 文案与文档，生成 src/lib/i18n-extra.ts
const source = fs.readFileSync(new URL("../src/lib/i18n.ts", import.meta.url), "utf8");
function objectAfter(marker, fromIndex = 0) {
  const start = source.indexOf(marker, fromIndex);
  if (start < 0) throw new Error(`missing ${marker}`);
  const from = source.indexOf("{", start);
  let depth = 0;
  for (let i = from; i < source.length; i++) {
    if (source[i] === "{") depth++;
    if (source[i] === "}") {
      depth--;
      if (depth === 0) return source.slice(from, i + 1);
    }
  }
  throw new Error(`unbalanced ${marker}`);
}
const ui = { en: Function(`return (${objectAfter("  en: {")})`)() };
const docsI18n = { en: Function(`return (${objectAfter("  en: {", source.indexOf("export const docsI18n"))})`)() };
const TARGETS = ["ko", "es", "fr", "de", "pt", "ru"];
const NAMES = { ko: "Korean", es: "Spanish", fr: "French", de: "German", pt: "Portuguese", ru: "Russian" };
const base = (process.env.LLM_BASE_URL || "http://192.168.80.81:3001/v1").replace(/\/$/, "");
const model = process.env.LLM_MODEL || "qwen3.8-flash-next-nvfp4";

async function ask(system, user) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(`${base}/chat/completions`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${process.env.LLM_API_KEY || ""}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0,
          response_format: { type: "json_object" },
          messages: [{ role: "system", content: system }, { role: "user", content: user }],
        }),
        signal: AbortSignal.timeout(300000),
      });
      if (!res.ok) throw new Error(`LLM ${res.status}: ${(await res.text()).slice(0, 300)}`);
      const data = await res.json();
      const text = data.choices?.[0]?.message?.content || "";
      const start = text.indexOf("{");
      const end = text.lastIndexOf("}");
      return JSON.parse(text.slice(start, end + 1));
    } catch (e) {
      if (attempt === 3) throw e;
      console.log(`retry ${attempt} after ${e.message.slice(0, 100)}`);
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
}

const cacheFile = new URL("./.ui-translation-cache.json", import.meta.url);
const cache = fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, "utf8")) : {};
const uiExtra = cache.ui || {};
const docsExtra = cache.docs || {};
const onlyArg = process.argv.indexOf("--only");
const only = onlyArg >= 0 ? process.argv[onlyArg + 1].split(",") : null;
for (const lang of TARGETS) {
  if (only && !only.includes(lang)) continue;
  if (uiExtra[lang] && docsExtra[lang]) { console.log(`${lang} cached`); continue; }
  const langName = NAMES[lang];
  const entries = Object.entries(ui.en);
  const dict = {};
  for (let i = 0; i < entries.length; i += 40) {
    const chunk = Object.fromEntries(entries.slice(i, i + 40));
    const out = await ask(
      `You are a professional software localizer. Translate the following JSON object of UI strings from English to ${langName}. Return a JSON object with exactly the same keys and translated string values. Keep placeholders like {n}, HTML-free plain text, and brand names unchanged. No explanations.`,
      JSON.stringify(chunk),
    );
    Object.assign(dict, out);
    console.log(`${lang} ui ${Math.min(i + 40, entries.length)}/${entries.length}`);
  }
  uiExtra[lang] = dict;

  const docs = await ask(
    `Translate the following documentation JSON from English to ${langName}. Preserve the exact structure: {title, sub, sections:[{title, body:string[]}]}. Translate every string. Keep code identifiers like impact and product names unchanged. Return only the translated JSON.`,
    JSON.stringify(docsI18n.en),
  );
  docsExtra[lang] = docs;
  fs.writeFileSync(cacheFile, JSON.stringify({ ui: uiExtra, docs: docsExtra }), "utf8");
  console.log(`${lang} docs done`);
}

const out = `// 由 scripts/translate-ui.mjs 生成；可人工润色后提交。
export const uiExtra: Record<string, Record<string, string>> = ${JSON.stringify(uiExtra, null, 2)};

export const docsI18nExtra: Record<string, {
  title: string;
  sub: string;
  sections: { title: string; body: string[] }[];
}> = ${JSON.stringify(docsExtra, null, 2)};
`;
fs.writeFileSync(new URL("../src/lib/i18n-extra.ts", import.meta.url), out, "utf8");
console.log("wrote src/lib/i18n-extra.ts");
