import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BellPlus,
  Check,
  CheckCircle2,
  Circle,
  Clock3,
  Link2,
  ListTodo,
  MapPin,
  PencilLine,
  Plus,
  Sparkles,
  Unlink,
  Waypoints,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useMemories } from "@/contexts/MemoryContext";
import { CategoryBadge } from "@/components/MemoryCard";
import { MemoryVisual } from "@/components/MemoryVisual";
import { dateLabel, daysAgo, suggestedRelated } from "@/lib/memory-utils";
import { planStatusPatch } from "@/lib/archaeology-utils";
import type { Memory, PlanStatus } from "@/lib/types";
import type { PageActions } from "./Dashboard";

const statusLabel: Record<PlanStatus, string> = {
  unreviewed: "Needs your review",
  "not-started": "Not started",
  "in-progress": "In progress",
  completed: "Completed",
  dismissed: "Dismissed",
};
function setStatus(
  patchMemory: (id: string, patch: Partial<Memory>) => void,
  memory: Memory,
  status: PlanStatus
) {
  patchMemory(memory.id, planStatusPatch(status));
  toast.success(
    status === "dismissed"
      ? "Plan dismissed"
      : `Status updated · ${statusLabel[status]}`
  );
}

export function Plans({ onOpen, onRemind }: PageActions) {
  const { data, patchMemory } = useMemories();
  const [filter, setFilter] = useState<
    "review" | "active" | "completed" | "dismissed"
  >(() =>
    data.memories.some(m => (m.planStatus || "unreviewed") === "unreviewed")
      ? "review"
      : "active"
  );
  const plans = useMemo(
    () =>
      data.memories
        .filter(m => {
          const status =
            m.planStatus || (m.completed ? "completed" : "unreviewed");
          if (filter === "review") return status === "unreviewed";
          if (filter === "active")
            return (
              m.planConfirmed === true &&
              (status === "not-started" || status === "in-progress")
            );
          if (filter === "completed") return status === "completed";
          return status === "dismissed";
        })
        .sort(
          (a, b) =>
            new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime()
        ),
    [data.memories, filter]
  );
  const counts = {
    review: data.memories.filter(
      m => (m.planStatus || "unreviewed") === "unreviewed"
    ).length,
    active: data.memories.filter(
      m =>
        m.planConfirmed === true &&
        ["not-started", "in-progress"].includes(m.planStatus || "unreviewed")
    ).length,
    completed: data.memories.filter(
      m =>
        (m.planStatus || (m.completed ? "completed" : "unreviewed")) ===
        "completed"
    ).length,
    dismissed: data.memories.filter(m => m.planStatus === "dismissed").length,
  };
  function applied(memory: Memory) {
    const note = `Application status updated by you on ${new Date().toLocaleDateString()}. This app did not submit an application.`;
    patchMemory(memory.id, {
      applied: true,
      planStatus: "in-progress",
      planConfirmed: true,
      completed: false,
      notes: [memory.notes, note].filter(Boolean).join("\n"),
    });
    toast.success("Marked as applied · this app did not submit an application");
  }
  return (
    <div className="page-enter">
      <div className="page-heading archaeologist-heading">
        <div>
          <div className="eyebrow">
            OLD SCREENSHOT? NOT AUTOMATICALLY AN OLD TASK.
          </div>
          <h1>
            Forgotten Plans<span className="welcome-period">.</span>
          </h1>
          <p>
            Choose what is still an intention. Your screenshots stay yours to
            interpret.
          </p>
        </div>
      </div>
      <div className="plan-trust-note">
        <Sparkles size={17} />
        <p>
          <strong>Nothing here is marked unfinished by age alone.</strong> New
          screenshots wait for your status choice. Select Not started, In
          progress, Completed, or Dismissed—or leave an item unreviewed.
          Preloaded demo statuses are illustrative, not actions you have taken.
        </p>
      </div>
      <div className="library-toolbar">
        <div className="filter-tabs" role="tablist" aria-label="Filter plans">
          {(
            [
              ["review", "Needs review"],
              ["active", "Active"],
              ["completed", "Completed"],
              ["dismissed", "Dismissed"],
            ] as const
          ).map(([key, label]) => (
            <button
              role="tab"
              aria-selected={filter === key}
              key={key}
              className={filter === key ? "active" : ""}
              onClick={() => setFilter(key)}
            >
              {label}
              <span>{counts[key]}</span>
            </button>
          ))}
        </div>
      </div>
      {plans.length ? (
        <div className="plan-list">
          {plans.map(memory => {
            const status =
              memory.planStatus ||
              (memory.completed ? "completed" : "unreviewed");
            const review = status === "unreviewed";
            const deadline = memory.deadline ? new Date(memory.deadline) : null;
            const old = daysAgo(memory.savedAt);
            return (
              <article className={`plan-card plan-${status}`} key={memory.id}>
                <button
                  className="plan-thumb"
                  aria-label={`Open screenshot: ${memory.title}`}
                  onClick={() => onOpen(memory)}
                >
                  <MemoryVisual memory={memory} compact />
                </button>
                <div className="plan-main">
                  <div className="plan-card-top">
                    <CategoryBadge category={memory.category} />
                    {memory.mode === "demo" && (
                      <span className="demo-state-label">
                        Demo screenshot · sample status
                      </span>
                    )}
                    <span className={`plan-status status-${status}`}>
                      {statusLabel[status]}
                    </span>
                  </div>
                  <button className="plan-title" onClick={() => onOpen(memory)}>
                    {memory.title}
                  </button>
                  <p>{memory.summary}</p>
                  <div className="plan-meta">
                    <Clock3 size={13} />
                    Saved {old} {old === 1 ? "day" : "days"} ago
                    {deadline && (
                      <>
                        {" "}
                        · <MapPin size={13} />
                        {deadline.getTime() < Date.now()
                          ? "Past deadline"
                          : "Date to review"}
                        : {dateLabel(deadline.toISOString())}
                      </>
                    )}
                  </div>
                  <div className="plan-suggestion">
                    <Sparkles size={14} />
                    <span>
                      <strong>Possible next step, not a fact:</strong>{" "}
                      {memory.action}
                    </span>
                  </div>
                  {memory.applied && (
                    <div className="applied-note">
                      <CheckCircle2 size={14} />
                      Application marked in progress by you.
                    </div>
                  )}
                  <div className="plan-actions">
                    {review ? (
                      <>
                        <span className="plan-confirm-prompt">
                          If this is a plan, choose its current status:
                        </span>
                        <button
                          className="button secondary"
                          onClick={() =>
                            setStatus(patchMemory, memory, "not-started")
                          }
                        >
                          <Circle size={14} />
                          Not started
                        </button>
                        <button
                          className="button secondary"
                          onClick={() =>
                            setStatus(patchMemory, memory, "in-progress")
                          }
                        >
                          <Clock3 size={14} />
                          In progress
                        </button>
                        <button
                          className="button secondary"
                          onClick={() =>
                            setStatus(patchMemory, memory, "completed")
                          }
                        >
                          <CheckCircle2 size={14} />
                          Completed
                        </button>
                        <button
                          className="button text-button"
                          onClick={() =>
                            setStatus(patchMemory, memory, "dismissed")
                          }
                        >
                          <X size={14} />
                          Dismiss as a plan
                        </button>
                      </>
                    ) : (
                      <>
                        {status !== "completed" && status !== "dismissed" && (
                          <button
                            className="button primary"
                            onClick={() =>
                              setStatus(patchMemory, memory, "completed")
                            }
                          >
                            <CheckCircle2 size={14} />
                            Complete plan
                          </button>
                        )}
                        {status !== "dismissed" &&
                          status !== "completed" &&
                          (memory.category === "Internships" ||
                            memory.category === "Career") &&
                          !memory.applied && (
                            <button
                              className="button secondary"
                              onClick={() => applied(memory)}
                            >
                              <Check size={14} />
                              Mark as applied
                            </button>
                          )}
                        <label className="plan-status-select">
                          Change status
                          <select
                            value={status}
                            aria-label={`Change status for ${memory.title}`}
                            onChange={e =>
                              setStatus(
                                patchMemory,
                                memory,
                                e.target.value as PlanStatus
                              )
                            }
                          >
                            {(
                              [
                                "not-started",
                                "in-progress",
                                "completed",
                                "dismissed",
                              ] as PlanStatus[]
                            ).map(value => (
                              <option value={value} key={value}>
                                {statusLabel[value]}
                              </option>
                            ))}
                          </select>
                        </label>
                        <button
                          className="button text-button"
                          onClick={() => onRemind(memory)}
                        >
                          <BellPlus size={14} />
                          Create reminder
                        </button>
                      </>
                    )}
                    <button
                      className="button text-button"
                      onClick={() => onOpen(memory)}
                    >
                      <PencilLine size={14} />
                      Edit context
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-state large">
          <span className="empty-icon">
            <ListTodo size={30} />
          </span>
          <h3>
            {filter === "review"
              ? "Nothing waiting for your review."
              : filter === "active"
                ? "No active plans."
                : filter === "completed"
                  ? "No plans marked complete yet."
                  : "No dismissed plans."}
          </h3>
          <p>
            {filter === "review"
              ? "When you save a new screenshot, you can decide whether it represents a plan."
              : "Change views to revisit a different status."}
          </p>
        </div>
      )}
    </div>
  );
}

export function Stories({ onOpen, onRemind }: PageActions) {
  const { data, connectMemories, disconnectMemories, patchMemory } =
    useMemories();
  const [connectChoices, setConnectChoices] = useState<Record<string, string>>(
    {}
  );
  const groups = useMemo(() => {
    const byStory = new Map<string, Memory[]>();
    for (const memory of data.memories) {
      if (!memory.storyId) continue;
      const list = byStory.get(memory.storyId) || [];
      list.push(memory);
      byStory.set(memory.storyId, list);
    }
    return [...byStory.entries()]
      .map(([id, memories]) => ({
        id,
        title:
          memories.find(m => m.storyTitle)?.storyTitle ||
          "Connected screenshot story",
        memories: memories.sort(
          (a, b) =>
            (a.storyOrder || 0) - (b.storyOrder || 0) ||
            a.savedAt.localeCompare(b.savedAt)
        ),
      }))
      .filter(group => group.memories.length > 1);
  }, [data.memories]);
  const storiesByMember = new Set(
    groups.flatMap(g => g.memories.map(m => m.id))
  );
  const suggestions = data.memories
    .flatMap(memory =>
      suggestedRelated(memory, data.memories, 2).map(suggestion => ({
        from: memory,
        ...suggestion,
      }))
    )
    .filter(
      ({ from, memory }) =>
        !storiesByMember.has(from.id) && !storiesByMember.has(memory.id)
    )
    .slice(0, 6);
  function connect(from: Memory, toId: string) {
    if (!toId) return;
    connectMemories(from.id, toId);
    setConnectChoices(current => ({ ...current, [from.id]: "" }));
    toast.success("Screenshots connected into a saved story");
  }
  return (
    <div className="page-enter">
      <div className="page-heading archaeologist-heading">
        <div>
          <div className="eyebrow">A SAVED SCREENSHOT CAN BE ONE CHAPTER.</div>
          <h1>
            Connected stories<span className="welcome-period">.</span>
          </h1>
          <p>
            Put related evidence back in order—and correct any connection that
            does not belong.
          </p>
        </div>
      </div>
      <div className="story-trust-note">
        <Waypoints size={19} />
        <p>
          <strong>
            Stories are connected by your choices or by clearly labeled demo
            data.
          </strong>{" "}
          Suggestions use overlapping screenshot text and are not semantic AI.
          Review, edit, or remove every relationship.
        </p>
      </div>
      {groups.length ? (
        <section className="story-groups">
          {groups.map(group => (
            <article className="story-card" key={group.id}>
              <div className="story-card-header">
                <div>
                  <span className="story-overline">
                    <Waypoints size={14} />
                    {group.memories.length} linked screenshots
                  </span>
                  <h2>{group.title}</h2>
                  {group.memories.every(memory => memory.mode === "demo") && (
                    <span className="demo-state-label">
                      Fictional demo story · no application sent
                    </span>
                  )}
                  <p>
                    A timeline of saved screenshots. Dates reflect when each was
                    saved.
                  </p>
                </div>
                <button
                  className="button secondary"
                  onClick={() => onOpen(group.memories[0])}
                >
                  Revisit opportunity <ArrowUpRight size={15} />
                </button>
              </div>
              <div className="story-timeline">
                {group.memories.map((memory, index) => (
                  <article className="story-step" key={memory.id}>
                    <span className="timeline-marker" aria-hidden="true">
                      {index + 1}
                    </span>
                    <div className="story-step-card">
                      <button
                        className="story-step-image"
                        onClick={() => onOpen(memory)}
                        aria-label={`Open ${memory.title}`}
                      >
                        <MemoryVisual memory={memory} compact />
                      </button>
                      <div className="story-step-content">
                        <div className="story-step-meta">
                          <CategoryBadge category={memory.category} />
                          <span>{dateLabel(memory.savedAt)}</span>
                        </div>
                        <button
                          className="story-step-title"
                          onClick={() => onOpen(memory)}
                        >
                          {memory.title}
                        </button>
                        <p>{memory.summary}</p>
                        <label className="connection-explanation">
                          Why these connect
                          <textarea
                            value={
                              memory.storyRelation ||
                              "Part of this user-connected screenshot story."
                            }
                            onChange={event =>
                              patchMemory(memory.id, {
                                storyRelation: event.target.value,
                              })
                            }
                            rows={2}
                            aria-label={`Relationship explanation for ${memory.title}`}
                          />
                        </label>
                        <div className="story-context-line">
                          <span
                            className={`plan-status status-${memory.planStatus || "unreviewed"}`}
                          >
                            {statusLabel[memory.planStatus || "unreviewed"]}
                          </span>
                          {memory.applied && (
                            <span className="applied-note">
                              <CheckCircle2 size={13} />
                              Marked applied
                            </span>
                          )}
                          {memory.deadline && (
                            <span>
                              <Clock3 size={13} />
                              {dateLabel(memory.deadline)}
                            </span>
                          )}
                        </div>
                        <div className="story-step-actions">
                          <button
                            className="button secondary"
                            onClick={() => onOpen(memory)}
                          >
                            Open screenshot <ArrowUpRight size={14} />
                          </button>
                          <button
                            className="button text-button"
                            onClick={() => onRemind(memory)}
                          >
                            <BellPlus size={14} />
                            Add reminder
                          </button>
                          <button
                            className="button text-button danger"
                            onClick={() => {
                              disconnectMemories(
                                memory.id,
                                group.memories.find(m => m.id !== memory.id)
                                  ?.id || ""
                              );
                              toast.success(
                                "Screenshot removed from this story"
                              );
                            }}
                          >
                            <Unlink size={14} />
                            Remove from story
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </article>
          ))}
        </section>
      ) : (
        <div className="empty-state large">
          <span className="empty-icon">
            <Waypoints size={30} />
          </span>
          <h3>No connected stories yet</h3>
          <p>
            Connect two screenshots that belong to the same opportunity, trip,
            or idea.
          </p>
        </div>
      )}
      <section className="story-connect-section">
        <div className="section-heading">
          <div>
            <h2>
              <Link2 size={19} />
              Connect screenshots
            </h2>
            <p>Choose two screenshots yourself to start—or extend—a story.</p>
          </div>
        </div>
        <div className="story-connect-grid">
          {data.memories.map(memory => {
            const others = data.memories.filter(item => item.id !== memory.id);
            return (
              <article className="story-connect-card" key={memory.id}>
                <span className="story-connect-thumb">
                  <MemoryVisual memory={memory} compact />
                </span>
                <div>
                  <CategoryBadge category={memory.category} />
                  <h3>{memory.title}</h3>
                  <label className="sr-only" htmlFor={`connect-${memory.id}`}>
                    Choose screenshot to connect to {memory.title}
                  </label>
                  <select
                    id={`connect-${memory.id}`}
                    value={connectChoices[memory.id] || ""}
                    onChange={e =>
                      setConnectChoices(current => ({
                        ...current,
                        [memory.id]: e.target.value,
                      }))
                    }
                  >
                    <option value="">Choose a related screenshot…</option>
                    {others.map(item => (
                      <option key={item.id} value={item.id}>
                        {item.title}
                      </option>
                    ))}
                  </select>
                  <button
                    className="button secondary"
                    disabled={!connectChoices[memory.id]}
                    onClick={() => connect(memory, connectChoices[memory.id])}
                  >
                    <Plus size={14} />
                    Connect screenshots
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
      {suggestions.length > 0 && (
        <section className="story-suggestions">
          <div className="section-heading">
            <div>
              <h2>
                <Sparkles size={19} />
                Possible connections
              </h2>
              <p>
                These suggestions are based on shared words; decide whether they
                are actually related.
              </p>
            </div>
          </div>
          <div className="suggestion-list">
            {suggestions.map(({ from, memory, why }) => (
              <article
                className="suggestion-row"
                key={`${from.id}-${memory.id}`}
              >
                <span>{from.title}</span>
                <ArrowRight size={15} />
                <span>{memory.title}</span>
                <small>{why}</small>
                <button
                  className="button secondary"
                  onClick={() => connect(from, memory.id)}
                >
                  <Link2 size={14} />
                  Connect
                </button>
                <button
                  className="button text-button"
                  onClick={() => {
                    patchMemory(from.id, {
                      dismissedRelatedIds: [
                        ...new Set([
                          ...(from.dismissedRelatedIds || []),
                          memory.id,
                        ]),
                      ],
                    });
                    toast.success("Connection suggestion dismissed");
                  }}
                >
                  <X size={14} />
                  Not related
                </button>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
