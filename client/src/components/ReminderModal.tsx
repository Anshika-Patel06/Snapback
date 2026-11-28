import { useState } from "react";
import { BellPlus, Sparkles, Check } from "lucide-react";
import { toast } from "sonner";
import { AppModal } from "./AppModal";
import { useMemories } from "@/contexts/MemoryContext";
import { dateOffset } from "@/lib/demo";
import { toDateTimeInput } from "@/lib/memory-utils";
import type { Memory, Reminder } from "@/lib/types";
export type ReminderDraft = {
  memory?: Memory;
  reminder?: Reminder;
  due?: string;
};
export function ReminderModal({
  draft,
  onClose,
}: {
  draft: ReminderDraft;
  onClose: () => void;
}) {
  const { saveReminder } = useMemories();
  const [title, setTitle] = useState(
    draft.reminder?.title || draft.memory?.action || ""
  );
  const [due, setDue] = useState(
    toDateTimeInput(
      draft.reminder?.due ||
        draft.due ||
        draft.memory?.deadline ||
        dateOffset(1)
    )
  );
  const [confirmed, setConfirmed] = useState(
    Boolean(draft.reminder) || !draft.memory
  );
  const [error, setError] = useState("");
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Give your reminder a title.");
      return;
    }
    const d = new Date(due);
    if (!due || !Number.isFinite(d.getTime())) {
      setError("Choose a valid date and time.");
      return;
    }
    if (d.getTime() < Date.now() && !draft.reminder) {
      setError("Choose a date and time in the future.");
      return;
    }
    if (!confirmed) {
      setError("Please confirm this suggested reminder before saving.");
      return;
    }
    saveReminder({
      id: draft.reminder?.id || crypto.randomUUID(),
      memoryId: draft.reminder?.memoryId || draft.memory?.id,
      title: title.trim(),
      due: d.toISOString(),
      completed: draft.reminder?.completed || false,
      dismissed: draft.reminder?.dismissed ?? false,
      createdAt: draft.reminder?.createdAt || new Date().toISOString(),
    });
    toast.success(
      draft.reminder ? "Reminder updated" : "Reminder confirmed and created"
    );
    onClose();
  }
  return (
    <AppModal
      open
      onClose={onClose}
      title={draft.reminder ? "Edit your reminder" : "A little nudge for later"}
      description="Your next step, at the right time."
    >
      <form onSubmit={submit} className="form-stack">
        {draft.memory && (
          <div className="suggestion-box">
            <Sparkles size={18} />
            <div>
              <strong>
                {draft.memory.mode === "demo"
                  ? "Demo suggestion"
                  : "AI suggestion"}
              </strong>
              <p>
                {draft.memory.deadline
                  ? "We found a possible date. Please check it before confirming."
                  : "No clear deadline was found. Choose a date that works for you."}
              </p>
            </div>
          </div>
        )}
        <label className="field">
          What would you like to remember?
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="e.g. Apply for the internship"
            maxLength={180}
            required
          />
        </label>
        <label className="field">
          Date and time
          <input
            type="datetime-local"
            value={due}
            onChange={e => setDue(e.target.value)}
            required
          />
        </label>
        <p className="muted small">
          Local time · Optional browser alerts work only while this app is open;
          it checks about every 30 seconds. If unsupported or denied, reminders
          stay in-app. No push or email, and nothing is delivered while the
          browser is closed.
        </p>
        {draft.memory && !draft.reminder && (
          <label className="check-label">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={e => setConfirmed(e.target.checked)}
            />
            I’ve reviewed and confirm this suggested reminder.
          </label>
        )}
        {error && (
          <div className="error-box" role="alert">
            {error}
          </div>
        )}
        <div className="modal-actions">
          <button type="button" className="button secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="button primary" type="submit">
            {draft.reminder ? <Check size={17} /> : <BellPlus size={17} />}{" "}
            {draft.reminder ? "Save changes" : "Confirm reminder"}
          </button>
        </div>
      </form>
    </AppModal>
  );
}
