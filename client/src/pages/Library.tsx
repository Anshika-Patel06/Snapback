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
  const [sort, setSort] = useState("newest");
  const [view, setView] = useState<"grid" | "list">("grid");
  useEffect(() => {
    const p = new URLSearchParams(params);
    setQuery(p.get("q") || "");
    setCategory(p.get("category") || "All");
    setFilter(p.get("filter") || "all");
  }, [params]);
  const source =
    mode === "forgotten"
      ? data.memories.filter(m => isForgotten(m))
      : data.memories;
  const found = searchMemories(source, query).filter(
    m =>
      (category === "All" || m.category === category) &&
      (filter === "all" ||
        (filter === "action" && !m.completed) ||
        (filter === "completed" && m.completed) ||
        (filter === "deadlines" &&
          !m.completed &&
          m.deadline &&
          new Date(m.deadline).getTime() >= Date.now()))
  );
  found.sort((a, b) =>
    sort === "oldest"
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
              ? "A GOOD IDEA DESERVES A SECOND CHANCE."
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
              ? "You saved them for a reason. Let’s find it again."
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
            <strong>
              {source.length} memories are ready for a second look.
            </strong>
            <p>
              Saved at least 7 days ago, not recently viewed, and not completed
              or kept.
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
              ? "“Find the internship poster I saved”"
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
            Smart text search
          </span>
        )}
      </div>
      {mode === "search" && (
        <>
          <div className="search-examples">
            {[
              "Find the internship poster I saved",
              "Show me the cafe I wanted to visit",
              "Find screenshots about Python courses",
              "Show products I wanted to buy",
              "Find the event happening next week",
            ].map(q => (
              <button key={q} onClick={() => setQuery(q)}>
                {q}
                <ArrowUpRight size={12} />
              </button>
            ))}
          </div>
          <p className="search-explainer">
            Search matches titles, categories, extracted text, and memory
            descriptions using keywords and synonyms—not semantic AI.
          </p>
        </>
      )}
      <div className="library-toolbar">
        <div className="filter-tabs">
          {[
            ["all", "All memories"],
            ["action", "Needs action"],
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
              ? "Nothing forgotten. A little peace of mind."
              : query
                ? "That memory is playing hide-and-seek."
                : "A fresh start for your memories."}
          </h3>
          <p>
            {query
              ? "Try a company, place, product, or shorter phrase."
              : mode === "forgotten"
                ? "Memories needing another look will appear here after 7 days."
                : "Upload a screenshot or try a different filter."}
          </p>
          <button
            className="button secondary"
            onClick={() => {
              if (query || category !== "All" || filter !== "all") {
                setQuery("");
                setCategory("All");
                setFilter("all");
              } else onUpload();
            }}
          >
            {query || category !== "All" || filter !== "all"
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
                  You saved this {daysAgo(m.savedAt)} days ago. Do you still
                  want to do something with it?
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
                      patchMemory(m.id, { completed: true });
                      toast.success("Memory marked as completed");
                    }}
                  >
                    <CheckCircle2 size={13} />
                    Complete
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
