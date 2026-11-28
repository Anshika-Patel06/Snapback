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
export default function Dashboard({ onUpload, onOpen, onRemind }: PageActions) {
  const { data, saveReminder } = useMemories();
  const [, navigate] = useLocation();
  const active = data.reminders
    .filter(r => !r.completed)
    .sort((a, b) => new Date(a.due).getTime() - new Date(b.due).getTime());
  const forgotten = data.memories.filter(m => isForgotten(m));
  const deadlines = data.memories.filter(
    m =>
      !m.completed &&
      m.deadline &&
      new Date(m.deadline).getTime() >= Date.now() &&
      new Date(m.deadline).getTime() < Date.now() + 7 * 86400000
  );
  const waiting = data.memories.filter(m => !m.completed);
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
          <p>Your screenshots remember what you forget.</p>
        </div>
        <button className="button primary upload-button" onClick={onUpload}>
          <Plus size={18} />
          Upload screenshot
        </button>
      </div>
      <section className="welcome-banner">
        <div>
          <span className="banner-tag">
            <Sparkles size={13} /> YOUR SECOND BRAIN, JUST A LITTLE LIGHTER
          </span>
          <h2>
            You saved the screenshot.
            <br />
            We’ll help you save the thought.
          </h2>
          <p>Turn “I’ll come back to this” into something you actually do.</p>
          <button onClick={onUpload}>
            Recover your next memory <ArrowRight size={16} />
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
                {data.memories.slice(0, 3).map(m => (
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
                        Saved {daysAgo(m.savedAt)} days ago · Still on your
                        mind?
                      </span>
                    </div>
                    <ArrowUpRight size={16} />
                  </button>
                ))}
              </div>
            ) : (
              <div className="small-empty">
                <Check size={18} />
                You’re all caught up. No forgotten memories here.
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
            <p>We connect the dots, so you can remember the reason.</p>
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
              <strong>{waiting.length} memories waiting for action</strong>
              <span>A small step could make them useful.</span>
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
