# 降临 · THE ADVENT

视觉语言：白底、黑字、胶囊控件、克制留白，参照前沿智能实验室的设计风格；站点风格随该领域引领者持续更新。首页顶部置顶「最新确认节点」与「前沿实验室」两栏内容。

多语言：中文 / English / 日本語 / 한국어 / Español / Français / Deutsch / Português / Русский，共 9 种。首次访问按浏览器 `Accept-Language` 自动匹配并写入 `sd-lang` cookie；顶部语言下拉框可手动切换。事件的标题、摘要、旁白与日期在各语言下分别显示对应文本；非中文界面可在详情抽屉展开「原始中文记录」核对原文。新收录的事件/候选运行 `npm run translate` 补齐默认译文，`scripts/translate-ui.mjs` 可为新增语言生成界面与文档文案。

一条从石器到现在的科技事件曲线。横轴时间、纵轴科技点；每个节点是一次已发生的科技突破，并标注人类与 AI 的贡献。曲线从暖色（人类点火）过渡到冷色（硅基自燃），右端标记"现在"。不收录未来预测。

页头常驻「AI 运营 70%」角标：运营流程共 10 步，其中 7 步（发现抓取、去重、预排序、LLM 评分、翻译、候选草稿、校验）由 AI 自动完成；最终收录、来源核查与编辑原则由人决定。文档中列出完整明细与口径。

页头还有背景咏唱开关，默认关闭，点一下开启并记住选择；音频元素放在根布局，切页不中断。音频为《Veni Sancte Spiritus》格里高利圣咏（公有领域，来自 Wikimedia Commons），已转为 `public/chant.mp3`。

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
npm run translate    # 补齐 events.json / candidates 的英日文正文
npm run typecheck    # 类型检查
```

### 事件内容的多语言数据

`data/events.json` 中每条事件保留中文原文（`title` / `summary` / `narration`），并在 `i18n.en` / `i18n.ja` 中保存对应译文：

```json
{
  "title": "奥杜威石器",
  "titleEn": "Oldowan stone tools",
  "summary": "…中文原文…",
  "narration": "…",
  "i18n": {
    "en": { "title": "Oldowan stone tools", "summary": "…", "narration": "…" },
    "ja": { "title": "オルドワン石器", "summary": "…", "narration": "…" }
  }
}
```

`npm run translate` 会跳过已有译文、只补缺失字段，可反复运行；可选 `--force` 重译全部，`--limit N` 只处理前 N 条。翻译走免费的 Google Translate 公共端点，无需 API key；如需人工润色，直接改 `i18n` 字段即可，下次运行不会覆盖。纪元、类别、维度等标签仍在 `src/lib/i18n.ts` 的 `ui` 字典中维护。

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
  → 启发式预排序 → LLM 影响力评估（保守阈值：significance ≥ 70、置信度非 low、每来源最多 1 条、总量最多 5 条）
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

## 线上部署

当前线上地址：https://adventcurve.com

- 域名在 Cloudflare Registrar 注册，DNS 的 `@` / `www` 均 A 记录指向 `43.160.223.196`，代理开启；SSL 模式 Full，源站安装 Cloudflare Origin CA 证书（15 年）。
- 服务器为腾讯云轻量应用服务器 Ubuntu 24.04。站点独立部署在 `/home/ubuntu/advent/standalone`，使用 Next.js standalone 输出， systemd 服务名 `advent`，监听 `127.0.0.1:3000`（对外由 nginx `/etc/nginx/sites-available/advent` 反代）。服务器上的其他项目未改动。
- 更新流程：本地 `npm run build` 后，同步 `.next/standalone/` 到服务器同名目录，再同步 `.next/static/` 到 `standalone/.next/static/`，最后 `sudo systemctl restart advent`。
- 部署用 SSH 私钥在部署机 `~/.ssh/advent_deploy`，公钥已加入服务器 `ubuntu` 用户的 `authorized_keys`。
- LLM 评分走内网千问模型：本机 macOS LaunchAgent `com.advent.qwen-tunnel` 建立反向 SSH 隧道，把服务器 `127.0.0.1:38081` 转发到本机局域网 `192.168.80.81:3001`。服务器 `/etc/advent.env`（仅 root 可读）配置 `LLM_BASE_URL=http://127.0.0.1:38081/v1`、`LLM_MODEL=qwen3.8-flash-next-nvfp4`、`LLM_API_KEY`、`ADMIN_TOKEN`。本机离线时隧道断开，抓取会回退到启发式评分，但这类候选标记为 low，不会进入待确认队列，不影响站点浏览。

### 对外提供 OpenAI 兼容模型代理

- 任何地点都可用标准 OpenAI 客户端调用本服务器后方的本地千问模型：
  - `base_url`: `https://adventcurve.com/api/llm/v1`
  - `api_key`: 服务器 `/etc/advent.env` 中的 `LLM_PROXY_KEY`（与本地模型自身的 key 不同，不要公开）
  - `model`: `qwen3.8-flash-next-nvfp4`
  - 支持 `/models`、`/chat/completions`（含流式返回），默认 60 次/分钟限流，可用 `LLM_PROXY_RATE_LIMIT` 调整。
- 代理只用 `LLM_API_KEY` 与内网隧道通信，本地模型与真实 key 不暴露给调用方；写入类接口仍然单独受 `ADMIN_TOKEN` 保护。

### 访客建议与 AI 筛选

- `/feedback` 提供公开建议框，访客可提交标题、具体建议、署名和来源链接；同一访客最多保留 3 条待审建议。
- 建议存入 `data/suggestions/*.json`，状态为 `review`。
- 每日 agent 调用 `scripts/review-suggestions.mjs`，用 LLM 按「具体、可执行、有价值、不重复、不违反项目原则」评估；评分 ≥ 70 且判定 accept 的写入 `accepted` 并公开在 `/feedback` 与 `/api/suggestions`，其余标记 `rejected` 并记录原因。拒绝项不对外展示。
- AI 不直接修改 `events.json`；建议只用于改进网站本身。

### 自动运营 agent（草稿模式）

- 独立系统用户 `advent-agent`，工作区 `/srv/advent-agent`，与站点通过 `advent-data` 组共享 `data/`；该用户无法访问服务器上的其他项目。
- systemd timer `advent-agent.timer` 每天 02:10 运行 `advent-agent.service`：抓取 → LLM 评分 → 去重 → 候选草稿 → `translate-events.mjs --llm` 用同一个免费模型补英日文 → 校验。
- **只生成候选，不自动写入 `events.json`**；收录仍由 `/review` 社区共识（≥3 可信票、同意率 ≥70%）决定。维护者操作只在服务器端通过 `ADMIN_TOKEN` 调用接口，公开页面不再提供 token 输入框或管理按钮。
- 运行日志：`/srv/advent-agent/logs/agent.log`；查看：`sudo tail -f /srv/advent-agent/logs/agent.log`。
- 手动跑一次：`sudo systemctl start advent-agent.service`。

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
