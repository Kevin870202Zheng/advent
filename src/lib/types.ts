export type Era = "深时" | "文明" | "工业" | "信息" | "智能";
export type Category =
  | "工具" | "能源" | "信息" | "计算" | "生命" | "航天"
  | "算法" | "系统" | "材料" | "交互" | "数据" | "化学" | "物理";
export type Confidence = "high" | "medium" | "low";

export interface Dimensions {
  E: number;
  I: number;
  C: number;
  A: number;
}

export interface Contribution {
  human: number;
  ai: number;
}

export interface EventTextI18n {
  title?: string;
  summary?: string;
  narration?: string;
}

export interface EventI18n {
  en?: EventTextI18n;
  ja?: EventTextI18n;
  ko?: EventTextI18n;
  es?: EventTextI18n;
  fr?: EventTextI18n;
  de?: EventTextI18n;
  pt?: EventTextI18n;
  ru?: EventTextI18n;
}

export interface TechEvent {
  id: string;
  year: number;
  dateLabel: string;
  title: string;
  titleEn: string;
  era: Era;
  category: Category;
  impact: number;
  dimensions: Dimensions;
  contribution: Contribution;
  summary: string;
  narration: string;
  sources: string[];
  confidence: Confidence;
  speculative: boolean;
  /** 英文/日文正文；中文原文仍保存在 title / summary / narration */
  i18n?: EventI18n;
  status?: "published" | "draft" | "review" | "rejected";
  addedAt?: string;
  /** 运行时计算，不存在于源数据中 */
  techPoints?: number;
}

export type ReviewVote = "confirm" | "doubt" | "reject";

export interface VoteSummary {
  confirm: number;
  doubt: number;
  reject: number;
}

export interface ReviewComment {
  id: string;
  voterId: string;
  author: string;
  text: string;
  createdAt: string;
}

export type SuggestionStatus = "review" | "accepted" | "rejected";

export interface Suggestion {
  id: string;
  title: string;
  detail: string;
  author: string;
  source?: string;
  visitorId: string;
  createdAt: string;
  status: SuggestionStatus;
  aiScore?: number;
  aiReason?: string;
  tags?: string[];
}

export interface EventComment {
  id: string;
  eventId: string;
  voterId: string;
  author: string;
  text: string;
  source?: string;
  createdAt: string;
  helpful: string[];
}

export interface Candidate {
  id: string;
  title: string;
  titleEn?: string;
  url: string;
  source: string;
  publishedAt: string;
  summary: string;
  category: string;
  significance: number;
  impact: number;
  contributionAi: number;
  reason: string;
  confidence: Confidence;
  scoring: "llm" | "heuristic";
  status: "review" | "approved" | "rejected";
  createdAt: string;
  votes?: VoteSummary;
  voters?: Record<string, ReviewVote>;
  discussion?: ReviewComment[];
  /** 候选被认领后也会进入时间轴，同样支持多语言正文 */
  i18n?: EventI18n;
}
