import type { Memory } from "./types";
export function daysAgo(iso: string, now = Date.now()) {
  return Math.max(0, Math.floor((now - new Date(iso).getTime()) / 86400000));
}
export function isForgotten(m: Memory, now = Date.now()) {
  return (
    !m.completed &&
    !m.kept &&
    daysAgo(m.lastViewed, now) >= 7 &&
    (!m.snoozedUntil || new Date(m.snoozedUntil).getTime() <= now)
  );
}
const stopwords = new Set(
  "find show me the a an i saved wanted want to visit buy about screenshots screenshot poster of for with all my some please that it happening".split(
    " "
  )
);
const synonyms: Record<string, string[]> = {
  internship: ["internship", "intern", "career"],
  job: ["career", "job", "internship"],
  jobs: ["career", "job", "internship"],
  cafe: ["cafe", "coffee"],
  products: ["shopping", "product", "headphones"],
  product: ["shopping", "product"],
  courses: ["course", "education"],
  course: ["course", "education"],
  events: ["events", "event", "hackathon"],
  event: ["events", "event", "hackathon"],
  work: ["career", "remote", "work"],
  learning: ["education", "course", "python"],
  trip: ["travel", "cabin"],
  coffee: ["coffee", "cafe"],
};
export function searchMemories(memories: Memory[], query: string): Memory[] {
  if (!query.trim()) return memories;
  const normalized = query.toLowerCase().replace(/[^a-z0-9\s]/g, " ");
  const nextWeek = normalized.includes("next week");
  const thisWeek = normalized.includes("this week");
  const tokens = normalized
    .split(/\s+/)
    .filter(
      t =>
        t &&
        !stopwords.has(t) &&
        !((nextWeek || thisWeek) && ["next", "this", "week"].includes(t))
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
        ...m.details,
      ]
        .join(" ")
        .toLowerCase();
      const score = tokens.reduce(
        (s, t) =>
          s + ((synonyms[t] || [t]).some(word => text.includes(word)) ? 1 : 0),
        0
      );
      const delta = m.deadline
        ? (new Date(m.deadline).getTime() - Date.now()) / 86400000
        : null;
      const datesMatch =
        (!nextWeek && !thisWeek) ||
        (delta !== null && delta >= 0 && delta <= (nextWeek ? 14 : 7));
      return {
        m,
        score,
        match: datesMatch && (tokens.length === 0 || score === tokens.length),
      };
    })
    .filter(x => x.match)
    .sort((a, b) => b.score - a.score)
    .map(x => x.m);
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
