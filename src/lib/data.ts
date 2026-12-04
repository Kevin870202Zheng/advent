import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import type { Candidate, EventComment, Suggestion, TechEvent } from "./types";
import { computeTechPoints } from "./timeline";

const ROOT = process.cwd();
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, "data");
export const EVENTS_PATH = path.join(DATA_DIR, "events.json");
export const CANDIDATES_DIR = path.join(DATA_DIR, "candidates");

const dimensionsSchema = z.object({ E: z.number(), I: z.number(), C: z.number(), A: z.number() });
const contributionSchema = z.object({ human: z.number(), ai: z.number() });
const eventTextI18nSchema = z.object({
  title: z.string().optional(),
  summary: z.string().optional(),
  narration: z.string().optional(),
});
const eventI18nSchema = z.object({
  en: eventTextI18nSchema.optional(),
  ja: eventTextI18nSchema.optional(),
  ko: eventTextI18nSchema.optional(),
  es: eventTextI18nSchema.optional(),
  fr: eventTextI18nSchema.optional(),
  de: eventTextI18nSchema.optional(),
  pt: eventTextI18nSchema.optional(),
  ru: eventTextI18nSchema.optional(),
});

export const eventSchema = z.object({
  id: z.string().min(1),
  year: z.number(),
  dateLabel: z.string(),
  title: z.string(),
  titleEn: z.string(),
  era: z.enum(["深时", "文明", "工业", "信息", "智能"]),
  category: z.string(),
  impact: z.number(),
  dimensions: dimensionsSchema,
  contribution: contributionSchema,
  summary: z.string(),
  narration: z.string(),
  sources: z.array(z.string()),
  confidence: z.enum(["high", "medium", "low"]),
  speculative: z.boolean(),
  i18n: eventI18nSchema.optional(),
  status: z.enum(["published", "draft", "review", "rejected"]).optional(),
  addedAt: z.string().optional(),
});

const reviewVoteSchema = z.enum(["confirm", "doubt", "reject"]);
const reviewCommentSchema = z.object({
  id: z.string(),
  voterId: z.string(),
  author: z.string(),
  text: z.string(),
  createdAt: z.string(),
});

export const candidateSchema = z.object({
  id: z.string(),
  title: z.string(),
  titleEn: z.string().optional(),
  url: z.string(),
  source: z.string(),
  publishedAt: z.string(),
  summary: z.string(),
  category: z.string(),
  significance: z.number(),
  impact: z.number(),
  contributionAi: z.number(),
  reason: z.string(),
  confidence: z.enum(["high", "medium", "low"]),
  scoring: z.enum(["llm", "heuristic"]),
  status: z.enum(["review", "approved", "rejected"]),
  createdAt: z.string(),
  votes: z.object({ confirm: z.number(), doubt: z.number(), reject: z.number() })
    .default({ confirm: 0, doubt: 0, reject: 0 }),
  voters: z.record(z.string(), reviewVoteSchema).default({}),
  discussion: z.array(reviewCommentSchema).default([]),
  i18n: eventI18nSchema.optional(),
});

const eventCommentSchema = z.object({
  id: z.string(),
  eventId: z.string(),
  voterId: z.string(),
  author: z.string(),
  text: z.string(),
  source: z.string().optional(),
  createdAt: z.string(),
  helpful: z.array(z.string()).default([]),
});

const suggestionSchema = z.object({
  id: z.string(),
  title: z.string(),
  detail: z.string(),
  author: z.string().default("Anonymous"),
  source: z.string().optional(),
  visitorId: z.string(),
  createdAt: z.string(),
  status: z.enum(["review", "accepted", "rejected"]).default("review"),
  aiScore: z.number().optional(),
  aiReason: z.string().optional(),
  tags: z.array(z.string()).default([]),
});

export function readEvents(): TechEvent[] {
  const raw = JSON.parse(fs.readFileSync(EVENTS_PATH, "utf8"));
  return computeTechPoints(z.array(eventSchema).parse(raw) as TechEvent[]);
}

export function readCandidates(): Candidate[] {
  if (!fs.existsSync(CANDIDATES_DIR)) return [];
  return fs
    .readdirSync(CANDIDATES_DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => {
      try {
        return candidateSchema.parse(JSON.parse(fs.readFileSync(path.join(CANDIDATES_DIR, f), "utf8"))) as Candidate;
      } catch {
        return null;
      }
    })
    .filter((x): x is Candidate => x !== null)
    .sort((a, b) => b.significance - a.significance);
}

export function writeEvents(events: TechEvent[]): void {
  const clean = events.map(({ techPoints: _tp, ...rest }) => rest);
  fs.writeFileSync(EVENTS_PATH, JSON.stringify(clean, null, 2) + "\n", "utf8");
}

export function candidatePath(id: string): string {
  return path.join(CANDIDATES_DIR, `${id.replace(/[^a-zA-Z0-9_-]/g, "_")}.json`);
}

export function writeCandidate(candidate: Candidate): void {
  fs.mkdirSync(CANDIDATES_DIR, { recursive: true });
  fs.writeFileSync(candidatePath(candidate.id), JSON.stringify(candidate, null, 2) + "\n", "utf8");
}

const COMMENTS_DIR = path.join(DATA_DIR, "comments");

function commentsPath(eventId: string): string {
  return path.join(COMMENTS_DIR, `${eventId.replace(/[^a-zA-Z0-9_-]/g, "_")}.json`);
}

export function readComments(eventId: string): EventComment[] {
  const file = commentsPath(eventId);
  if (!fs.existsSync(file)) return [];
  try {
    return z.array(eventCommentSchema).parse(JSON.parse(fs.readFileSync(file, "utf8"))) as EventComment[];
  } catch {
    return [];
  }
}

export function writeComments(eventId: string, comments: EventComment[]): void {
  fs.mkdirSync(COMMENTS_DIR, { recursive: true });
  fs.writeFileSync(commentsPath(eventId), JSON.stringify(comments, null, 2) + "\n", "utf8");
}

export function readAllComments(): Record<string, EventComment[]> {
  if (!fs.existsSync(COMMENTS_DIR)) return {};
  const out: Record<string, EventComment[]> = {};
  for (const f of fs.readdirSync(COMMENTS_DIR).filter((x) => x.endsWith(".json"))) {
    const id = f.replace(/\.json$/, "");
    out[id] = readComments(id);
  }
  return out;
}

const SUGGESTIONS_DIR = path.join(DATA_DIR, "suggestions");
export const SUGGESTIONS_PATH = SUGGESTIONS_DIR;

function suggestionPath(id: string): string {
  return path.join(SUGGESTIONS_DIR, `${id.replace(/[^a-zA-Z0-9_-]/g, "_")}.json`);
}

export function readSuggestions(): Suggestion[] {
  if (!fs.existsSync(SUGGESTIONS_DIR)) return [];
  return fs
    .readdirSync(SUGGESTIONS_DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => {
      try {
        return suggestionSchema.parse(JSON.parse(fs.readFileSync(path.join(SUGGESTIONS_DIR, f), "utf8"))) as Suggestion;
      } catch {
        return null;
      }
    })
    .filter((x): x is Suggestion => x !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function writeSuggestion(suggestion: Suggestion): void {
  fs.mkdirSync(SUGGESTIONS_DIR, { recursive: true, mode: 0o775 });
  const file = suggestionPath(suggestion.id);
  fs.writeFileSync(file, JSON.stringify(suggestion, null, 2) + "\n", { encoding: "utf8", mode: 0o664 });
  try {
    fs.chmodSync(file, 0o664);
  } catch {
    // 某些文件系统不支持 chmod，忽略
  }
}

export function writeSuggestions(all: Suggestion[]): void {
  fs.mkdirSync(SUGGESTIONS_DIR, { recursive: true });
  for (const s of all) writeSuggestion(s);
}
