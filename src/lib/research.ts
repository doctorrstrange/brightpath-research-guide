// Client-safe types and pure helpers for the research pipeline.
export const STAGES = ["searching", "reading", "writing", "reviewing"] as const;
export type Stage = (typeof STAGES)[number];
export type ReportStatus = Stage | "completed" | "failed";

export type Source = { title: string; url: string; snippet: string };
export type SourceNote = { index: number; text: string };
export type Critic = {
  score: number;
  verdict: string;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
};

export type ReportSummary = {
  id: string;
  topic: string;
  status: ReportStatus;
  score: number | null;
  createdAt: string;
};

export type ReportDetail = {
  id: string;
  topic: string;
  status: ReportStatus;
  error: string | null;
  sources: Source[];
  hasNotes: boolean;
  reportMd: string | null;
  critic: Critic | null;
  createdAt: string;
  updatedAt: string;
};

export const STAGE_LABELS: Record<Stage, { name: string; doing: string; done: string }> = {
  searching: {
    name: "Search Agent",
    doing: "Searching the web for recent sources",
    done: "Sources found",
  },
  reading: {
    name: "Reader Agent",
    doing: "Reading the pages and extracting content",
    done: "Pages read",
  },
  writing: { name: "Writer", doing: "Writing the structured report", done: "Report written" },
  reviewing: { name: "Critic", doing: "Reviewing and scoring the report", done: "Report reviewed" },
};

export function isStage(status: string): status is Stage {
  return (STAGES as readonly string[]).includes(status);
}

// The stage a stopped report continues from, judged by what it already holds.
export function resumeStage(report: {
  sourceCount: number;
  hasNotes: boolean;
  hasReport: boolean;
}): Stage {
  if (report.hasReport) return "reviewing";
  if (report.sourceCount === 0) return "searching";
  if (!report.hasNotes) return "reading";
  return "writing";
}

export function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value)));
}

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&nbsp;": " ",
};

// Turns a web page into plain readable text: drops code, styling and page chrome.
export function htmlToText(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(
      /<(script|style|noscript|svg|nav|footer|header|form|iframe|aside)\b[\s\S]*?<\/\1>/gi,
      " ",
    )
    .replace(/<\/(p|div|section|article|li|h[1-6]|tr|blockquote)>|<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(amp|lt|gt|quot|#39|apos|nbsp);/g, (m) => ENTITIES[m] ?? m)
    .replace(/[ \t\f\v\r]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim();
}
