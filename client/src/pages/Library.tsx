import { useEffect, useState } from "react";
import { useLocation, useSearch } from "wouter";
import {
  Search,
  Plus,
  LayoutGrid,
  List,
  History,
  Sparkles,
  BellPlus,
  CheckCircle2,
  Bookmark,
  Trash2,
  Clock3,
  Images,
  ArrowUpRight,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useMemories } from "@/contexts/MemoryContext";
import { MemoryCard, CategoryBadge } from "@/components/MemoryCard";
import { MemoryVisual } from "@/components/MemoryVisual";
import { categories, type Memory } from "@/lib/types";
import {
  daysAgo,
  isForgotten,
  searchMemories,
  relativeSaved,
} from "@/lib/memory-utils";
import { dateOffset } from "@/lib/demo";
import type { PageActions } from "./Dashboard";
function localDateKey(iso: string) {
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return "";
  const year = date.getFullYear().toString().padStart(4, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");
  return `${year}-${month}-${day}`;
}
export default function Library({
  mode = "library",
  onUpload,
  onOpen,
  onRemind,
  onDelete,
}: {
  mode?: "library" | "forgotten" | "search";
  onDelete: (m: Memory) => void;
} & PageActions) {
  const { data, patchMemory } = useMemories();
  const params = useSearch();
  const p = new URLSearchParams(params);
  const [query, setQuery] = useState(p.get("q") || "");
  const [category, setCategory] = useState(p.get("category") || "All");
  const [filter, setFilter] = useState(p.get("filter") || "all");
  const [savedFrom, setSavedFrom] = useState(p.get("savedFrom") || "");
  const [savedTo, setSavedTo] = useState(p.get("savedTo") || "");
  const [sort, setSort] = useState(mode === "search" ? "relevance" : "newest");
  const [view, setView] = useState<"grid" | "list">("grid");
  useEffect(() => {
    const p = new URLSearchParams(params);
    setQuery(p.get("q") || "");
    setCategory(p.get("category") || "All");
    setFilter(p.get("filter") || "all");
    setSavedFrom(p.get("savedFrom") || "");
    setSavedTo(p.get("savedTo") || "");
  }, [params]);
  const source =
    mode === "forgotten"
      ? data.memories.filter(m => isForgotten(m))
      : data.memories;
  const found = [...searchMemories(source, query)].filter(m => {
    const status = m.planStatus || (m.completed ? "completed" : "unreviewed");
    const confirmedActive =
      m.planConfirmed === true &&
      (status === "not-started" || status === "in-progress") &&
      !m.completed;
    const savedDate = localDateKey(m.savedAt);
    const inSavedRange =
      Boolean(savedDate) &&
      (!savedFrom || savedDate >= savedFrom) &&
      (!savedTo || savedDate <= savedTo);
    return (
      (category === "All" || m.category === category) &&
      inSavedRange &&
      (filter === "all" ||
        (filter === "action" && confirmedActive) ||
        (filter === "unreviewed" && status === "unreviewed") ||
        (filter === "completed" && status === "completed") ||
        (filter === "deadlines" &&
          confirmedActive &&
          m.deadline &&
          new Date(m.deadline).getTime() >= Date.now()))
    );
  });
  found.sort((a, b) =>
    sort === "relevance"
      ? 0
      : sort === "oldest"
        ? new Date(a.savedAt).getTime() - new Date(b.savedAt).getTime()
        : sort === "title"
          ? a.title.localeCompare(b.title)
          : new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime()
  );
  function keep(m: Memory) {
    patchMemory(m.id, { kept: true, lastViewed: new Date().toISOString() });
    toast.success("Kept in your memories", {
      description: "It won’t appear in Forgotten Memories anymore.",
    });
  }
  return (
    <div className="page-enter">
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            {mode === "forgotten"
              ? "AGE IS A CUE TO REVIEW—NOT AN ASSUMPTION."
              : mode === "search"
                ? "FIND THE THOUGHT. NOT JUST THE FILE."
                : "YOUR CAMERA ROLL, WITH A LITTLE CONTEXT."}
          </div>
          <h1>
            {mode === "forgotten"
              ? "Forgotten Memories"
              : mode === "search"
                ? "What’s on your mind?"
                : "All screenshots"}
            <span className="welcome-period">.</span>
          </h1>
          <p>
            {mode === "forgotten"
              ? "Age is a cue for review—not proof that you meant to act. Decide what still matters to you."
              : mode === "search"
                ? "Describe what you remember. We’ll find the screenshot."
                : "Every saved moment, and the reason behind it."}
          </p>
        </div>
        <button className="button primary" onClick={onUpload}>
          <Plus size={17} />
          Upload screenshot
        </button>
      </div>
      {mode === "forgotten" && (
        <div className="rescue-banner">
          <span className="rescue-icon">
            <History size={26} />
          </span>
          <div>
            <strong>{source.length} memories are candidates for review.</strong>
            <p>
              Age helps surface saved screenshots; it does not assume they are
              plans. These were saved at least 7 days ago, have not been viewed
              recently, and are not completed, dismissed, or kept.
            </p>
          </div>
          <Sparkles size={24} />
        </div>
      )}
      <div
        className={`library-search ${mode === "search" ? "search-large" : ""}`}
      >
        <Search size={20} />
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={
            mode === "search"
              ? "“Find the internship I saved last month”"
              : "Search your memories…"
          }
          aria-label="Search screenshot memories"
        />
        {query && (
          <button
            className="icon-button"
            aria-label="Clear search"
            onClick={() => setQuery("")}
          >
            <X size={17} />
          </button>
        )}
        {mode === "search" && (
          <span className="search-mode">
            <Sparkles size={13} />
            Keywords + synonyms
          </span>
        )}
      </div>
      {mode === "search" && (
        <>
          <div className="search-examples">
            {[
              "Find the internship I saved last month",
              "Show me the cafe I wanted to visit",
              "Find the scholarship deadline",
              "Where is the laptop I wanted to buy?",
              "Find the travel plan I never completed",
            ].map(q => (
              <button key={q} onClick={() => setQuery(q)}>
                {q}
                <ArrowUpRight size={12} />
              </button>
            ))}
          </div>
          <p className="search-explainer">
            Search uses practical keywords and synonyms across titles,
            categories, extracted text, and descriptions—not semantic AI.
          </p>
        </>
      )}
      <div className="library-toolbar">
        <div className="filter-tabs">
          {[
            ["all", "All memories"],
            ["action", "Confirmed plans"],
            ["unreviewed", "Needs review"],
            ["completed", "Completed"],
          ].map(([f, label]) => (
            <button
              key={f}
              className={filter === f ? "active" : ""}
              onClick={() => setFilter(f)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="toolbar-controls">
          <div className="saved-date-filters">
            <label>
              <span>Saved from</span>
              <input
                type="date"
                aria-label="Saved from date"
                value={savedFrom}
                onChange={event => setSavedFrom(event.target.value)}
              />
            </label>
            <label>
              <span>Saved to</span>
              <input
                type="date"
                aria-label="Saved to date"
                value={savedTo}
                onChange={event => setSavedTo(event.target.value)}
              />
            </label>
          </div>
          <select
            aria-label="Filter category"
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            <option value="All">All categories</option>
            {categories.map(c => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select
            aria-label="Sort screenshots"
            value={sort}
            onChange={e => setSort(e.target.value)}
          >
            <option value="relevance">Best text matches</option>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="title">Title A–Z</option>
          </select>
          <div className="view-toggle">
            <button
              className={view === "grid" ? "active" : ""}
              aria-label="Grid view"
              onClick={() => setView("grid")}
            >
              <LayoutGrid size={16} />
            </button>
            <button
              className={view === "list" ? "active" : ""}
              aria-label="List view"
              onClick={() => setView("list")}
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </div>
      <div className="result-count">
        {found.length} {found.length === 1 ? "memory" : "memories"}
        {query
          ? ` matching “${query}”`
          : category !== "All"
            ? ` in ${category}`
            : ""}
        {filter === "deadlines" && " with upcoming deadlines"}
        {(savedFrom || savedTo) &&
          ` · saved ${savedFrom || "any date"} to ${savedTo || "any date"}`}
      </div>
      {found.length === 0 ? (
        <div className="empty-state large">
          <span className="empty-icon">
            {mode === "forgotten" ? (
              <History size={32} />
            ) : (
              <Search size={32} />
            )}
          </span>
          <h3>
            {mode === "forgotten"
              ? "No memories currently need another look."
              : query
                ? "That memory is playing hide-and-seek."
                : "A fresh start for your memories."}
          </h3>
          <p>
            {query
              ? "Try a company, place, product, or shorter phrase."
              : mode === "forgotten"
                ? "Older saved screenshots can appear here as candidates for your review."
                : "Upload a screenshot or try a different filter."}
          </p>
          <button
            className="button secondary"
            onClick={() => {
              if (
                query ||
                category !== "All" ||
                filter !== "all" ||
                savedFrom ||
                savedTo
              ) {
                setQuery("");
                setCategory("All");
                setFilter("all");
                setSavedFrom("");
                setSavedTo("");
              } else onUpload();
            }}
          >
            {query ||
            category !== "All" ||
            filter !== "all" ||
            savedFrom ||
            savedTo
              ? "Clear filters"
              : "Upload screenshot"}
          </button>
        </div>
      ) : mode === "forgotten" ? (
        <div className="forgotten-grid">
          {found.map(m => (
            <article className="forgotten-card" key={m.id}>
              <button className="forgotten-image" onClick={() => onOpen(m)}>
                <MemoryVisual memory={m} />
              </button>
              <div className="forgotten-content">
                <CategoryBadge category={m.category} />
                <button className="card-title" onClick={() => onOpen(m)}>
                  {m.title}
                </button>
                <p className="rescue-question">
                  Saved {daysAgo(m.savedAt)} days ago. Does this still matter to
                  you?
                </p>
                <div className="rescue-reason">
                  <Sparkles size={14} />
                  <p>
                    {m.reason}
                    <small>
                      {m.confirmed
                        ? "Your confirmed memory"
                        : "Suggested reason · not yet confirmed"}
                    </small>
                  </p>
                </div>
                <div className="rescue-actions">
                  <button
                    className="button primary"
                    onClick={() => onRemind(m)}
                  >
                    <BellPlus size={14} />
                    Create reminder
                  </button>
                  <button
                    className="button secondary"
                    onClick={() => {
                      patchMemory(m.id, { snoozedUntil: dateOffset(3) });
                      toast.success("We’ll bring this memory back in 3 days");
                    }}
                  >
                    <Clock3 size={14} />
                    Remind me later
                  </button>
                </div>
                <div className="rescue-secondary">
                  <button
                    onClick={() => {
                      patchMemory(m.id, {
                        planStatus: "completed",
                        planConfirmed: true,
                        completed: true,
                      });
                      toast.success("Plan marked as completed");
                    }}
                  >
                    <CheckCircle2 size={13} />
                    Complete plan
                  </button>
                  <button
                    onClick={() => {
                      patchMemory(m.id, {
                        planStatus: "dismissed",
                        planConfirmed: true,
                        completed: false,
                      });
                      toast.success("Dismissed as a plan");
                    }}
                  >
                    <X size={13} />
                    Dismiss as a plan
                  </button>
                  <button onClick={() => keep(m)}>
                    <Bookmark size={13} />
                    Keep
                  </button>
                  <button onClick={() => onDelete(m)}>
                    <Trash2 size={13} />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : view === "grid" ? (
        <div className="library-grid">
          {found.map(m => (
            <MemoryCard
              key={m.id}
              memory={m}
              onOpen={onOpen}
              onRemind={onRemind}
            />
          ))}
        </div>
      ) : (
        <div className="memory-list-view">
          {found.map(m => (
            <article key={m.id}>
              <button className="list-thumb" onClick={() => onOpen(m)}>
                <MemoryVisual memory={m} />
              </button>
              <div>
                <CategoryBadge category={m.category} />
                <button className="card-title" onClick={() => onOpen(m)}>
                  {m.title}
                </button>
                <p>{m.summary}</p>
              </div>
              <span>{relativeSaved(m.savedAt)}</span>
              <button className="button secondary" onClick={() => onRemind(m)}>
                <BellPlus size={14} />
                Remind me
              </button>
              <button
                className="icon-button"
                aria-label={`Open ${m.title}`}
                onClick={() => onOpen(m)}
              >
                <ArrowUpRight size={18} />
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
