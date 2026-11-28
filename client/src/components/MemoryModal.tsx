import { useState } from "react";
import {
  Sparkles,
  BellPlus,
  Check,
  Trash2,
  CheckCircle2,
  PencilLine,
  CalendarDays,
} from "lucide-react";
import { toast } from "sonner";
import { AppModal } from "./AppModal";
import { MemoryVisual } from "./MemoryVisual";
import { CategoryBadge } from "./MemoryCard";
import { useMemories } from "@/contexts/MemoryContext";
import { categories, type Memory } from "@/lib/types";
import { dateLabel, toDateTimeInput } from "@/lib/memory-utils";
export function MemoryModal({
  memory,
  onClose,
  onRemind,
  onDelete,
}: {
  memory: Memory;
  onClose: () => void;
  onRemind: (m: Memory) => void;
  onDelete: (m: Memory) => void;
}) {
  const { patchMemory } = useMemories();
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
  function save() {
    if (!title.trim()) {
      toast.error("Your memory needs a title.");
      return;
    }
    const d = deadline ? new Date(deadline) : null;
    if (d && !Number.isFinite(d.getTime())) {
      toast.error("Choose a valid deadline.");
      return;
    }
    patchMemory(memory.id, {
      title: title.trim(),
      summary: summary.trim(),
      category,
      reason: reason.trim(),
      details: details
        .split("\n")
        .map(t => t.trim())
        .filter(Boolean),
      action: action.trim(),
      deadline: d?.toISOString() || null,
      confirmed,
    });
    setEditing(false);
    toast.success("Memory updated");
  }
  function confirm() {
    if (!reason.trim()) {
      toast.error("Add a reason before confirming.");
      return;
    }
    setConfirmed(true);
    patchMemory(memory.id, { reason: reason.trim(), confirmed: true });
    toast.success("Your memory is confirmed");
  }
  return (
    <AppModal
      open
      onClose={onClose}
      title="The thought behind the screenshot"
      description="A little context makes a saved moment useful again."
      wide
    >
      <div className="detail-layout">
        <div className="detail-image">
          <MemoryVisual memory={memory} />
          <div className="original-label">
            {memory.mode === "demo"
              ? "Demo screenshot"
              : "Original uploaded screenshot"}
            <span>{dateLabel(memory.savedAt)}</span>
          </div>
          <div className="detail-extracted">
            <strong>Extracted content</strong>
            <p>{memory.extractedText}</p>
          </div>
        </div>
        <div className="detail-content">
          <div className="detail-topline">
            <CategoryBadge category={category} />
            <button
              className="button text-button"
              onClick={() => setEditing(v => !v)}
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
                Summary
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
                  {categories.map(c => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                Important details (one per line)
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
                Deadline (optional)
                <input
                  type="datetime-local"
                  value={deadline}
                  onChange={e => setDeadline(e.target.value)}
                />
              </label>
            </>
          ) : (
            <>
              <h2>{title}</h2>
              <p className="detail-summary">{summary}</p>
              <div className="detail-facts">
                {details
                  .split("\n")
                  .filter(Boolean)
                  .map((d, i) => (
                    <div key={i}>
                      <span />
                      {d}
                    </div>
                  ))}
                {deadline && (
                  <div>
                    <CalendarDays size={13} />
                    {dateLabel(new Date(deadline).toISOString(), true)}
                  </div>
                )}
              </div>
            </>
          )}
          <div className="why-box">
            <div className="why-title">
              <Sparkles size={17} />
              <strong>Why did I save this?</strong>
              <span>
                {confirmed
                  ? "Confirmed"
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
                ? "This is your confirmed memory. You can still edit it."
                : "A suggestion, not a fact. Only you know your intention."}
            </p>
            <button className="button" onClick={confirm}>
              <Check size={14} />
              {confirmed ? "Memory confirmed" : "This sounds right · Confirm"}
            </button>
          </div>
          <div className="next-action">
            <span>YOUR NEXT LITTLE STEP</span>
            <strong>{action}</strong>
          </div>
          <div className="detail-buttons">
            <button
              className="button primary"
              onClick={() =>
                onRemind({
                  ...memory,
                  action,
                  deadline: deadline ? new Date(deadline).toISOString() : null,
                })
              }
            >
              <BellPlus size={16} />
              Create reminder
            </button>
            {editing && (
              <button className="button secondary" onClick={save}>
                <Check size={15} />
                Save edits
              </button>
            )}
          </div>
          <div className="detail-secondary-actions">
            <button
              onClick={() => {
                patchMemory(memory.id, { completed: !memory.completed });
                toast.success(
                  memory.completed
                    ? "Memory reopened"
                    : "Memory marked as completed"
                );
                onClose();
              }}
            >
              <CheckCircle2 size={14} />
              {memory.completed ? "Reopen memory" : "Mark completed"}
            </button>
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
