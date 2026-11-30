import type { Analysis, Memory } from "./types";

export async function fingerprint(value: string) {
  const bytes = new TextEncoder().encode(value);
  if (globalThis.crypto?.subtle) {
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest))
      .map(byte => byte.toString(16).padStart(2, "0"))
      .join("");
  }
  let hash = 2166136261;
  for (const byte of bytes) hash = Math.imul(hash ^ byte, 16777619);
  return `fallback-${(hash >>> 0).toString(16)}`;
}

export function findDuplicateMemory(
  memories: Memory[],
  contentHash: string,
  _pendingHashes: string[] = []
) {
  return memories.find(memory => memory.contentHash === contentHash);
}

const ANALYSIS_CACHE = "screenshot-archaeologist-analysis-v1";
export function readAnalysisCache(hash: string): Analysis | undefined {
  try {
    const raw = localStorage.getItem(`${ANALYSIS_CACHE}:${hash}`);
    return raw ? (JSON.parse(raw) as Analysis) : undefined;
  } catch {
    return undefined;
  }
}
export function writeAnalysisCache(hash: string, analysis: Analysis) {
  try {
    localStorage.setItem(`${ANALYSIS_CACHE}:${hash}`, JSON.stringify(analysis));
  } catch {
    // A full or restricted cache must never block saving the screenshot.
  }
}
export function daysAgo(iso: string, now = Date.now()) {
  const delta = now - new Date(iso).getTime();
  return Number.isFinite(delta) ? Math.max(0, Math.floor(delta / 86400000)) : 0;
}
export function isForgotten(m: Memory, now = Date.now()) {
  return (
    !m.completed &&
    m.planStatus !== "completed" &&
    m.planStatus !== "dismissed" &&
    !m.kept &&
    daysAgo(m.lastViewed, now) >= 7 &&
    (!m.snoozedUntil || new Date(m.snoozedUntil).getTime() <= now)
  );
}
const stopwords = new Set(
  "find show me the a an i saved wanted want to visit buy about screenshots screenshot poster of for with all my some please that it happening next this where is was were did do never last month months week weeks year years saved plan plans unfinished completed".split(
    " "
  )
);
const synonyms: Record<string, string[]> = {
  internship: ["internship", "intern"],
  internships: ["internships", "internship", "intern"],
  job: ["career", "job", "internship", "opportunity"],
  jobs: ["career", "job", "internship", "opportunity"],
  opportunity: ["opportunity", "internship", "job", "career"],
  cafe: ["cafe", "café", "coffee shop"],
  products: ["shopping", "product", "headphones", "laptop"],
  product: ["shopping", "product", "headphones", "laptop"],
  laptop: ["laptop", "notebook computer"],
  scholarship: ["scholarship", "scholarships"],
  deadlines: ["deadline", "due date", "applications close", "deadline"],
  deadline: ["deadline", "due date", "applications close", "deadline"],
  courses: ["course", "education", "python"],
  course: ["course", "education", "python"],
  events: ["events", "event", "hackathon"],
  event: ["events", "event", "hackathon"],
  work: ["career", "remote", "work"],
  learning: ["education", "course", "python"],
  trip: ["travel", "cabin", "travel plan"],
  travel: ["travel", "cabin", "trip"],
  ideas: ["idea", "ideas"],
  documents: ["document", "documents", "pdf"],
};
function calendarBounds(kind: "month" | "week" | "year", offset = -1) {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  if (kind === "month") {
    const start = new Date(end.getFullYear(), end.getMonth() + offset, 1);
    const finish = new Date(end.getFullYear(), end.getMonth() + offset + 1, 1);
    finish.setMilliseconds(-1);
    return [start.getTime(), finish.getTime()];
  }
  if (kind === "week") {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7) + offset * 7);
    const finish = new Date(start);
    finish.setDate(finish.getDate() + 7);
    return [start.getTime(), finish.getTime() - 1];
  }
  const start = new Date(end.getFullYear() + offset, 0, 1);
  const finish = new Date(end.getFullYear() + offset + 1, 0, 1);
  finish.setMilliseconds(-1);
  return [start.getTime(), finish.getTime()];
}
function matchesPeriod(m: Memory, normalized: string) {
  if (normalized.includes("last month")) {
    const [a, b] = calendarBounds("month", -1);
    const d = new Date(m.savedAt).getTime();
    return d >= a && d <= b;
  }
  if (normalized.includes("this month")) {
    const [a, b] = calendarBounds("month", 0);
    const d = new Date(m.savedAt).getTime();
    return d >= a && d <= b;
  }
  if (normalized.includes("last week")) {
    const [a, b] = calendarBounds("week", -1);
    const d = new Date(m.savedAt).getTime();
    return d >= a && d <= b;
  }
  if (normalized.includes("this week")) {
    const [a, b] = calendarBounds("week", 0);
    const d = new Date(m.savedAt).getTime();
    return d >= a && d <= b;
  }
  if (normalized.includes("last year")) {
    const [a, b] = calendarBounds("year", -1);
    const d = new Date(m.savedAt).getTime();
    return d >= a && d <= b;
  }
  return true;
}
export function searchMemories(memories: Memory[], query: string) {
  if (!query.trim()) return memories;
  const normalized = query.toLowerCase().replace(/[^a-z0-9\s]/g, " ");
  const unfinished =
    /never completed|not completed|unfinished|unfinished plan/.test(normalized);
  const lastMonth = /last month|this month|last week|this week|last year/.test(
    normalized
  );
  const tokens = normalized.split(/\s+/).filter(t => t && !stopwords.has(t));
  const anchors = tokens.filter(token =>
    ["cafe", "laptop", "scholarship", "internship", "travel"].includes(token)
  );
  return memories
    .map(m => {
      const text = [
        m.title,
        m.summary,
        m.category,
        m.extractedText,
        m.reason,
        m.action,
        m.notes || "",
        m.storyTitle || "",
        m.storyRelation || "",
        ...(m.details || []),
        ...(m.links || []),
      ]
        .join(" ")
        .toLowerCase();
      const score = tokens.reduce(
        (s, t) =>
          s + ((synonyms[t] || [t]).some(word => text.includes(word)) ? 1 : 0),
        0
      );
      const anchorsMatch = anchors.every(token =>
        (synonyms[token] || [token]).some(word => text.includes(word))
      );
      const deadlineText =
        normalized.includes("next week") ||
        normalized.includes("happening next");
      const due = m.deadline ? new Date(m.deadline).getTime() : null;
      const [nextWeekStart, nextWeekEnd] = calendarBounds("week", 1);
      const deadlineMatches =
        !deadlineText ||
        (due !== null && due >= nextWeekStart && due <= nextWeekEnd);
      const unfinishedMatches =
        !unfinished ||
        (m.planConfirmed === true &&
          ["not-started", "in-progress"].includes(
            m.planStatus || "unreviewed"
          ) &&
          !m.completed);
      const periodMatches = !lastMonth || matchesPeriod(m, normalized);
      const enough =
        tokens.length === 0 ||
        score >= Math.max(1, Math.ceil(tokens.length * 0.6));
      return {
        m,
        score,
        match:
          anchorsMatch &&
          deadlineMatches &&
          unfinishedMatches &&
          periodMatches &&
          enough,
      };
    })
    .filter(x => x.match)
    .sort((a, b) => b.score - a.score)
    .map(x => x.m);
}
export function suggestedRelated(
  memory: Memory,
  memories: Memory[],
  limit = 4
) {
  const ignored = new Set([
    ...(memory.relatedIds || []),
    ...(memory.dismissedRelatedIds || []),
    memory.id,
  ]);
  const words = (m: Memory) =>
    new Set(
      [m.title, m.summary, m.extractedText, m.reason, ...m.details, m.action]
        .join(" ")
        .toLowerCase()
        .match(/[a-z0-9]{4,}/g) || []
    );
  const source = words(memory);
  return memories
    .filter(
      m =>
        !ignored.has(m.id) &&
        !m.relatedIds?.includes(memory.id) &&
        !m.dismissedRelatedIds?.includes(memory.id)
    )
    .map(m => {
      const terms = [...words(m)].filter(w => source.has(w));
      const sameStory = Boolean(memory.storyId && memory.storyId === m.storyId);
      return { memory: m, score: (sameStory ? 100 : 0) + terms.length, terms };
    })
    .filter(x => x.score >= 3)
    .sort(
      (a, b) =>
        b.score - a.score ||
        new Date(a.memory.savedAt).getTime() -
          new Date(b.memory.savedAt).getTime()
    )
    .slice(0, limit)
    .map(x => ({
      ...x,
      why: x.terms.length
        ? `Both screenshots mention ${x.terms.slice(0, 3).join(", ")}.`
        : "Part of the same saved opportunity.",
    }));
}
export function extractSafeLinks(text: string) {
  const candidates =
    text.match(/(?:https?:\/\/|www\.)[^\s<>{}\[\]"')]+/gi) || [];
  return [
    ...new Set(
      candidates
        .map(v => v.replace(/[.,;!?]+$/, ""))
        .map(v => {
          try {
            const url = new URL(v.startsWith("www.") ? "https://" + v : v);
            return ["http:", "https:"].includes(url.protocol) &&
              !url.username &&
              !url.password
              ? url.toString()
              : null;
          } catch {
            return null;
          }
        })
        .filter((x): x is string => Boolean(x))
    ),
  ].slice(0, 20);
}
export function dateLabel(iso: string, includeTime = false) {
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    ...(includeTime ? { hour: "numeric", minute: "2-digit" } : {}),
  });
}
export function relativeSaved(iso: string) {
  const days = daysAgo(iso);
  return days === 0
    ? "Saved today"
    : days === 1
      ? "Saved yesterday"
      : `Saved ${days} days ago`;
}
export function toDateTimeInput(iso: string) {
  const d = new Date(iso);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}
