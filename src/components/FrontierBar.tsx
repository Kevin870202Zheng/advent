"use client";

import { useState } from "react";
import type { TechEvent } from "@/lib/types";
import { useLang, useT } from "./i18n-context";
import { localizeEvent } from "@/lib/i18n";

function LabLogo({ domain, name }: { domain: string; name: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <span className="lab-logo lab-logo-fallback" aria-hidden="true">{name.slice(0, 1)}</span>;
  }
  return (
    <img
      className="lab-logo"
      src={`https://www.google.com/s2/favicons?domain=${domain}&sz=64`}
      alt=""
      aria-hidden="true"
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

// 按各实验室最强模型在 Artificial Analysis Intelligence Index v5 上的公开分数排序（2026-12）
// 同一实验室只取其最强模型；分数相同的按榜单原始顺序列出
const labs = [
  { rank: 1, name: "Anthropic", model: "Claude Fable 5.2", score: 65, note: "当前智能上限，推理与编程全面领先", noteEn: "Current capability ceiling; leads reasoning and coding", noteJa: "現在の能力上限。推論とコーディングでリード", href: "https://www.anthropic.com/", domain: "anthropic.com" },
  { rank: 2, name: "OpenAI", model: "GPT-6.2 Astra", score: 62, note: "综合第二，数学与长上下文突出", noteEn: "Second overall; strong in math and long context", noteJa: "総合2位。数学と長文脈に強み", href: "https://openai.com/", domain: "openai.com" },
  { rank: 3, name: "Google", model: "Gemini 4 Neon", score: 62, note: "并列第二梯队，速度优势明显", noteEn: "Tier-two tie with a clear speed advantage", noteJa: "2番手タイム。速度で優位", href: "https://deepmind.google/", domain: "deepmind.google" },
  { rank: 4, name: "Meta", model: "Muse Wonder Full", score: 50, note: "开放与自研路线的前沿代表", noteEn: "Frontier lab combining open and in-house models", noteJa: "オープンと自社開発の両輪", href: "https://ai.meta.com/", domain: "meta.com" },
  { rank: 5, name: "Moonshot AI", model: "Kimi K3.1 Pro", score: 47, note: "公开榜单上最强的开放权重模型", noteEn: "Strongest open-weight model on public leaderboards", noteJa: "公開ランキング最強のオープン重みモデル", href: "https://www.moonshot.cn/", domain: "moonshot.cn" },
  { rank: 6, name: "Alibaba · Qwen", model: "Qwen4 Max", score: 43, note: "通义千问旗舰，开放权重生态", noteEn: "Flagship Qwen model with a broad open ecosystem", noteJa: "Qwen 旗艦、オープン重みエコシステム", href: "https://qwenlm.github.io/", domain: "alibabacloud.com" },
  { rank: 7, name: "StepFun", model: "Step 5", score: 40, note: "阶跃星辰，聚焦中文推理", noteEn: "StepFun, focused on Chinese-language reasoning", noteJa: "StepFun、中国語推論に注力", href: "https://www.stepfun.com/", domain: "stepfun.com" },
  { rank: 8, name: "Amazon", model: "Ergo", score: 38, note: "自研模型，依托 AWS 平台", noteEn: "In-house models backed by the AWS platform", noteJa: "AWS 基盤の自社モデル", href: "https://aws.amazon.com/ai/", domain: "amazon.com" },
  { rank: 9, name: "xAI", model: "Grok 4.7", score: 35, note: "超大规模训练集群驱动", noteEn: "Driven by a huge training cluster", noteJa: "大規模学習クラスタが原動力", href: "https://x.ai/", domain: "x.ai" },
  { rank: 10, name: "Tencent", model: "Hy4", score: 35, note: "混元大模型，多模态布局", noteEn: "Hunyuan models with a multimodal roadmap", noteJa: "混元モデル、マルチモーダル展開", href: "https://www.tencentcloud.com/products/hunyuan", domain: "tencent.com" },
  { rank: 11, name: "DeepSeek", model: "V4.1 Flash 1017 Max", score: 32, note: "开放权重与推理成本的推动者", noteEn: "Driver of open weights and cheaper reasoning", noteJa: "オープン重みと低コスト推論の推進役", href: "https://www.deepseek.com/", domain: "deepseek.com" },
  { rank: 12, name: "Zhipu AI", model: "GLM-5.3 Max", score: 32, note: "GLM 系列开放模型", noteEn: "Open GLM model family", noteJa: "GLM オープンモデル群", href: "https://www.zhipuai.cn/", domain: "zhipuai.cn" },
  { rank: 13, name: "Baidu", model: "ERNIE 5.5 Flash", score: 31, note: "文心大模型，知识与搜索结合", noteEn: "ERNIE combines knowledge and search", noteJa: "文心、知識と検索を融合", href: "https://ernie.baidu.com/", domain: "baidu.com" },
  { rank: 14, name: "MiniMax", model: "M3.1 Flash", score: 29, note: "高效稀疏模型与语音技术", noteEn: "Efficient sparse models and speech technology", noteJa: "高効率スパースモデルと音声技術", href: "https://www.minimaxi.com/", domain: "minimaxi.com" },
  { rank: 15, name: "Mistral AI", model: "Mistral Large 4", score: 26, note: "欧洲开放权重代表", noteEn: "Europe's leading open-weight lab", noteJa: "欧州のオープン重み代表", href: "https://mistral.ai/", domain: "mistral.ai" },
  { rank: 16, name: "NVIDIA", model: "Nemotron 3 Ultra", score: 12, note: "硬件与模型协同", noteEn: "Co-design of hardware and models", noteJa: "ハードウェアとモデルの協調", href: "https://www.nvidia.com/ai/", domain: "nvidia.com" },
];

export default function FrontierBar({
  events,
  onSelectEvent,
}: {
  events: TechEvent[];
  onSelectEvent: (id: string) => void;
}) {
  const t = useT();
  const lang = useLang();
  const latest = [...events].sort((a, b) => b.year - a.year).slice(0, 4);
  const [start, setStart] = useState(0);
  const visible = labs.slice(start, start + 3);

  return (
    <div className="frontier">
      <section className="frontier-card">
        <div className="frontier-head">
          <span className="frontier-label">{t("frontier.latest")}</span>
          <span className="frontier-sub">{t("frontier.latestSub")}</span>
        </div>
        <div className="frontier-list">
          {latest.map((e) => {
            const text = localizeEvent(e, lang);
            return (
              <button key={e.id} className="frontier-item" onClick={() => onSelectEvent(e.id)}>
                <span className="frontier-date">{text.dateLabel}</span>
                <span className="frontier-title">{text.title}</span>
                <span className="frontier-ai">AI {(e.contribution.ai * 100).toFixed(0)}%</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="frontier-card">
        <div className="frontier-head">
          <span className="frontier-label">{t("frontier.labs")}</span>
          <span className="frontier-sub">{t("frontier.labsSub")}</span>
        </div>
        <div className="lab-window">
          {visible.map((l) =>
            l.rank === 1 ? (
              <a key={l.name} className="lab-top" href={l.href} target="_blank" rel="noreferrer">
                <div className="lab-top-mark">
                  <LabLogo domain={l.domain} name={l.name} />
                  <span className="lab-top-rank">01</span>
                </div>
                <div className="lab-top-body">
                  <div className="lab-top-name">{l.name}</div>
                  <div className="lab-top-model">{l.model}</div>
                  <div className="lab-top-note">{lang === "zh" ? l.note : lang === "en" ? l.noteEn : l.noteJa}</div>
                </div>
                <div className="lab-top-score"><strong>{l.score}</strong><span>INTELLIGENCE</span></div>
              </a>
            ) : (
              <a key={l.name} className="lab-item" href={l.href} target="_blank" rel="noreferrer">
                <LabLogo domain={l.domain} name={l.name} />
                <span className="lab-rank">{String(l.rank).padStart(2, "0")}</span>
                <span className="lab-name">{l.name}</span>
                <span className="lab-model">{l.model}</span>
                <span className="lab-score">{l.score}</span>
                <span className="lab-note">{lang === "zh" ? l.note : lang === "en" ? l.noteEn : l.noteJa}</span>
              </a>
            ),
          )}
        </div>
        <div className="lab-pager">
          <button aria-label={t("frontier.prev")} disabled={start === 0} onClick={() => setStart((s) => Math.max(0, s - 1))}>←</button>
          <input
            type="range"
            min={0}
            max={labs.length - 3}
            value={start}
            onChange={(e) => setStart(Number(e.target.value))}
            aria-label={t("frontier.drag")}
          />
          <button aria-label={t("frontier.next")} disabled={start >= labs.length - 3} onClick={() => setStart((s) => Math.min(labs.length - 3, s + 1))}>→</button>
          <span>{String(visible[0].rank).padStart(2, "0")}–{String(visible[visible.length - 1].rank).padStart(2, "0")} / {labs.length}</span>
        </div>
        <div className="lab-source">
          {t("frontier.source")}<a href="https://artificialanalysis.ai/leaderboards/models" target="_blank" rel="noreferrer">Artificial Analysis {t("frontier.indexName")} v5 ↗</a>
          <span>2026-12 · {t("frontier.dateNote")}</span>
        </div>
      </section>
    </div>
  );
}
