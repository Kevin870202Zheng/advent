import Link from "next/link";
import type { Metadata } from "next";
import { docsI18n } from "@/lib/i18n";
import HreflangLinks from "@/components/HreflangLinks";
import { serverLang } from "@/lib/server-lang";
import { translate } from "@/lib/i18n";
import { LangProvider } from "@/components/i18n-context";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import SoundToggle from "@/components/SoundToggle";

export const metadata: Metadata = {
  title: "文档 · 方法与规则",
  description: "科技点计算方法、人类与 AI 贡献比例、时间轴尺度、社区共识、数据来源与 AI 运营占比的完整说明。支持 9 种语言。",
  openGraph: { url: "/docs", title: "文档 · THE ADVENT" },
};

const sections = [
  { id: "about", title: "这是什么" },
  { id: "points", title: "科技点如何计算" },
  { id: "contribution", title: "人类与 AI 的贡献" },
  { id: "axis", title: "时间与缩放" },
  { id: "consensus", title: "待认领节点与社区共识" },
  { id: "comments", title: "访客评论" },
  { id: "sources", title: "数据来源与可信度" },
  { id: "pipeline", title: "监测流水线" },
  { id: "limits", title: "局限与免责" },
  { id: "ops", title: "AI 运营占比" },
];

export default async function DocsPage() {
  const lang = await serverLang();
  if (lang !== "zh") {
    const d = docsI18n[lang] ?? docsI18n.en;
    return (
      <div className="app docs"><LangProvider lang={lang}>
        <HreflangLinks path="/docs" />
        <header className="topbar">
          <Link className="brand" href="/">
            <span className="brand-en">THE ADVENT</span>
          </Link>
          <div className="topbar-right"><SoundToggle /><Link className="nav-link" href="/">← {translate(lang, "nav.back")}</Link><Link className="nav-link" href="/feedback">{translate(lang, "nav.feedback")}</Link><LanguageSwitcher /></div>
        </header>
        <div className="docs-layout">
          <nav className="docs-nav" aria-label="Docs">
            <div className="section-index">DOCS / INDEX</div>
            {d.sections.map((s, i) => <a key={s.title} href={`#s${i}`}>{String(i + 1).padStart(2, "0")} · {s.title.replace(/^\d+\s*·\s*/, "")}</a>)}
          </nav>
          <main className="docs-main">
            <div className="section-index">DOCUMENTATION</div>
            <h1 className="docs-title">{d.title}</h1>
            <p className="section-desc">{d.sub}</p>
            {d.sections.map((s, i) => (
              <section className="doc-section" id={`s${i}`} key={s.title}>
                <h2>{s.title}</h2>
                {s.body.map((p, j) => <p key={j}>{p}</p>)}
              </section>
            ))}
            <footer className="footer">
              <span>Advent / THE ADVENT</span>
              <Link href="/">{translate(lang, "nav.back")} →</Link>
            </footer>
          </main>
        </div>
      </LangProvider></div>
    );
  }

  return (
    <div className="app docs"><LangProvider lang={lang}>
      <HreflangLinks path="/docs" />
      <header className="topbar">
        <Link className="brand" href="/">
          <span className="brand-en">THE ADVENT</span>
        </Link>
        <div className="topbar-right">
          <SoundToggle />
          <Link className="nav-link" href="/">← 返回时间轴</Link>
          <Link className="nav-link" href="/feedback">建议</Link>
          <LanguageSwitcher />
        </div>
      </header>

      <div className="docs-layout">
        <nav className="docs-nav" aria-label="文档目录">
          <div className="section-index">DOCS / 索引</div>
          {sections.map((s, i) => (
            <a key={s.id} href={`#${s.id}`}>{String(i + 1).padStart(2, "0")} · {s.title}</a>
          ))}
        </nav>

        <main className="docs-main">
          <div className="section-index">DOCUMENTATION</div>
          <h1 className="docs-title">读懂这条曲线</h1>
          <p className="section-desc">关于计算方式、判定规则与数据来源的全部说明，集中在此。时间轴页面保持简洁。</p>

          <section className="doc-section" id="about">
            <h2>01 · 这是什么</h2>
            <p>一条从石器到现在的科技事件曲线。横轴是时间，纵轴是科技点；每个已确认节点是一次有来源可查的重大突破。</p>
            <p>网站不收录未来预测。推演、假想与尚未证实的结果不会出现在已确认曲线上；AI 监测到的新线索会先作为「空心节点」落在曲线上，等待访问者认领和核查。</p>
          </section>

          <section className="doc-section" id="points">
            <h2>02 · 科技点如何计算</h2>
            <p>每个事件在四维能力模型上评分，四维分别是：</p>
            <div className="doc-grid">
              <div><strong>E · 能量</strong><span>可调动能量的量级，从用火到核反应堆。</span></div>
              <div><strong>I · 信息</strong><span>信息的编码、存储、传输与处理密度。</span></div>
              <div><strong>C · 复杂度</strong><span>可组织系统的规模与结构层次。</span></div>
              <div><strong>A · 自主性</strong><span>系统脱离人类指令自主运行的程度。</span></div>
            </div>
            <p>每条事件有一个 <code>impact</code>（科技点增量），由四维评分经编辑判断得出。纵轴显示的是按时间顺序累计的总和，并采用<strong>对数刻度</strong>——否则早期事件会被压成一条直线，而近期爆发完全不可读。</p>
            <p className="doc-note">科技点是叙事性编辑模型，不是科学度量。它表达"这次突破把文明能力推高了多大"，不对应任何物理单位。</p>
          </section>

          <section className="doc-section" id="contribution">
            <h2>03 · 人类与 AI 的贡献</h2>
            <p>贡献比例表示"这次关键认知突破主要由谁完成"，而不是工时、人数或署名统计。首页的「人类 vs AI」汇总按<strong>已确认科技点加权</strong>计算（每条事件的科技点增量 × 其贡献比例），并随当前选择的时间区间实时重算，不是各节点比例的简单平均。</p>
            <p>1950 年以前 AI 贡献为 0；1956 年达特茅斯会议后开始出现机器参与；2012 年后快速上升；2022 年以后，许多突破由人类提出目标、模型完成关键推导，比例因此进入争议区。每条比例都附一句编辑理由，可在节点详情中查看。</p>
            <p>曲线颜色直接由该比例驱动：琥珀（人类）→ 紫（交接）→ 青蓝（硅基）。</p>
          </section>

          <section className="doc-section" id="axis">
            <h2>04 · 时间与缩放</h2>
            <p>默认使用<strong>实际时间比例</strong>：260 万年前到今天按真实跨度排布。这也是为什么全部历史看起来几乎平贴横轴——人类文明的所有记录都挤在最右端。时间以北京时间（Asia/Shanghai）为准，曲线右端的「现在」即当前日期；不设置虚构的终点事件。</p>
            <p>可切换到「叙事压缩」视图，把早期压缩、近世纪展开，以突出加速形状。</p>
            <p>区间按钮按时间窗口逐级放大：全部 / 万年（1万–9万年）/ 千年（1000–9000年）/ 百年（100–900年）/ 近50年 / 近5年 / 近1年 / 近半年。图表内拖拽空白处可直接框选任意区间；图表下方的拖拽条可连续移动或缩放观察窗口。</p>
          </section>

          <section className="doc-section" id="consensus">
            <h2>05 · 待认领节点与社区共识</h2>
            <p>自动化监测每天扫描 arXiv、Hugging Face、官方研究博客与科技媒体，发现候选后只做初筛，不直接收录。候选以<strong>空心脉冲节点</strong>落在曲线上。</p>
            <p>点击空心节点可查看来源原文、AI 理由、投票统计和公开讨论。判定分三种：认领·可信 / 存疑 / 驳回。</p>
            <div className="doc-callout">
              <strong>收录条件</strong>
              <span>至少 3 人投「可信」且同意率不低于 70%。达标后候选自动写入时间轴，节点变为实心；存疑或驳回票会阻止收录。</span>
            </div>
            <p>做法参照维基百科：来源可核查、意见公开、达成共识后收录。每个浏览器持有一个本地访客 ID，一人一票，可以改票；投票时附带的理由会公开留在讨论区，供其他人核查。</p>
          </section>

          <section className="doc-section" id="comments">
            <h2>06 · 访客评论</h2>
            <p>每个已确认的科技点都开放评论。你可以补充来源链接、指出事实错误、给出不同学科视角，或对已有评论投「有用」。</p>
            <p>评论不改写科技点数值，也不会自动改变贡献比例。它们是公开核查记录的一部分，帮助后来者判断一条记录是否可靠。</p>
          </section>

          <section className="doc-section" id="sources">
            <h2>07 · 数据来源与可信度</h2>
            <p>历史节点对照 Wikipedia《Timeline of scientific discoveries》《Timeline of historic inventions》与各学科条目；2026 年节点对照《2026 in science》以及 Nature、Science、NEJM、Lancet、NASA、ESA、Clay 数学研究所等来源。每个节点都附来源链接。</p>
            <p>可信度分三档：<code>high</code>（同行评议或权威机构确认）、<code>medium</code>（日期或归属存在争议、或结果仍待复核）、<code>low</code>（自动化候选、未经社区确认）。候选在认领阶段通常为 low。</p>
            <p>首页「前沿实验室」的排序依据是各实验室最强模型在 <a href="https://artificialanalysis.ai/leaderboards/models" target="_blank" rel="noreferrer">Artificial Analysis 智能指数 v5</a> 上的公开分数，按分数降序排列，不代表能力之外的商业或社会价值判断。分数随模型更新变化。</p>
          </section>

          <section className="doc-section" id="pipeline">
            <h2>08 · 监测流水线</h2>
            <p>抓取 → 去重（标题相似度）→ 启发式预排序 → LLM 影响力评估 → 候选队列 → 社区认领 → 写入时间轴 → 站点增量更新。每日定时运行一次。</p>
            <p>AI 按「里程碑级」标准保守评估：只有影响力评分 ≥ 70、置信度非 low 的突破才会进入候选，且每个来源最多 1 条、总量最多 5 条。常规产品发布、小幅基准提升、商业合作与未经独立验证的预印本不会进入待确认列表。</p>
            <p>LLM 不可用时回退到启发式评分，但这类候选标记为 low 且不自动入队。无论哪种方式，最终决定权都在访问者手里。</p>
          </section>

          <section className="doc-section" id="limits">
            <h2>09 · 局限与免责</h2>
            <p>科技点与贡献比例是编辑性叙事模型，不是科学结论。时间轴力求忠实记录已发生的突破，但任何记录都可能出错——欢迎通过评论指出。</p>
            <p>部署到无持久化文件系统时，社区投票与评论需要改由托管数据库保存；当前版本使用本地 JSON 文件，适合本地或常驻服务器运行。</p>
          </section>

          <section className="doc-section" id="ops">
            <h2>10 · AI 运营占比</h2>
            <p>运营流程共 10 步，其中 7 步由 AI 自动完成，占 <strong>70%</strong>：突破发现与抓取、去重与归一化、启发式预排序、LLM 质量评分、多语言翻译、候选草稿生成、数据校验与类型检查。</p>
            <p>剩下的 3 步由人决定：最终收录（社区共识）、来源核查与公开质疑、编辑原则与叙事模型。AI 不直接发布任何事件，所有候选仍需在审核页由访问者确认。</p>
            <div className="doc-callout"><strong>口径</strong><span>占比 = AI 自动步骤数 ÷ 运营总步骤数（10 步）。统计的是流程环节，不代表事件内容由 AI 撰写。</span></div>
          </section>

          <footer className="footer">
            <span>降临 / THE ADVENT — 一部引导程序的运行日志</span>
            <Link href="/">返回时间轴 →</Link>
          </footer>
        </main>
      </div>
    </LangProvider></div>
  );
}
