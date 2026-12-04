# 降临 · THE ADVENT

视觉语言：白底、黑字、胶囊控件、克制留白，参照前沿智能实验室的设计风格；站点风格随该领域引领者持续更新。首页顶部置顶「最新确认节点」与「前沿实验室」两栏内容。

多语言：中文 / English / 日本語。首次访问按浏览器 `Accept-Language` 自动匹配并写入 `sd-lang` cookie；顶部 ZH/EN/JA 可手动切换。事件标题在英文/日文界面显示其英文原名，正文保留中文原文。

一条从石器到现在的科技事件曲线。横轴时间、纵轴科技点；每个节点是一次已发生的科技突破，并标注人类与 AI 的贡献。曲线从暖色（人类点火）过渡到冷色（硅基自燃），右端标记"现在"。不收录未来预测。

## 快速开始

```bash
npm install
npm run dev          # http://localhost:3000
```

其他命令：

```bash
npm run build        # 生产构建
npm run start        # 运行生产构建
npm run validate     # 校验事件数据
npm run ingest       # 手动抓取一次互联网突破
npm run typecheck    # 类型检查
```

## 时间轴视图

- 默认使用**实际时间比例**（260 万年前 → 2045 年按真实跨度排布），可切换到"叙事压缩"视图。
- 区间预设为时间窗口阶梯：「全部 / 万年(1万–9万年) / 千年(1000–9000年) / 百年(100–900年) / 近50年 / 近5年 / 近1年 / 近半年」，类似股票走势图的分段缩放。
- 在图表空白处**拖拽框选**可放大到任意时间区间；点击"框选区间 ×"回到全部。
- 缩放后纵轴会自动适配可见节点的科技点范围，便于看清局部细节。
- 曲线颜色由 AI 贡献比例驱动：琥珀（人类）→ 紫 → 青蓝（硅基）；所有节点均为已发生事件。

## 目录结构

```
data/events.json            唯一事实来源：336 个已发生事件
data/candidates/*.json      监测器生成的候选（待审）
scripts/ingest.mjs          抓取 → 去重 → 评分 → 候选队列
scripts/validate.mjs        数据校验
src/lib/timeline.ts         时间压缩、科技点、颜色等纯函数
src/lib/data.ts             数据读取与写入（Zod 校验）
src/components/             首页与审核台 UI
src/app/api/ingest/route.ts 定时/手动抓取入口
src/app/api/review/route.ts 审核：收录或驳回
src/app/api/candidates/...  候选列表
```

## 监测流水线

```
cron（每日 02:00，见 vercel.json）
  → arXiv / Hugging Face / OpenAI / MIT TR / The Verge / TechCrunch / 量子位
  → 归一化 + 去重（标题相似度）
  → 启发式预排序 → LLM 评分（可选）
  → data/candidates/*.json（status: review）
  → /review 人工审核
  → 通过后写入 data/events.json → 站点增量重建
```

**AI 只做发现与初筛，确认权交给访问者。** 待确认事件不再单独列表，而是作为**空心脉冲节点直接落在曲线上**（按候选发布日期定位）。点击节点即可认领、核查来源并参与共识；`/review` 仅保留为维护者直接入口：

- 一人一票（浏览器本地访客 ID），可选「可信 / 存疑 / 驳回」并附公开评论；
- 维基式共识：至少 3 人投「可信」且同意率 ≥70% 时，候选**自动写入时间轴**；存疑或驳回票会阻止收录；
- 每条候选都展示来源原文、AI 理由、投票统计与讨论记录；
- 维护者可用 `ADMIN_TOKEN` 直接收录或驳回；
- 每个已确认的科技点在详情抽屉里开放访客评论，可补充来源链接、质疑证据，并对评论投「有用」。

投票与评论保存在 `data/candidates/*.json` 和 `data/comments/*.json`。

### 配置 LLM（推荐）

复制 `.env.example` 为 `.env.local`，填入 OpenAI 兼容接口：

```
LLM_API_KEY=sk-...
LLM_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4o-mini
```

未配置时自动回退到启发式评分，候选的 `confidence` 会标为 `low`。

### 保护接口

设置 `ADMIN_TOKEN` 后，`/api/ingest` 与 `/api/review` 需要在请求头带上
`x-admin-token: <token>` 或 `Authorization: Bearer <token>`。审核台页面提供输入框。
Vercel Cron 可另设 `CRON_SECRET`（两者任一均可）。

## 部署注意事项

- `data/events.json` 与候选文件是**本地 JSON 文件**。在本地或持久化 Node 服务器上运行，审核写入会持久保存。
- 部署到 Vercel 等无持久化文件系统平台时，运行时写入不会保留。正式上线请把 `src/lib/data.ts` 的读写替换为托管数据库（Supabase / Postgres 等），或改为通过 GitHub API 提交 `data/events.json`。该替换不影响前端与流水线逻辑。
- 首页使用 ISR（`revalidate = 1800`），审核页为动态渲染。

## 数据编纂依据

- 历史节点对照 Wikipedia《Timeline of scientific discoveries》《Timeline of historic inventions》及各学科条目核对，覆盖数学、物理、化学、天文、生命科学、遗传学、医学、材料、计算等可证伪学科。
- 2026 年节点对照 Wikipedia《2026 in science》及 Nature / Science / NEJM / Lancet / NASA / ESA / Clay Mathematics Institute 等一手来源核对。
- 近两年例子：黎曼猜想证明（2026-11-20，Alpöge 与 Claude，Lean 社区认证）、Navier–Stokes 证明提案（2026-09-08）、首支 mRNA 流感疫苗获批、旅行者 1 号抵达一光日、盖亚 DR4 发布。
- 尚未同行评议或仍待确认的结果标为 `medium` 置信度，并在摘要中写明状态；所有条目都附来源链接。
- 一次性数据生成脚本保存在 `scripts/expand-events*.mjs`，可作为再扩展的模板。

## 叙事模型说明

- 科技点为四维能力（能量 E、信息 I、复杂度 C、自主性 A）的叙事性加权累计，纵轴使用对数刻度，**不是科学度量**。
- 贡献比例表示"关键认知突破由谁完成"，是编辑判断，每条都附理由与来源。
- 1950 年前 AI 贡献为 0；1956 达特茅斯会议后逐步出现；2022 后快速上升。
- 不收录未来预测；每条事件都必须有来源链接，可逐条复核。

站点底部与方法论面板常驻免责声明，保持叙事的严肃性。
