import { useState } from "react";
import {
  Sparkles,
  BellPlus,
  Check,
  Trash2,
  CheckCircle2,
  PencilLine,
  CalendarDays,
  ArrowUpRight,
  Link2,
  Unlink,
  X,
  Clock3,
  Share2,
} from "lucide-react";
import { toast } from "sonner";
import { AppModal } from "./AppModal";
import { MemoryVisual } from "./MemoryVisual";
import { CategoryBadge } from "./MemoryCard";
import { useMemories } from "@/contexts/MemoryContext";
import { categories, type Memory, type PlanStatus } from "@/lib/types";
import {
  dateLabel,
  extractSafeLinks,
  suggestedRelated,
  toDateTimeInput,
} from "@/lib/memory-utils";
import { planStatusPatch } from "@/lib/archaeology-utils";

const statusLabels: Record<PlanStatus, string> = {
  unreviewed: "Needs your review",
  "not-started": "Not started",
  "in-progress": "In progress",
  completed: "Completed",
  dismissed: "Dismissed",
};

export function MemoryModal({
  memory,
  onClose,
  onRemind,
  onDelete,
  onOpen,
}: {
  memory: Memory;
  onClose: () => void;
  onRemind: (memory: Memory) => void;
  onDelete: (memory: Memory) => void;
  onOpen?: (memory: Memory) => void;
}) {
  const { data, patchMemory, update, connectMemories, disconnectMemories } =
    useMemories();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(memory.title);
  const [summary, setSummary] = useState(memory.summary);
  const [category, setCategory] = useState(memory.category);
  const [reason, setReason] = useState(memory.reason);
  const [details, setDetails] = useState(memory.details.join("\n"));
  const [action, setAction] = useState(memory.action);
  const [deadline, setDeadline] = useState(
    memory.deadline ? toDateTimeInput(memory.deadline) : ""
  );
  const [confirmed, setConfirmed] = useState(memory.confirmed);
  const [notes, setNotes] = useState(memory.notes || "");
  const [links, setLinks] = useState(
    (memory.links || extractSafeLinks(memory.extractedText)).join("\n")
  );
  const [extracted, setExtracted] = useState(memory.extractedText);
  const [connectChoice, setConnectChoice] = useState("");
  const status =
    memory.planStatus || (memory.completed ? "completed" : "unreviewed");
  const related = data.memories
    .filter(
      item =>
        item.id !== memory.id &&
        ((memory.storyId && item.storyId === memory.storyId) ||
          memory.relatedIds?.includes(item.id) ||
          item.relatedIds?.includes(memory.id))
    )
    .sort(
      (a, b) =>
        (a.storyOrder || 0) - (b.storyOrder || 0) ||
        a.savedAt.localeCompare(b.savedAt)
    );
  const suggestions = suggestedRelated(memory, data.memories).filter(
    item => !related.some(linked => linked.id === item.memory.id)
  );
  const safeLinks = extractSafeLinks(links);
  function save() {
    if (!title.trim()) {
      toast.error("Your memory needs a title.");
      return;
    }
    const date = deadline ? new Date(deadline) : null;
    if (date && !Number.isFinite(date.getTime())) {
      toast.error("Choose a valid deadline.");
      return;
    }
    const values = links
      .split("\n")
      .map(value => value.trim())
      .filter(Boolean);
    if (
      values.some(value => {
        try {
          const url = new URL(
            value.startsWith("www.") ? `https://${value}` : value
          );
          return !["https:", "http:"].includes(url.protocol);
        } catch {
          return true;
        }
      })
    ) {
      toast.error(
        "Saved links must be complete http:// or https:// URLs, one per line."
      );
      return;
    }
    patchMemory(memory.id, {
      title: title.trim(),
      summary: summary.trim(),
      category,
      reason: reason.trim(),
      details: details
        .split("\n")
        .map(value => value.trim())
        .filter(Boolean),
      action: action.trim(),
      deadline: date?.toISOString() || null,
      confirmed,
      notes,
      links: safeLinks,
      extractedText: extracted,
    });
    setEditing(false);
    toast.success("Screenshot context saved");
  }
  function cancel() {
    setTitle(memory.title);
    setSummary(memory.summary);
    setCategory(memory.category);
    setDetails(memory.details.join("\n"));
    setAction(memory.action);
    setDeadline(memory.deadline ? toDateTimeInput(memory.deadline) : "");
    setLinks(
      (memory.links || extractSafeLinks(memory.extractedText)).join("\n")
    );
    setExtracted(memory.extractedText);
    setEditing(false);
  }
  function confirmReason() {
    if (!reason.trim()) {
      toast.error("Add a reason before confirming.");
      return;
    }
    setConfirmed(true);
    patchMemory(memory.id, { reason: reason.trim(), confirmed: true });
    toast.success("Your intention is confirmed");
  }
  function statusChange(next: PlanStatus) {
    patchMemory(memory.id, planStatusPatch(next));
    toast.success(
      next === "unreviewed"
        ? "Status returned to review"
        : `You confirmed: ${statusLabels[next]}`
    );
  }
  function markApplied() {
    const note = `Application marked as applied by you on ${new Date().toLocaleDateString()}. This app did not submit an application.`;
    const newNotes = [notes, note].filter(Boolean).join("\n");
    setNotes(newNotes);
    patchMemory(memory.id, {
      ...planStatusPatch("in-progress"),
      applied: true,
      notes: newNotes,
    });
    toast.success("Marked as applied · no application was sent by this app");
  }
  function connect(id: string) {
    connectMemories(memory.id, id);
    setConnectChoice("");
    toast.success("Screenshots connected. Review the story explanation.");
  }
  function remind() {
    const date = deadline ? new Date(deadline) : null;
    if (date && !Number.isFinite(date.getTime())) {
      toast.error(
        "Correct the deadline or clear it before creating a reminder."
      );
      return;
    }
    onRemind({ ...memory, action, deadline: date?.toISOString() || null });
  }
  async function share() {
    const url = safeLinks[0] || window.location.href;
    const text = `${memory.title}\n\n${memory.summary}\n\nNext step: ${memory.action}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: memory.title, text, url });
        toast.success("Memory shared");
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        toast.success("Memory details copied to your clipboard");
      } else {
        throw new Error("Sharing is unavailable in this browser.");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast.error("Could not share this memory", {
        description:
          error instanceof Error
            ? error.message
            : "Try copying the saved link from the memory.",
      });
    }
  }
  return (
    <AppModal
      open
      onClose={onClose}
      title="The story behind the screenshot"
      description="Recover the memory. Review the intention. Choose the next action."
      wide
    >
      <div className="detail-layout">
        <div className="detail-image">
          <MemoryVisual memory={memory} />
          <div className="original-label">
            {memory.mode === "demo"
              ? "Fictional demo screenshot"
              : "Original uploaded screenshot"}
            <span>{dateLabel(memory.savedAt)}</span>
          </div>
          <div className="detail-extracted">
            <strong>
              {memory.mode === "demo"
                ? "Synthetic demo content · not OCR"
                : "OCR content · may contain errors"}
            </strong>
            {editing ? (
              <textarea
                className="ocr-editor"
                value={extracted}
                onChange={e => setExtracted(e.target.value)}
                rows={8}
                aria-label="Edit screenshot text"
              />
            ) : (
              <p>{memory.extractedText}</p>
            )}
          </div>
          <div className="detail-evidence-note">
            <Sparkles size={15} />
            <p>
              Only detectable text is analyzed. Details and dates may need
              correction; personal intention is always yours to confirm.
            </p>
          </div>
        </div>
        <div className="detail-content">
          <div className="detail-topline">
            <CategoryBadge category={category} />
            <button
              className="button text-button"
              onClick={() => (editing ? cancel() : setEditing(true))}
            >
              <PencilLine size={14} />
              {editing ? "Cancel editing" : "Edit details"}
            </button>
          </div>
          {editing ? (
            <>
              <label className="field">
                Title
                <input
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  maxLength={180}
                />
              </label>
              <label className="field">
                Description
                <textarea
                  value={summary}
                  onChange={e => setSummary(e.target.value)}
                  rows={3}
                />
              </label>
              <label className="field">
                Category
                <select
                  value={category}
                  onChange={e =>
                    setCategory(e.target.value as Memory["category"])
                  }
                >
                  {categories.map(value => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                Names, places, amounts and other detected details (one per line)
                <textarea
                  value={details}
                  onChange={e => setDetails(e.target.value)}
                  rows={3}
                />
              </label>
              <label className="field">
                Suggested next action
                <input
                  value={action}
                  onChange={e => setAction(e.target.value)}
                />
              </label>
              <label className="field">
                Date / deadline (optional, review before using)
                <input
                  type="datetime-local"
                  value={deadline}
                  onChange={e => setDeadline(e.target.value)}
                />
              </label>
              <label className="field">
                Saved links (one http / https URL per line)
                <textarea
                  value={links}
                  onChange={e => setLinks(e.target.value)}
                  rows={2}
                  placeholder="https://example.org/application"
                />
              </label>
              <button className="button secondary" onClick={save}>
                <Check size={15} />
                Save detail edits
              </button>
            </>
          ) : (
            <>
              <h2>{memory.title}</h2>
              <p className="detail-summary">{memory.summary}</p>
              <div className="detail-facts">
                {memory.details.map((value, index) => (
                  <div key={index}>
                    <span />
                    {value}
                  </div>
                ))}
                {memory.deadline && (
                  <div>
                    <CalendarDays size={13} />
                    Date to review: {dateLabel(memory.deadline, true)}
                    {new Date(memory.deadline).getTime() < Date.now()
                      ? " · Past date"
                      : ""}
                  </div>
                )}
              </div>
              <div className="saved-links">
                <strong>Saved links</strong>
                {safeLinks.length ? (
                  safeLinks.map(url => (
                    <a
                      className="saved-link"
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Link2 size={14} />
                      <span>{url}</span>
                      <ArrowUpRight size={15} />
                    </a>
                  ))
                ) : (
                  <p>
                    No usable URL was detected. Add a verified link in Edit
                    details.
                  </p>
                )}
                <small>
                  Opens the saved destination; check its authenticity before
                  sharing personal information.
                </small>
              </div>
            </>
          )}
          <div className="why-box">
            <div className="why-title">
              <Sparkles size={17} />
              <strong>Why did I save this?</strong>
              <span>
                {confirmed
                  ? "Confirmed by you"
                  : memory.mode === "demo"
                    ? "Demo suggestion"
                    : "AI suggestion"}
              </span>
            </div>
            <textarea
              className="reason-input"
              value={reason}
              onChange={e => {
                setReason(e.target.value);
                setConfirmed(false);
              }}
              rows={3}
              aria-label="Reason for saving this screenshot"
            />
            <p>
              {confirmed
                ? "This is your confirmed intention. You can still correct it."
                : "A suggestion, not a personal fact. Only you know your intention."}
            </p>
            <button className="button" onClick={confirmReason}>
              <Check size={14} />
              {confirmed
                ? "Intention confirmed"
                : "This sounds right · Confirm"}
            </button>
          </div>
          <div className="detail-notes">
            <label className="field">
              Your notes
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={3}
                placeholder="What do you remember? What should you check next?"
              />
            </label>
            <button
              className="button secondary"
              onClick={() => {
                patchMemory(memory.id, { notes });
                toast.success("Notes saved");
              }}
            >
              <Check size={14} />
              Save notes
            </button>
          </div>
          <div className="detail-plan">
            <div>
              <ListStatus status={status} />
              <strong>Current activity status</strong>
            </div>
            <p>
              {status === "unreviewed"
                ? "Is this still a plan? Choose a status to confirm. An old screenshot alone is not an unfinished task."
                : memory.mode === "demo"
                  ? "Demo status. Change it yourself to reflect what you want to do."
                  : "Status was explicitly chosen by you, not inferred from the screenshot."}
            </p>
            <select
              value={status}
              onChange={e => statusChange(e.target.value as PlanStatus)}
              aria-label="Confirm current activity status"
            >
              {Object.entries(statusLabels).map(([value, label]) => (
                <option value={value} key={value}>
                  {label}
                </option>
              ))}
            </select>
            <div className="detail-plan-actions">
              {status !== "completed" && (
                <button
                  className="button secondary"
                  onClick={() => statusChange("completed")}
                >
                  <CheckCircle2 size={14} />
                  Complete plan
                </button>
              )}
              {status !== "dismissed" && (
                <button
                  className="button text-button"
                  onClick={() => statusChange("dismissed")}
                >
                  <X size={14} />
                  Dismiss plan
                </button>
              )}
              {(memory.category === "Internships" ||
                memory.category === "Career") && (
                <button
                  className="button secondary"
                  onClick={
                    memory.applied
                      ? () => {
                          patchMemory(memory.id, { applied: false });
                          toast.success("Applied flag cleared");
                        }
                      : markApplied
                  }
                >
                  <Check size={14} />
                  {memory.applied
                    ? "Applied · clear flag"
                    : "Mark internship as applied"}
                </button>
              )}
            </div>
            <small>
              Marking applied records your activity only. This app never submits
              an application.
            </small>
          </div>
          <div className="next-action">
            <span>SUGGESTED NEXT STEP · REVIEW FIRST</span>
            <strong>{action}</strong>
          </div>
          <div className="detail-buttons">
            <button className="button primary" onClick={remind}>
              <BellPlus size={16} />
              Create linked reminder
            </button>
            <button className="button secondary" onClick={() => void share()}>
              <Share2 size={16} />
              Share details
            </button>
            {editing && (
              <button className="button secondary" onClick={save}>
                <Check size={15} />
                Save edits
              </button>
            )}
          </div>
          <section className="detail-related">
            <h3>
              <Link2 size={17} />
              Related screenshots{" "}
              {related.length > 0 && <span>{related.length}</span>}
            </h3>
            {memory.storyId && (
              <div className="story-edit-fields">
                <label className="field">
                  Story name
                  <input
                    value={memory.storyTitle || ""}
                    onChange={e =>
                      update(state => ({
                        ...state,
                        memories: state.memories.map(item =>
                          item.storyId === memory.storyId
                            ? { ...item, storyTitle: e.target.value }
                            : item
                        ),
                      }))
                    }
                  />
                </label>
                <label className="field">
                  This screenshot’s role / relationship
                  <textarea
                    rows={2}
                    value={memory.storyRelation || ""}
                    onChange={e =>
                      patchMemory(memory.id, { storyRelation: e.target.value })
                    }
                  />
                </label>
                <label className="field">
                  Order in story
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={memory.storyOrder || 1}
                    onChange={e => {
                      const value = Number(e.target.value);
                      if (Number.isFinite(value) && value >= 1)
                        patchMemory(memory.id, { storyOrder: value });
                    }}
                  />
                </label>
                <small>
                  Story edits are saved automatically in this browser.
                </small>
              </div>
            )}
            {related.length ? (
              <div className="related-memory-list">
                {related.map(item => (
                  <article key={item.id}>
                    <button
                      className="related-open"
                      onClick={() => onOpen?.(item)}
                    >
                      <span className="related-thumb">
                        <MemoryVisual memory={item} compact />
                      </span>
                      <span>
                        <strong>{item.title}</strong>
                        <small>
                          {item.storyRelation ||
                            "Manually connected screenshot"}{" "}
                          · {dateLabel(item.savedAt)}
                        </small>
                      </span>
                      <ArrowUpRight size={15} />
                    </button>
                    <button
                      className="icon-button"
                      aria-label={`Remove ${item.title} from this connection`}
                      onClick={() => {
                        disconnectMemories(item.id, memory.id);
                        toast.success(
                          "Connection removed; screenshot preserved"
                        );
                      }}
                    >
                      <Unlink size={15} />
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <p>No confirmed connections yet. Choose a screenshot below.</p>
            )}
            <div className="manual-connect">
              <label className="field">
                Connect another screenshot
                <select
                  value={connectChoice}
                  onChange={e => setConnectChoice(e.target.value)}
                >
                  <option value="">Choose a screenshot…</option>
                  {data.memories
                    .filter(
                      item =>
                        item.id !== memory.id &&
                        !related.some(linked => linked.id === item.id)
                    )
                    .map(item => (
                      <option value={item.id} key={item.id}>
                        {item.title}
                      </option>
                    ))}
                </select>
              </label>
              <button
                className="button secondary"
                disabled={!connectChoice}
                onClick={() => connect(connectChoice)}
              >
                <Link2 size={14} />
                Connect
              </button>
            </div>
            {suggestions.length > 0 && (
              <div className="detail-suggestions">
                <strong>Possible matches · shared-text suggestions</strong>
                {suggestions.map(({ memory: item, why }) => (
                  <article key={item.id}>
                    <button onClick={() => onOpen?.(item)}>
                      {item.title} <ArrowUpRight size={12} />
                    </button>
                    <p>
                      {why} This is a suggestion, not a confirmed relationship.
                    </p>
                    <div>
                      <button
                        className="button secondary"
                        onClick={() => connect(item.id)}
                      >
                        <Link2 size={13} />
                        Connect
                      </button>
                      <button
                        className="button text-button"
                        onClick={() =>
                          patchMemory(memory.id, {
                            dismissedRelatedIds: [
                              ...new Set([
                                ...(memory.dismissedRelatedIds || []),
                                item.id,
                              ]),
                            ],
                          })
                        }
                      >
                        <X size={13} />
                        Not related
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
          <div className="detail-secondary-actions">
            <button className="danger" onClick={() => onDelete(memory)}>
              <Trash2 size={14} />
              Delete screenshot
            </button>
          </div>
        </div>
      </div>
    </AppModal>
  );
}
function ListStatus({ status }: { status: PlanStatus }) {
  return (
    <span className={`plan-status status-${status}`}>
      <Clock3 size={13} />
      {statusLabels[status]}
    </span>
  );
}
