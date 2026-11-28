import { useState } from "react";
import { useLocation } from "wouter";
import {
  Images,
  Bell,
  CalendarDays,
  History,
  ArrowUpRight,
  ArrowRight,
  Sparkles,
  Plus,
  Check,
  Coffee,
  Briefcase,
  Code2,
  Circle,
  Search,
  Waypoints,
} from "lucide-react";
import { useMemories } from "@/contexts/MemoryContext";
import { MemoryCard, CategoryBadge } from "@/components/MemoryCard";
import { MemoryVisual } from "@/components/MemoryVisual";
import { dateLabel, daysAgo, isForgotten } from "@/lib/memory-utils";
import { toast } from "sonner";
import type { Memory } from "@/lib/types";
export type PageActions = {
  onUpload: () => void;
  onOpen: (m: Memory) => void;
  onRemind: (m?: Memory) => void;
};
function isConfirmedActivePlan(memory: Memory) {
  return (
    memory.planConfirmed === true &&
    (memory.planStatus === "not-started" ||
      memory.planStatus === "in-progress") &&
    !memory.completed
  );
}
export default function Dashboard({ onUpload, onOpen, onRemind }: PageActions) {
  const { data, saveReminder } = useMemories();
  const [, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const active = data.reminders
    .filter(r => !r.completed && !r.dismissed)
    .sort((a, b) => new Date(a.due).getTime() - new Date(b.due).getTime());
  const forgotten = data.memories.filter(m => isForgotten(m));
  const activePlans = data.memories.filter(isConfirmedActivePlan);
  const deadlines = activePlans.filter(
    m =>
      m.deadline &&
      new Date(m.deadline).getTime() >= Date.now() &&
      new Date(m.deadline).getTime() < Date.now() + 7 * 86400000
  );
  const recentMemories = [...data.memories].sort((a, b) => {
    const savedA = new Date(a.savedAt).getTime();
    const savedB = new Date(b.savedAt).getTime();
    return (
      (Number.isFinite(savedB) ? savedB : 0) -
      (Number.isFinite(savedA) ? savedA : 0)
    );
  });
  const storyGroups = (() => {
    const grouped = new Map<string, Memory[]>();
    for (const memory of data.memories) {
      if (!memory.storyId) continue;
      const members = grouped.get(memory.storyId) || [];
      members.push(memory);
      grouped.set(memory.storyId, members);
    }
    return [...grouped.entries()]
      .map(([id, memories]) => {
        const ordered = [...memories].sort(
          (a, b) =>
            (a.storyOrder || 0) - (b.storyOrder || 0) ||
            a.savedAt.localeCompare(b.savedAt)
        );
        const savedTimes = ordered
          .map(memory => new Date(memory.savedAt).getTime())
          .filter(Number.isFinite);
        return {
          id,
          title:
            ordered.find(memory => memory.storyTitle)?.storyTitle ||
            "Connected screenshot story",
          memories: ordered,
          newestSavedAt: savedTimes.length ? Math.max(...savedTimes) : 0,
        };
      })
      .filter(group => group.memories.length > 1)
      .sort((a, b) => b.newestSavedAt - a.newestSavedAt);
  })();
  const storyTeaser =
    storyGroups.find(group => group.memories.every(m => m.mode === "demo")) ||
    storyGroups[0];
  const stats = [
    {
      label: "Screenshots saved",
      value: data.memories.length,
      icon: Images,
      note: "Little moments, all in one place",
      color: "purple",
      path: "/memories",
    },
    {
      label: "Active reminders",
      value: active.length,
      icon: Bell,
      note: "Your next steps, remembered",
      color: "blue",
      path: "/reminders",
    },
    {
      label: "Upcoming deadlines",
      value: deadlines.length,
      icon: CalendarDays,
      note: "A little heads-up for this week",
      color: "orange",
      path: "/memories?filter=deadlines",
    },
    {
      label: "Forgotten memories",
      value: forgotten.length,
      icon: History,
      note: "Ready for a second look",
      color: "green",
      path: "/forgotten",
    },
  ];
  return (
    <div className="page-enter">
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            A LITTLE MORE PRESENT, A LITTLE LESS FORGETFUL.
          </div>
          <h1>
            Good morning, {data.preferences.name}
            <span className="welcome-period">.</span>
          </h1>
          <p>Your saved screenshots, with context you can review.</p>
        </div>
        <button className="button primary upload-button" onClick={onUpload}>
          <Plus size={18} />
          Upload screenshot
        </button>
      </div>
      <section className="welcome-banner">
        <div>
          <span className="banner-tag">
            <Sparkles size={13} /> SCREENSHOT ARCHAEOLOGIST
          </span>
          <h2>
            Recover the memory. Understand the intention. Complete the action.
          </h2>
          <p>
            Search saved screenshots, review connected stories, and choose which
            next steps are yours.
          </p>
          <button onClick={() => navigate("/search")}>
            Search your memories <ArrowRight size={16} />
          </button>
        </div>
        <div className="banner-memory-stack" aria-hidden="true">
          <div className="mini-screenshot mini-course">
            <Code2 size={24} />
            <span>
              Learn something
              <br />
              <b>new.</b>
            </span>
          </div>
          <div className="mini-screenshot mini-cafe">
            <img src="/manus-storage/cafe_9c74b1b1.jpeg" alt="" />
            <span>
              your next
              <br />
              slow sunday.
            </span>
          </div>
          <div className="banner-caption">
            <span>
              <Check size={12} />
            </span>{" "}
            A thought worth keeping.
          </div>
          <span className="banner-spark">+</span>
        </div>
      </section>
      <section
        className="dashboard-search"
        aria-label="Search saved screenshots"
      >
        <form
          className="dashboard-search-form"
          onSubmit={event => {
            event.preventDefault();
            navigate(`/search?q=${encodeURIComponent(searchTerm.trim())}`);
          }}
        >
          <label className="sr-only" htmlFor="dashboard-memory-search">
            Search by the phrase you remember
          </label>
          <Search size={20} aria-hidden="true" />
          <input
            id="dashboard-memory-search"
            value={searchTerm}
            onChange={event => setSearchTerm(event.target.value)}
            placeholder="What did you save for that internship, cafe, or trip?"
          />
          <button className="button primary" type="submit">
            Search
          </button>
        </form>
        <p className="dashboard-search-note">
          Everyday phrases work through practical keywords and synonyms—not
          semantic AI.
        </p>
        <div className="dashboard-shortcuts">
          <button onClick={() => navigate("/stories")}>
            <Waypoints size={16} /> Connected stories <ArrowUpRight size={14} />
          </button>
          <button onClick={() => navigate("/forgotten")}>
            <History size={16} /> Candidates for review{" "}
            <ArrowUpRight size={14} />
          </button>
        </div>
      </section>
      <section className="stats-row">
        {stats.map(({ label, value, icon: Icon, note, color, path }) => (
          <button
            className="stat-card"
            key={label}
            onClick={() => navigate(path)}
          >
            <div className="stat-top">
              <span>{label}</span>
              <span className={`stat-icon ${color}`}>
                <Icon size={18} />
              </span>
            </div>
            <strong>{value.toString().padStart(2, "0")}</strong>
            <span className="stat-note">{note}</span>
          </button>
        ))}
      </section>
      <div className="dashboard-columns">
        <div className="dashboard-main">
          <section>
            <div className="section-heading">
              <div>
                <h2>
                  Recently captured <span>{data.memories.length}</span>
                </h2>
                <p>Fresh screenshots. Useful little memories.</p>
              </div>
              <button
                className="view-link"
                onClick={() => navigate("/memories")}
              >
                View all <ArrowUpRight size={15} />
              </button>
            </div>
            {data.memories.length ? (
              <div className="recent-grid">
                {recentMemories.slice(0, 3).map(m => (
                  <MemoryCard
                    key={m.id}
                    memory={m}
                    onOpen={onOpen}
                    onRemind={onRemind}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <Images size={30} />
                <h3>Your first memory is waiting</h3>
                <p>Upload a screenshot and give it a little context.</p>
                <button className="button primary" onClick={onUpload}>
                  Upload screenshot
                </button>
              </div>
            )}
          </section>
          <section className="dashboard-stories">
            <div className="section-heading">
              <div>
                <h2>
                  <Waypoints size={19} /> Connected stories
                </h2>
                <p>
                  Only screenshots already grouped in your library appear here.
                </p>
              </div>
              <button
                className="view-link"
                onClick={() => navigate("/stories")}
              >
                All stories <ArrowUpRight size={15} />
              </button>
            </div>
            {storyTeaser ? (
              <button
                className="dashboard-story-teaser"
                onClick={() => navigate("/stories")}
              >
                <span className="story-overline">
                  <Waypoints size={14} />
                  {storyTeaser.memories.length} linked screenshots
                </span>
                <strong>{storyTeaser.title}</strong>
                <span>
                  {storyTeaser.memories.map(memory => memory.title).join(" · ")}
                </span>
                <span className="view-link">
                  {storyTeaser.memories.every(memory => memory.mode === "demo")
                    ? "Explore the demo journey"
                    : "Explore this connected story"}
                  <ArrowUpRight size={14} />
                </span>
              </button>
            ) : (
              <div className="small-empty">
                No connected screenshot stories yet. You can connect saved items
                in Stories.
              </div>
            )}
          </section>
          <section className="recovered-section">
            <div className="section-heading">
              <div>
                <h2>
                  <History size={19} />
                  Your Memories, Recovered{" "}
                  <span className="new-pill">A SECOND LOOK</span>
                </h2>
                <p>Good ideas don’t deserve to get lost in your camera roll.</p>
              </div>
              <button
                className="view-link"
                onClick={() => navigate("/forgotten")}
              >
                Explore <ArrowUpRight size={15} />
              </button>
            </div>
            {forgotten.length ? (
              <div className="recovered-grid">
                {forgotten.slice(0, 2).map(m => (
                  <button
                    key={m.id}
                    className="recovered-card"
                    onClick={() => onOpen(m)}
                  >
                    <div className="recovered-thumb">
                      <MemoryVisual memory={m} compact />
                    </div>
                    <div>
                      <CategoryBadge category={m.category} />
                      <h3>{m.title}</h3>
                      <span>
                        Saved {daysAgo(m.savedAt)} days ago · A candidate for
                        your review
                      </span>
                    </div>
                    <ArrowUpRight size={16} />
                  </button>
                ))}
              </div>
            ) : (
              <div className="small-empty">
                <Check size={18} />
                No memories are currently candidates for review.
              </div>
            )}
          </section>
        </div>
        <aside className="dashboard-aside">
          <section className="reminder-panel">
            <div className="aside-heading">
              <h2>Coming up next</h2>
              <button
                className="icon-button"
                aria-label="Create reminder"
                onClick={() => onRemind()}
              >
                <Plus size={17} />
              </button>
            </div>
            <p className="aside-subtitle">A gentle nudge. Right on time.</p>
            <div className="reminder-list">
              {active.slice(0, 3).map((r, i) => {
                const m = data.memories.find(m => m.id === r.memoryId);
                const Icon =
                  m?.category === "Career"
                    ? Briefcase
                    : m?.category === "Personal"
                      ? Coffee
                      : CalendarDays;
                return (
                  <div className="reminder-item" key={r.id}>
                    <span
                      className={`reminder-item-icon ${["purple", "orange", "blue"][i]}`}
                    >
                      <Icon size={17} />
                    </span>
                    <div>
                      <button
                        onClick={() => (m ? onOpen(m) : navigate("/reminders"))}
                      >
                        {r.title}
                      </button>
                      <span>
                        <CalendarDays size={11} />
                        {dateLabel(r.due, true)}
                      </span>
                    </div>
                    <button
                      className="reminder-check"
                      aria-label={`Complete ${r.title}`}
                      onClick={() => {
                        saveReminder({ ...r, completed: true });
                        toast.success(
                          "One less thing on your mind. Reminder completed."
                        );
                      }}
                    >
                      <Circle size={17} />
                    </button>
                  </div>
                );
              })}
              {!active.length && (
                <div className="small-empty">
                  No upcoming reminders. A little room to breathe.
                </div>
              )}
            </div>
            <button
              className="reminder-view"
              onClick={() => navigate("/reminders")}
            >
              All reminders <ArrowRight size={14} />
            </button>
          </section>
          <section className="thought-panel">
            <span className="thought-icon">
              <Sparkles size={20} />
            </span>
            <div className="eyebrow">MORE THAN JUST A SCREENSHOT</div>
            <h3>
              “Why did I<br />
              save this?”
            </h3>
            <p>
              Bring a saved screenshot back into view and decide what it means
              to you.
            </p>
            <button
              onClick={() =>
                data.memories.length ? onOpen(data.memories[0]) : onUpload()
              }
            >
              Meet your memory <ArrowUpRight size={15} />
            </button>
            <div className="thought-bottom">
              <span />
              Always a suggestion. Always yours to confirm.
            </div>
          </section>
          <button
            className="waiting-card"
            onClick={() => navigate("/memories?filter=action")}
          >
            <span className="waiting-icon">
              <Images size={18} />
            </span>
            <div>
              <strong>{activePlans.length} confirmed plans to act on</strong>
              <span>
                Only plans marked not started or in progress are counted.
              </span>
            </div>
            <ArrowUpRight size={16} />
          </button>
        </aside>
      </div>
      <footer className="page-footer">
        <span>A little less to remember. A little more room to live.</span>
        <span>Made for your everyday mind.</span>
      </footer>
    </div>
  );
}
