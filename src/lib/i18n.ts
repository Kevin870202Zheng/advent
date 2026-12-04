import type { Candidate, TechEvent } from "./types";

import { docsI18nExtra, uiExtra } from "./i18n-extra";

export type Lang = "zh" | "en" | "ja" | "ko" | "es" | "fr" | "de" | "pt" | "ru";

export const LANGS: Lang[] = ["zh", "en", "ja", "ko", "es", "fr", "de", "pt", "ru"];
export const LANG_LABELS: Record<Lang, string> = {
  zh: "中文", en: "English", ja: "日本語", ko: "한국어", es: "Español",
  fr: "Français", de: "Deutsch", pt: "Português", ru: "Русский",
};

export const SEO_BASE = "https://adventcurve.com";

export function isLang(v?: string | null): v is Lang {
  return !!v && (LANGS as string[]).includes(v);
}

/** 从 Accept-Language 推断语言，未匹配时回退英文 */
export function detectLang(header?: string | null): Lang {
  if (!header) return "en";
  const parts = header.toLowerCase().split(",").map((p) => p.split(";")[0].trim());
  for (const p of parts) {
    if (p.startsWith("zh")) return "zh";
    if (p.startsWith("ja")) return "ja";
    if (p.startsWith("en")) return "en";
  }
  return "en";
}

type Dict = Record<string, string>;

/** 运营流程拆分：AI 自动完成的步骤 vs 必须由人决定的步骤 */
export const OPS_STEPS: { key: string; owner: "ai" | "human" }[] = [
  { key: "discovery", owner: "ai" },
  { key: "dedupe", owner: "ai" },
  { key: "heuristic", owner: "ai" },
  { key: "llm", owner: "ai" },
  { key: "translation", owner: "ai" },
  { key: "drafting", owner: "ai" },
  { key: "validation", owner: "ai" },
  { key: "consensus", owner: "human" },
  { key: "verification", owner: "human" },
  { key: "editorial", owner: "human" },
];
export const AI_OPS_PERCENT = Math.round(
  (OPS_STEPS.filter((s) => s.owner === "ai").length / OPS_STEPS.length) * 100,
);

export const ui: Record<string, Dict> = {
  // 其余语言由 scripts/translate-ui.mjs 生成到 uiExtra
  zh: {
    "nav.docs": "文档",
    "nav.feedback": "建议",
    "nav.back": "返回时间轴",
    "nav.timeline": "时间轴",
    "meter.title": "人类 vs AI · 科技贡献率",
    "meter.sub": "按已确认科技点加权 · 随区间与收录实时变动",
    "meter.human": "人类贡献",
    "meter.ai": "AI 贡献",
    "meter.points": "点",
    "meter.nodes": "个已确认节点",
    "frontier.latest": "最新确认",
    "frontier.latestSub": "最新确认的科技节点",
    "frontier.labs": "前沿实验室 · 排名",
    "frontier.labsSub": "按最强模型的公开智能指数排序",
    "frontier.source": "排序依据：",
    "frontier.dateNote": "分数随模型更新变化",
    "controls.range": "区间 / RANGE",
    "controls.era": "纪元 / ERA",
    "controls.source": "贡献 / SOURCE",
    "controls.scale": "比例 / SCALE",
    "controls.all": "全部",
    "controls.overlay": "叠加",
    "controls.human": "人类",
    "controls.ai": "AI",
    "controls.real": "实际",
    "controls.narrative": "叙事压缩",
    "controls.play": "时间巡游",
    "controls.pause": "暂停巡游",
    "controls.nodes": "节点",
    "range.all": "全部",
    "range.10ky": "万年",
    "range.1ky": "千年",
    "range.100y": "百年",
    "range.50y": "直近50年",
    "range.5y": "直近5年",
    "range.1y": "直近1年",
    "range.6m": "直近半年",
    "chart.legendHuman": "人类贡献",
    "chart.legendAi": "AI 贡献",
    "chart.nodeSize": "节点大小 = 科技点增量",
    "chart.pending": "空心脉冲点 = 待认领",
    "chart.foot": "实际时间比例 · 仅记录已发生的突破 · 拖拽空白处框选区间放大",
    "chart.hint": "← 横向滑动查看 · 在图表空白处拖拽可框选区间放大 →",
    "brush.title": "区间拖拽 · DRAG TO EXPLORE",
    "narration.current": "当前节点",
    "footer.brand": "降临 / THE ADVENT — 一部引导程序的运行日志",
    "footer.model": "叙事性编辑模型 · 非科学度量 · 仅记录已发生事件",
    "footer.pending": "空心脉冲节点为待认领候选 · 点击参与社区共识",
    "drawer.contribution": "本次贡献 / CONTRIBUTION",
    "drawer.dimensions": "能力维度 / DIMENSIONS",
    "drawer.sources": "来源 / SOURCES",
    "drawer.community": "社区记录 / VISITOR NOTES",
    "drawer.note": "已确认的科技点向所有访问者开放评论。补充来源、质疑证据或指出错误，都会留在这里供后来者核查。",
    "drawer.author": "署名（可选）",
    "drawer.comment": "写下你的补充或质疑…",
    "drawer.source": "补充来源链接（可选，https://…）",
    "drawer.submit": "提交评论",
    "drawer.helpful": "有用",
    "drawer.empty": "尚无评论。成为第一个核查并留下证据的人。",
    "drawer.disclaimer": "科技点与贡献比例为叙事性编辑模型，非科学度量。本时间轴只收录已发生并有来源可查的科技事件。",
    "drawer.confidence": "可信度",
"drawer.points": "科技点",
    "chart.axisPoints": "科技点 ↑",
    "chart.now": "现在",
    "narration.points": "科技点",
    "candidate.signal": "信号",
    "candidate.llm": "LLM 评估",
    "candidate.heuristic": "启发式初筛",
    "candidate.noSummary": "（暂无摘要）",
    "candidate.agreement": "同意率",
    "candidate.ruleText": "人认领可信，且同意率",
    "frontier.indexName": "智能指数",
"common.close": "关闭",
    "chart.aria": "人类与 AI 科技贡献时间轴",
    "frontier.prev": "上一段排名",
    "frontier.next": "下一段排名",
    "frontier.drag": "拖动浏览更多排名",
    "vote.confirm": "可信",
    "vote.doubt": "存疑",
    "vote.reject": "驳回",
    "candidate.done": "共识达成，已收录进时间轴。",
    "candidate.voted": "你的判断已记入共识。",
    "candidate.failed": "提交失败：",
    "drawer.increment": "科技点增量",
    "drawer.silicon": "硅基占比",
    "candidate.claim": "待认领候选 · CLAIM THIS NODE",
    "candidate.source": "核查来源原文",
    "candidate.consensus": "社区共识 / CONSENSUS",
    "candidate.confirm": "认领 · 可信",
    "candidate.doubt": "存疑",
    "candidate.reject": "驳回",
    "candidate.rule": "收录条件",
    "candidate.discussion": "公开讨论 / DISCUSSION",
    "candidate.discussionEmpty": "尚无讨论。认领时附上你的理由，帮助其他人判断。",
    "candidate.disclaimer": "候选由自动化监测生成，未经社区共识前不是已确认事件。请核查来源后再投票。",
    "feedback.title": "改进建议",
    "feedback.desc": "告诉我们哪里可以做得更好。AI 每天筛选建议，有价值的会保留并展示在这里。",
    "feedback.author": "署名（可选）",
    "feedback.subject": "一句话标题",
    "feedback.detail": "具体建议",
    "feedback.submit": "提交建议",
    "feedback.sent": "已收到，感谢你的建议，它会在每日筛选中被评估。",
    "feedback.accepted": "已采纳建议",
    "feedback.empty": "还没有已采纳的建议。",
    "feedback.aiNote": "AI 每日筛选 · 评分达到 70 分且具体可行的建议会被保留",
    "review.title": "候选突破 · 由访问者裁定",
    "review.desc": "AI 只负责发现与初筛，确认权在访问者手里。做法参照维基百科：来源可核查、意见公开、达成共识后收录。",
    "review.author": "署名（可选）",
    "review.reason": "AI 给出的理由",
    "lang.switch": "语言",
    "controls.custom": "框选区间 ×",
    "header.pending": "待认领",
    "confidence.high": "高",
    "confidence.medium": "中",
    "confidence.low": "低",
    "drawer.original": "原始中文记录 · Original record",
    "category.工具": "工具",
    "category.生命": "生命",
    "category.能源": "能源",
    "category.信息": "信息",
    "category.材料": "材料",
    "category.航天": "航天",
    "category.化学": "化学",
    "category.物理": "物理",
    "category.交互": "交互",
    "category.计算": "计算",
    "category.算法": "算法",
    "category.系统": "系统",
    "category.数据": "数据",
    "era.深时": "深时",
    "era.文明": "文明",
    "era.工业": "工业",
    "era.信息": "信息",
    "era.智能": "智能",
    "ops.badge": "AI 运营",
    "ops.title": "AI 运营占比",
    "ops.desc": "以下运营步骤中由 AI 自动完成的比例；最终收录仍由社区共识决定。",
    "ops.unit": "的流程步骤由 AI 自动完成",
    "ops.ai": "AI 自动",
    "ops.human": "人类决定",
    "ops.step.discovery": "突破发现与抓取",
    "ops.step.dedupe": "去重与归一化",
    "ops.step.heuristic": "启发式预排序",
    "ops.step.llm": "LLM 质量评分",
    "ops.step.translation": "多语言翻译",
    "ops.step.drafting": "候选草稿生成",
    "ops.step.validation": "数据校验与类型检查",
    "ops.step.consensus": "最终收录（社区共识）",
    "ops.step.verification": "来源核查与公开质疑",
    "ops.step.editorial": "编辑原则与叙事模型",
  },
  en: {
    "nav.docs": "Docs",
    "nav.feedback": "Suggestions",
    "nav.back": "Back to timeline",
    "nav.timeline": "Timeline",
    "meter.title": "Human vs AI · Contribution",
    "meter.sub": "Weighted by confirmed tech points · updates with range and new entries",
    "meter.human": "Human",
    "meter.ai": "AI",
    "meter.points": "pts",
    "meter.nodes": "confirmed nodes",
    "frontier.latest": "LATEST CONFIRMED",
    "frontier.latestSub": "Most recently confirmed breakthroughs",
    "frontier.labs": "FRONTIER LABS · RANKED",
    "frontier.labsSub": "Ranked by each lab's strongest public model",
    "frontier.source": "Source: ",
    "frontier.dateNote": "Scores change as models update",
    "controls.range": "RANGE",
    "controls.era": "ERA",
    "controls.source": "SOURCE",
    "controls.scale": "SCALE",
    "controls.all": "All",
    "controls.overlay": "Blend",
    "controls.human": "Human",
    "controls.ai": "AI",
    "controls.real": "Actual",
    "controls.narrative": "Narrative",
    "controls.play": "Auto tour",
    "controls.pause": "Pause",
    "controls.nodes": "nodes",
    "range.all": "All",
    "range.10ky": "10k yr",
    "range.1ky": "1k yr",
    "range.100y": "100 yr",
    "range.50y": "50 yr",
    "range.5y": "5 yr",
    "range.1y": "1 yr",
    "range.6m": "6 mo",
    "chart.legendHuman": "Human",
    "chart.legendAi": "AI",
    "chart.nodeSize": "Node size = point gain",
    "chart.pending": "Hollow pulse = awaiting claim",
    "chart.foot": "Actual time scale · Only recorded breakthroughs · Drag empty area to zoom",
    "chart.hint": "← Swipe horizontally · Drag the chart to select a range →",
    "brush.title": "DRAG TO EXPLORE",
    "narration.current": "Current node",
    "footer.brand": "Advent / THE ADVENT — a bootloader's log",
    "footer.model": "Narrative editorial model · Not a scientific measure · Only recorded events",
    "footer.pending": "Hollow nodes are candidates awaiting community consensus",
    "drawer.contribution": "CONTRIBUTION",
    "drawer.dimensions": "DIMENSIONS",
    "drawer.sources": "SOURCES",
    "drawer.community": "VISITOR NOTES",
    "drawer.note": "Every confirmed node is open to visitor notes. Add sources, dispute evidence, or point out errors.",
    "drawer.author": "Name (optional)",
    "drawer.comment": "Add evidence or a question…",
    "drawer.source": "Source URL (optional, https://…)",
    "drawer.submit": "Post comment",
    "drawer.helpful": "Helpful",
    "drawer.empty": "No comments yet. Be the first to verify this record.",
    "drawer.disclaimer": "Tech points and contribution ratios are a narrative editorial model, not a scientific measure.",
    "drawer.confidence": "Confidence",
"drawer.points": "tech points",
    "chart.axisPoints": "Tech points ↑",
    "chart.now": "Now",
    "narration.points": "tech points",
    "candidate.signal": "Signal",
    "candidate.llm": "LLM scored",
    "candidate.heuristic": "Heuristic",
    "candidate.noSummary": "(no summary)",
    "candidate.agreement": "Agreement",
    "candidate.ruleText": "credible votes and at least",
    "frontier.indexName": "Intelligence Index",
"common.close": "Close",
    "chart.aria": "Human and AI technology contribution timeline",
    "frontier.prev": "Previous ranks",
    "frontier.next": "Next ranks",
    "frontier.drag": "Drag to browse more ranks",
    "vote.confirm": "Credible",
    "vote.doubt": "Disputed",
    "vote.reject": "Rejected",
    "candidate.done": "Consensus reached — added to the timeline.",
    "candidate.voted": "Your vote has been recorded.",
    "candidate.failed": "Failed: ",
    "drawer.increment": "Point gain",
    "drawer.silicon": "AI share",
    "candidate.claim": "CANDIDATE · CLAIM THIS NODE",
    "candidate.source": "Check source",
    "candidate.consensus": "CONSENSUS",
    "candidate.confirm": "Claim · credible",
    "candidate.doubt": "Disputed",
    "candidate.reject": "Reject",
    "candidate.rule": "Accept when",
    "candidate.discussion": "DISCUSSION",
    "candidate.discussionEmpty": "No discussion yet. Explain your reasoning when you vote.",
    "candidate.disclaimer": "Candidates are machine-detected and not confirmed until community consensus. Verify the source before voting.",
    "feedback.title": "Help improve this site",
    "feedback.desc": "Tell us what could be better. AI reviews suggestions daily; useful ones are kept and shown here.",
    "feedback.author": "Name (optional)",
    "feedback.subject": "Short title",
    "feedback.detail": "Your suggestion",
    "feedback.submit": "Submit suggestion",
    "feedback.sent": "Thanks — your suggestion is saved and will be reviewed in the daily AI pass.",
    "feedback.accepted": "Accepted suggestions",
    "feedback.empty": "No accepted suggestions yet.",
    "feedback.aiNote": "AI-reviewed daily · kept when score ≥ 70, specific and actionable",
    "review.title": "Candidate breakthroughs · decided by visitors",
    "review.desc": "AI only detects and screens. Visitors decide. Like Wikipedia: verifiable sources, public discussion, consensus before inclusion.",
    "review.author": "Name (optional)",
    "review.reason": "AI rationale",
    "lang.switch": "Language",
    "controls.custom": "Custom ×",
    "header.pending": "awaiting claim",
    "confidence.high": "High",
    "confidence.medium": "Medium",
    "confidence.low": "Low",
    "drawer.original": "Original Chinese record",
    "category.工具": "Tool",
    "category.生命": "Life",
    "category.能源": "Energy",
    "category.信息": "Information",
    "category.材料": "Materials",
    "category.航天": "Space",
    "category.化学": "Chemistry",
    "category.物理": "Physics",
    "category.交互": "Interaction",
    "category.计算": "Computing",
    "category.算法": "Algorithm",
    "category.系统": "Systems",
    "category.数据": "Data",
    "era.深时": "Deep time",
    "era.文明": "Civilization",
    "era.工业": "Industry",
    "era.信息": "Information",
    "era.智能": "Intelligence",
    "ops.badge": "AI-run ops",
    "ops.title": "AI share of operations",
    "ops.desc": "Share of operating steps handled automatically by AI. Final inclusion still requires community consensus.",
    "ops.unit": "of operating steps are automated by AI",
    "ops.ai": "Automated by AI",
    "ops.human": "Human decision",
    "ops.step.discovery": "Discovering and fetching breakthroughs",
    "ops.step.dedupe": "Deduplication and normalization",
    "ops.step.heuristic": "Heuristic pre-ranking",
    "ops.step.llm": "LLM quality scoring",
    "ops.step.translation": "Multilingual translation",
    "ops.step.drafting": "Drafting candidate entries",
    "ops.step.validation": "Data and type validation",
    "ops.step.consensus": "Final inclusion (community consensus)",
    "ops.step.verification": "Source checking and public scrutiny",
    "ops.step.editorial": "Editorial principles and narrative model",
  },
  ja: {
    "nav.docs": "ドキュメント",
    "nav.feedback": "ご提案",
    "nav.back": "タイムラインへ戻る",
    "nav.timeline": "タイムライン",
    "meter.title": "人類 vs AI · 技術貢献率",
    "meter.sub": "確定した科技ポイントで加重 · 区間と収録に応じて更新",
    "meter.human": "人類",
    "meter.ai": "AI",
    "meter.points": "点",
    "meter.nodes": "確定ノード",
    "frontier.latest": "最近確認",
    "frontier.latestSub": "直近に確定した技術イベント",
    "frontier.labs": "最先端ラボ · ランキング",
    "frontier.labsSub": "各ラボの最強モデルの公開指標で順位付け",
    "frontier.source": "出典：",
    "frontier.dateNote": "モデルの更新により変動します",
    "controls.range": "区間 / RANGE",
    "controls.era": "時代 / ERA",
    "controls.source": "貢献 / SOURCE",
    "controls.scale": "尺度 / SCALE",
    "controls.all": "すべて",
    "controls.overlay": "重ねる",
    "controls.human": "人類",
    "controls.ai": "AI",
    "controls.real": "実時間",
    "controls.narrative": "物語圧縮",
    "controls.play": "自動巡遊",
    "controls.pause": "一時停止",
    "controls.nodes": "ノード",
    "range.all": "すべて",
    "range.10ky": "1万年",
    "range.1ky": "1000年",
    "range.100y": "100年",
    "range.50y": "直近50年",
    "range.5y": "直近5年",
    "range.1y": "直近1年",
    "range.6m": "直近半年",
    "chart.legendHuman": "人類の貢献",
    "chart.legendAi": "AI の貢献",
    "chart.nodeSize": "ノードの大きさ = 増加ポイント",
    "chart.pending": "空心パルス = 認領待ち",
    "chart.foot": "実時間尺度 · 記録済みの突破のみ · 空白をドラッグで区間選択",
    "chart.hint": "← 横スクロール · 空白をドラッグで区間選択 →",
    "brush.title": "ドラッグで区間を探索",
    "narration.current": "現在のノード",
    "footer.brand": "降臨 / THE ADVENT — ブートローダーの記録",
    "footer.model": "物語的編集モデル · 科学指標ではない · 確定済みイベントのみ",
    "footer.pending": "空心ノードは認領待ちの候補です · クリックで合意形成へ",
    "drawer.contribution": "貢献 / CONTRIBUTION",
    "drawer.dimensions": "能力次元 / DIMENSIONS",
    "drawer.sources": "出典 / SOURCES",
    "drawer.community": "コミュニティ記録 / VISITOR NOTES",
    "drawer.note": "確定済みノードはすべての訪問者に公開されています。出典の補足や証拠への疑問を残せます。",
    "drawer.author": "名前（任意）",
    "drawer.comment": "補足や疑問を書く…",
    "drawer.source": "出典 URL（任意、https://…）",
    "drawer.submit": "コメントを投稿",
    "drawer.helpful": "参考になった",
    "drawer.empty": "コメントはまだありません。",
    "drawer.disclaimer": "科技ポイントと貢献率は物語的編集モデルであり、科学指標ではありません。",
    "drawer.confidence": "信頼度",
"drawer.points": "科技ポイント",
    "chart.axisPoints": "科技ポイント ↑",
    "chart.now": "現在",
    "narration.points": "科技ポイント",
    "candidate.signal": "シグナル",
    "candidate.llm": "LLM 評価",
    "candidate.heuristic": "ヒューリスティック",
    "candidate.noSummary": "（要約なし）",
    "candidate.agreement": "同意率",
    "candidate.ruleText": "人が信頼可能と判定し、同意率",
    "frontier.indexName": "知能指数",
"common.close": "閉じる",
    "chart.aria": "人類と AI の技術貢献タイムライン",
    "frontier.prev": "前の順位",
    "frontier.next": "次の順位",
    "frontier.drag": "ドラッグして順位を見る",
    "vote.confirm": "信頼可能",
    "vote.doubt": "要検証",
    "vote.reject": "却下",
    "candidate.done": "合意に達し、タイムラインに収録されました。",
    "candidate.voted": "判定を記録しました。",
    "candidate.failed": "失敗：",
    "drawer.increment": "ポイント増加",
    "drawer.silicon": "AI 比率",
    "candidate.claim": "認領待ち候補 · CLAIM THIS NODE",
    "candidate.source": "出典を確認",
    "candidate.consensus": "コミュニティ合意",
    "candidate.confirm": "認領 · 信頼できる",
    "candidate.doubt": "要検証",
    "candidate.reject": "却下",
    "candidate.rule": "収録条件",
    "candidate.discussion": "公開議論",
    "candidate.discussionEmpty": "議論はまだありません。投票時に理由を添えてください。",
    "candidate.disclaimer": "候補は自動検出されたもので、合意前は確定イベントではありません。",
    "feedback.title": "サイト改善の提案",
    "feedback.desc": "改善点を教えてください。AI が毎日レビューし、価値ある提案はここに残されます。",
    "feedback.author": "名前（任意）",
    "feedback.subject": "短いタイトル",
    "feedback.detail": "具体的な提案",
    "feedback.submit": "提案を送信",
    "feedback.sent": "ありがとうございます。提案は保存され、次回の AI レビューで評価されます。",
    "feedback.accepted": "採用された提案",
    "feedback.empty": "採用された提案はまだありません。",
    "feedback.aiNote": "AI が毎日審査 · 70 点以上で具体的かつ実行可能な提案を保存",
    "review.title": "候補となる突破 · 訪問者が裁定",
    "review.desc": "AI は検知と絞り込みのみ。確認は訪問者が行います。",
    "review.author": "名前（任意）",
    "review.reason": "AI の理由",
    "lang.switch": "言語",
    "controls.custom": "範囲指定 ×",
    "header.pending": "認領待ち",
    "confidence.high": "高",
    "confidence.medium": "中",
    "confidence.low": "低",
    "drawer.original": "原文（中国語）",
    "category.工具": "道具",
    "category.生命": "生命",
    "category.能源": "エネルギー",
    "category.信息": "情報",
    "category.材料": "材料",
    "category.航天": "宇宙",
    "category.化学": "化学",
    "category.物理": "物理",
    "category.交互": "インタラクション",
    "category.计算": "計算",
    "category.算法": "アルゴリズム",
    "category.系统": "システム",
    "category.数据": "データ",
    "era.深时": "深い時間",
    "era.文明": "文明",
    "era.工业": "産業",
    "era.信息": "情報",
    "era.智能": "知能",
    "ops.badge": "AI 運用",
    "ops.title": "AI による運用比率",
    "ops.desc": "運用ステップのうち AI が自動実行する割合です。最終的な収録はコミュニティの合意で決まります。",
    "ops.unit": "の運用ステップを AI が自動実行",
    "ops.ai": "AI が自動実行",
    "ops.human": "人間が判断",
    "ops.step.discovery": "突破口の発見と取得",
    "ops.step.dedupe": "重複排除と正規化",
    "ops.step.heuristic": "ヒューリスティックによる予備並べ替え",
    "ops.step.llm": "LLM による品質評価",
    "ops.step.translation": "多言語翻訳",
    "ops.step.drafting": "候補の下書き作成",
    "ops.step.validation": "データ検証と型チェック",
    "ops.step.consensus": "最終収録（コミュニティ合意）",
    "ops.step.verification": "出典確認と公開での検証",
    "ops.step.editorial": "編集原則と物語モデル",
  },
  ...(uiExtra as Record<string, Dict>),
};

export function translate(lang: Lang, key: string): string {
  return ui[lang]?.[key] ?? ui.zh[key] ?? key;
}

const MONTHS: Record<Lang, string[]> = {
  zh: ["1月","2月","3月","4月","5月","6月","7月","8月","9月","10月","11月","12月"],
  en: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
  ja: ["1月","2月","3月","4月","5月","6月","7月","8月","9月","10月","11月","12月"],
  ko: ["1월","2월","3월","4월","5월","6월","7월","8월","9월","10월","11월","12월"],
  es: ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"],
  fr: ["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."],
  de: ["Jan.","Feb.","März","Apr.","Mai","Juni","Juli","Aug.","Sep.","Okt.","Nov.","Dez."],
  pt: ["jan.","fev.","mar.","abr.","mai.","jun.","jul.","ago.","set.","out.","nov.","dez."],
  ru: ["янв.","фев.","мар.","апр.","мая","июня","июля","авг.","сент.","окт.","нояб.","дек."],
};
const MILLION_AGO: Record<Lang, string> = {
  zh: "", en: "c. {n} million years ago", ja: "約 {n} 万年前",
  ko: "약 {n}백만 년 전", es: "hace aprox. {n} millones de años",
  fr: "il y a env. {n} millions d'années", de: "vor ca. {n} Mio. Jahren",
  pt: "há cerca de {n} milhões de anos", ru: "около {n} млн лет назад",
};
const BCE: Record<Lang, string> = {
  zh: "前{n}年", en: "{n} BCE", ja: "紀元前 {n} 年", ko: "기원전 {n}년",
  es: "{n} a. C.", fr: "{n} av. J.-C.", de: "{n} v. Chr.", pt: "{n} a.C.", ru: "{n} до н. э.",
};
const NOW_TEXT: Record<Lang, string> = {
  zh: "现在", en: "Now", ja: "現在", ko: "현재", es: "Ahora", fr: "Maintenant",
  de: "Jetzt", pt: "Agora", ru: "Сейчас",
};

/** 把数据里的中文日期标签本地化；年份数字与"约"等语义保留 */
export function localizeDateLabel(label: string, lang: Lang): string {
  if (lang === "zh") return label;
  const fmt = (tpl: string, n: string) => tpl.replace("{n}", n);
  let m = label.match(/约\s*([\d.]+)\s*万年前/);
  if (m) return fmt(MILLION_AGO[lang], m[1]);
  m = label.match(/前\s*([\d.]+)\s*年/);
  if (m) return fmt(BCE[lang], m[1]);
  m = label.match(/(\d{4})\s*年\s*(\d{1,2})\s*月/);
  if (m) {
    const y = m[1]; const mo = MONTHS[lang][Number(m[2]) - 1] || m[2];
    if (lang === "ja") return `${y} 年 ${m[2]} 月`;
    if (lang === "ko") return `${y}년 ${m[2]}월`;
    if (lang === "ru") return `${mo} ${y} г.`;
    return `${mo} ${y}`;
  }
  m = label.match(/(\d{4})\s*年/);
  if (m) {
    if (lang === "ja") return `${m[1]} 年`;
    if (lang === "ko") return `${m[1]}년`;
    if (lang === "ru") return `${m[1]} г.`;
    return m[1];
  }
  if (label === "现在") return NOW_TEXT[lang];
  return label;
}

export interface LocalizedEventText {
  title: string;
  summary: string;
  narration: string;
  dateLabel: string;
}

/** 事件正文本地化：中文为原文，en/ja 优先取 i18n 译文，缺失时回退到英文名/中文原文 */
export function localizeEvent(event: TechEvent, lang: Lang): LocalizedEventText {
  const text = lang === "zh" ? undefined : event.i18n?.[lang];
  return {
    title: text?.title || (lang === "zh" ? event.title : event.titleEn || event.title),
    summary: text?.summary || event.summary,
    narration: text?.narration || event.narration,
    dateLabel: localizeDateLabel(event.dateLabel, lang),
  };
}

/** 候正文案本地化；尚无译文时英文回退到 titleEn，日文回退到英文标题 */
export function localizeCandidate(candidate: Candidate, lang: Lang): LocalizedEventText {
  const text = lang === "zh" ? undefined : candidate.i18n?.[lang];
  return {
    title: text?.title || (lang === "zh" ? candidate.title : candidate.titleEn || candidate.title),
    summary: text?.summary || candidate.summary,
    narration: text?.narration || candidate.reason,
    dateLabel: new Date(candidate.publishedAt).toLocaleDateString(
      lang === "zh" ? "zh-CN" : lang === "ja" ? "ja-JP" : "en-US",
    ),
  };
}

/** 坐标轴年份标签本地化 */
export function localizeYear(year: number, lang: Lang): string {
  if (lang === "zh") {
    if (year < 0) {
      const abs = Math.abs(year);
      return abs >= 10000 ? `前${Number((abs / 10000).toFixed(1))}万年` : `前${Math.round(abs)}年`;
    }
    return Number.isInteger(year) ? String(year) : String(Number(year.toFixed(1)));
  }
  if (year < 0) {
    const abs = Math.abs(year);
    const big = abs >= 10000;
    const n = big ? Number((abs / 10000).toFixed(1)) : Math.round(abs);
    const map: Record<Lang, string> = {
      zh: "", en: big ? `${n}M BCE` : `${n} BCE`,
      ja: big ? `紀元前 ${n} 万年` : `紀元前 ${n} 年`,
      ko: big ? `기원전 ${n}만 년` : `기원전 ${n}년`,
      es: big ? `${n} M a. C.` : `${n} a. C.`,
      fr: big ? `${n} M av. J.-C.` : `${n} av. J.-C.`,
      de: big ? `${n} Mio. v. Chr.` : `${n} v. Chr.`,
      pt: big ? `${n} M a.C.` : `${n} a.C.`,
      ru: big ? `${n} млн до н. э.` : `${n} до н. э.`,
    };
    return map[lang];
  }
  const v = Number.isInteger(year) ? String(year) : String(Number(year.toFixed(1)));
  if (lang === "ja") return `${v} 年`;
  if (lang === "ko") return `${v}년`;
  if (lang === "ru") return `${v} г.`;
  return v;
}

export const DIMENSION_LABELS: Record<Lang, Record<string, string>> = {
  zh: { E: "能量", I: "信息", C: "复杂度", A: "自主性" },
  en: { E: "Energy", I: "Information", C: "Complexity", A: "Autonomy" },
  ja: { E: "エネルギー", I: "情報", C: "複雑度", A: "自律性" },
  ko: { E: "에너지", I: "정보", C: "복잡도", A: "자율성" },
  es: { E: "Energía", I: "Información", C: "Complejidad", A: "Autonomía" },
  fr: { E: "Énergie", I: "Information", C: "Complexité", A: "Autonomie" },
  de: { E: "Energie", I: "Information", C: "Komplexität", A: "Autonomie" },
  pt: { E: "Energia", I: "Informação", C: "Complexidade", A: "Autonomia" },
  ru: { E: "Энергия", I: "Информация", C: "Сложность", A: "Автономия" },
};

export interface DocSection {
  title: string;
  body: string[];
}

export const docsI18n: Record<string, { title: string; sub: string; sections: DocSection[] }> = {
  en: {
    title: "Reading the curve",
    sub: "Everything about the model, the rules and the sources — collected here so the timeline stays clean.",
    sections: [
      { title: "01 · What this is", body: ["A curve of technology events from stone tools to today. The x-axis is time, the y-axis is tech points; every confirmed node is a major breakthrough with a verifiable source.", "No future predictions are included. Machine-detected leads appear as hollow nodes on the curve, waiting for visitors to claim and verify them."] },
      { title: "02 · How tech points work", body: ["Each event is scored on four dimensions: E (energy), I (information), C (complexity), A (autonomy). Its impact value is the point gain, and the y-axis shows the cumulative total on a logarithmic scale.", "Tech points are a narrative editorial model, not a scientific measure."] },
      { title: "03 · Human vs AI contribution", body: ["A contribution ratio says who performed the key cognitive breakthrough — not hours, headcount or credit. It is zero for AI before 1950 and rises sharply after 2012.", "The homepage summary is weighted by confirmed tech points (impact × ratio) and recalculates with the selected time range."] },
      { title: "04 · Time and zoom", body: ["The default is the actual time scale from 2.6 million years ago to now, in Beijing time. Switch to narrative compression to expand the recent centuries.", "Range presets zoom step by step; drag the chart or the slider below it to explore any interval."] },
      { title: "05 · Claiming candidates", body: ["Automated monitors scan arXiv, research blogs and news daily. Candidates are never auto-published. Click a hollow node to see its source, the AI rationale, votes and public discussion.", "Like Wikipedia: verifiable sources, public reasoning, consensus before inclusion — at least 3 credible votes and 70% approval."] },
      { title: "06 · Visitor notes", body: ["Every confirmed node accepts comments, source additions and corrections, plus helpful votes on existing notes. Comments do not change point values."] },
      { title: "07 · Sources and confidence", body: ["Historical entries follow Wikipedia's timelines and discipline articles; 2026 entries follow 2026 in science and primary sources such as Nature, Science, NEJM, Lancet, NASA, ESA and the Clay Mathematics Institute.", "The frontier lab ranking uses the Artificial Analysis Intelligence Index v5, taking each lab's strongest model. Scores change as models update."] },
      { title: "08 · Monitoring pipeline", body: ["Fetch → deduplicate → heuristic ranking → optional LLM scoring → candidate queue → community claim → publish → incremental rebuild."] },
      { title: "09 · Limits", body: ["Point values and contribution ratios are editorial models. Records can be wrong — use visitor notes to point that out. Serverless deployments need a managed database for votes and comments."] },
      { title: "10 · AI operations", body: ["Seven of the ten operating steps — discovery, deduplication, pre-ranking, LLM scoring, translation, candidate drafting and validation — are automated by AI, i.e. 70%.", "Humans decide the remaining steps: final inclusion through community consensus, source verification and public scrutiny, and the editorial principles behind the narrative model."] },
    ],
  },
  ja: {
    title: "この曲線を読む",
    sub: "計算方法、判定ルール、出典をここにまとめました。タイムラインは簡潔に保ちます。",
    sections: [
      { title: "01 · これは何か", body: ["石器から現在までの技術イベントの曲線です。横軸が時間、縦軸が科技ポイント。確定ノードはすべて出典のある重要な突破です。", "未来の予測は含みません。自動検知された候補は空心ノードとして曲線に現れ、訪問者の認領を待ちます。"] },
      { title: "02 · 科技ポイントの計算", body: ["各イベントは E（エネルギー）、I（情報）、C（複雑度）、A（自律性）の四次元で評価されます。impact が加点値で、縦軸は累計を対数スケールで表示します。", "科技ポイントは物語的編集モデルであり、科学指標ではありません。"] },
      { title: "03 · 人類と AI の貢献", body: ["貢献率は「鍵となる認知的突破を誰が行ったか」を表します。1950 年以前は AI が 0 で、2012 年以降急上昇します。", "ホームの集計は科技ポイントで加重され、選択した区間ごとに再計算されます。"] },
      { title: "04 · 時間とズーム", body: ["既定は 260 万年前から現在までの実時間尺度で、時刻は北京時間です。「物語圧縮」に切り替えると直近が拡大されます。", "区間ボタンで段階的に拡大できます。図または下のスライダーをドラッグして任意の区間を探索できます。"] },
      { title: "05 · 候補の認領", body: ["自動監視は毎日 arXiv や研究ブログ、ニュースを走査します。候補は自動公開されません。空心ノードをクリックすると出典・AI 理由・投票・公開議論を確認できます。", "ウィキペディア方式：出典を確認し、議論を公開し、合意後に収録。3 票以上の可信と 70% の同意が必要です。"] },
      { title: "06 · 訪問者メモ", body: ["確定ノードにはコメント、出典の補足、訂正を投稿できます。既存メモには「参考になった」を投票できます。"] },
      { title: "07 · 出典と信頼度", body: ["過去の項目は Wikipedia の年表と各分野の項目、2026 年の項目は 2026 in science と Nature、Science、NEJM、Lancet、NASA、ESA、Clay 研究所などの一次情報に基づきます。", "前沿ラボの順位は Artificial Analysis Intelligence Index v5 で、各ラボの最強モデルを使用します。"] },
      { title: "08 · 監視パイプライン", body: ["取得 → 重複排除 → 発見的並べ替え → LLM 評価（任意）→ 候補キュー → コミュニティ認領 → 公開 → 増分ビルド。"] },
      { title: "09 · 限界", body: ["ポイントと貢献率は編集モデルです。記録に誤りがあればコメントで指摘してください。サーバーレス環境では投票とコメントを DB に移す必要があります。"] },
      { title: "10 · AI 運用", body: ["運用は 10 ステップで、そのうち 7 ステップ（発見・取得、重複排除、予備並べ替え、LLM 評価、翻訳、候補の下書き、検証）を AI が自動実行します。割合は 70% です。", "残りの最終収録（コミュニティ合意）、出典確認と公開での検証、編集原則の策定は人が判断します。"] },
    ],
  },
  ...docsI18nExtra,
};


