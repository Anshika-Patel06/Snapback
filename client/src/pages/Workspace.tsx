import { useState } from "react";
import { useLocation } from "wouter";
import {
  Bell,
  Plus,
  CalendarDays,
  CheckCircle2,
  Circle,
  Pencil,
  Trash2,
  ArrowUpRight,
  Briefcase,
  ShoppingBag,
  Plane,
  GraduationCap,
  Heart,
  Wallet,
  Folder,
  Sparkles,
  HardDrive,
  Download,
  RotateCcw,
  Check,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useMemories } from "@/contexts/MemoryContext";
import { dateLabel } from "@/lib/memory-utils";
import { categories, type Reminder } from "@/lib/types";
import { AppModal } from "@/components/AppModal";
import type { ReminderDraft } from "@/components/ReminderModal";
export function Reminders({
  onCreate,
  onEdit,
}: {
  onCreate: () => void;
  onEdit: (draft: ReminderDraft) => void;
}) {
  const { data, saveReminder, removeReminder } = useMemories();
  const [filter, setFilter] = useState("upcoming");
  const [deleting, setDeleting] = useState<Reminder | null>(null);
  const reminders = data.reminders
    .filter(
      r =>
        filter === "all" ||
        (filter === "completed" && r.completed) ||
        (filter === "upcoming" && !r.completed)
    )
    .sort((a, b) => new Date(a.due).getTime() - new Date(b.due).getTime());
  return (
    <div className="page-enter">
      <div className="page-heading">
        <div>
          <div className="eyebrow">LITTLE NUDGES. LESS MENTAL CLUTTER.</div>
          <h1>
            Smart reminders<span className="welcome-period">.</span>
          </h1>
          <p>Give your next step a time and a place.</p>
        </div>
        <button className="button primary" onClick={onCreate}>
          <Plus size={17} />
          Create reminder
        </button>
      </div>
      <div className="reminder-info">
        <ShieldCheck size={18} />
        <span>
          Always confirmed by you. Reminders live here in the app; no background
          push or email notifications.
        </span>
      </div>
      <div className="library-toolbar">
        <div className="filter-tabs">
          {["upcoming", "completed", "all"].map(f => (
            <button
              key={f}
              className={filter === f ? "active" : ""}
              onClick={() => setFilter(f)}
            >
              {f === "upcoming"
                ? "Upcoming"
                : f === "completed"
                  ? "Completed"
                  : "All reminders"}
              <span>
                {
                  data.reminders.filter(
                    r =>
                      f === "all" ||
                      (f === "completed" && r.completed) ||
                      (f === "upcoming" && !r.completed)
                  ).length
                }
              </span>
            </button>
          ))}
        </div>
      </div>
      {reminders.length ? (
        <div className="full-reminder-list">
          {reminders.map(r => {
            const m = data.memories.find(m => m.id === r.memoryId);
            const past = new Date(r.due).getTime() < Date.now();
            return (
              <article key={r.id} className={r.completed ? "is-completed" : ""}>
                <button
                  className="complete-circle"
                  aria-label={`${r.completed ? "Reopen" : "Complete"} ${r.title}`}
                  onClick={() => {
                    saveReminder({ ...r, completed: !r.completed });
                    toast.success(
                      r.completed ? "Reminder reopened" : "Reminder completed"
                    );
                  }}
                >
                  {r.completed ? (
                    <CheckCircle2 size={23} />
                  ) : (
                    <Circle size={23} />
                  )}
                </button>
                <div>
                  <h3>{r.title}</h3>
                  <p>{m?.title || "Your personal reminder"}</p>
                  <span className={past && !r.completed ? "overdue" : ""}>
                    <CalendarDays size={13} />
                    {dateLabel(r.due, true)}
                    {past && !r.completed && " · Past due"}
                  </span>
                </div>
                <span
                  className={`reminder-status ${r.completed ? "done" : ""}`}
                >
                  {r.completed ? "Completed" : "Confirmed"}
                </span>
                <button
                  className="icon-button"
                  aria-label={`Edit ${r.title}`}
                  onClick={() => onEdit({ reminder: r })}
                >
                  <Pencil size={16} />
                </button>
                <button
                  className="icon-button danger"
                  aria-label={`Delete ${r.title}`}
                  onClick={() => setDeleting(r)}
                >
                  <Trash2 size={16} />
                </button>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-state large">
          <span className="empty-icon">
            <Bell size={30} />
          </span>
          <h3>
            {filter === "completed"
              ? "Good things take small steps."
              : "A little room to breathe."}
          </h3>
          <p>
            {filter === "completed"
              ? "Completed reminders will appear here."
              : "No reminders in this view. Create one when you need a nudge."}
          </p>
          <button className="button primary" onClick={onCreate}>
            Create reminder
          </button>
        </div>
      )}
      {deleting && (
        <AppModal
          open
          onClose={() => setDeleting(null)}
          title="Delete this reminder?"
          description="Your screenshot memory will stay safe."
        >
          <p className="confirm-copy">
            “{deleting.title}” will be removed from your reminders.
          </p>
          <div className="modal-actions">
            <button
              className="button secondary"
              onClick={() => setDeleting(null)}
            >
              Keep reminder
            </button>
            <button
              className="button danger-button"
              onClick={() => {
                removeReminder(deleting.id);
                setDeleting(null);
              }}
            >
              Delete reminder
            </button>
          </div>
        </AppModal>
      )}
    </div>
  );
}
const categoryIcons = [
  Briefcase,
  ShoppingBag,
  Plane,
  CalendarDays,
  GraduationCap,
  Heart,
  Wallet,
  Folder,
];
export function Categories() {
  const { data } = useMemories();
  const [, navigate] = useLocation();
  return (
    <div className="page-enter">
      <div className="page-heading">
        <div>
          <div className="eyebrow">EVERY MEMORY HAS A LITTLE HOME.</div>
          <h1>
            A place for everything<span className="welcome-period">.</span>
          </h1>
          <p>Automatically organized. Always yours to rearrange.</p>
        </div>
      </div>
      <div className="categories-grid">
        {categories.map((c, i) => {
          const Icon = categoryIcons[i];
          const count = data.memories.filter(m => m.category === c).length;
          return (
            <button
              className={`category-tile category-${c.toLowerCase()}`}
              key={c}
              onClick={() => navigate(`/memories?category=${c}`)}
            >
              <span className="category-tile-icon">
                <Icon size={26} />
              </span>
              <ArrowUpRight size={20} />
              <h2>{c}</h2>
              <p>
                {count} {count === 1 ? "memory" : "memories"}
              </p>
              <span className="category-tile-note">
                {
                  [
                    "Next chapters in your career.",
                    "Good finds for later.",
                    "Places to go. Moments to make.",
                    "Things worth showing up for.",
                    "Keep your curiosity going.",
                    "The little things, just for you.",
                    "A clearer picture of your money.",
                    "A home for everything else.",
                  ][i]
                }
              </span>
            </button>
          );
        })}
      </div>
      <div className="category-help">
        <Sparkles size={18} />
        <p>
          Open any memory and choose <strong>Edit details</strong> to change its
          category.
        </p>
      </div>
    </div>
  );
}
export function Settings() {
  const { data, update, reset, storageError } = useMemories();
  const [name, setName] = useState(data.preferences.name);
  const [confirmation, setConfirmation] = useState<"reset" | "clear" | null>(
    null
  );
  function exportData() {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `snapback-memories-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast.success("Your memories have been exported");
  }
  return (
    <div className="page-enter settings-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">MAKE THIS LITTLE SPACE YOURS.</div>
          <h1>
            Your workspace<span className="welcome-period">.</span>
          </h1>
          <p>A few preferences. A little peace of mind.</p>
        </div>
      </div>
      <section className="settings-card">
        <h2>Your personal space</h2>
        <p>
          No account required. This is your private, browser-local workspace.
        </p>
        <label className="field">
          What should we call you?
          <input
            value={name}
            maxLength={35}
            onChange={e => setName(e.target.value)}
            placeholder="Your name"
          />
        </label>
        <button
          className="button primary"
          onClick={() => {
            if (!name.trim()) {
              toast.error("Please enter a name.");
              return;
            }
            update(d => ({
              ...d,
              preferences: { ...d.preferences, name: name.trim() },
            }));
            toast.success("Your workspace is a little more you");
          }}
        >
          <Check size={16} />
          Save name
        </button>
      </section>
      <section className="settings-card">
        <h2>Screenshot understanding</h2>
        <p>
          OCR reads English text in your browser. AI organizes that text on the
          server. The original image isn’t sent to AI.
        </p>
        <div className="settings-radio">
          {[
            [
              "ai",
              "OCR + AI",
              "Extract real screenshot text and organize it with AI.",
            ],
            [
              "demo",
              "Demo mode",
              "Create clearly labeled sample results. No image understanding.",
            ],
          ].map(([value, title, desc]) => (
            <label key={value}>
              <input
                type="radio"
                name="processing"
                checked={data.preferences.processing === value}
                onChange={() => {
                  update(d => ({
                    ...d,
                    preferences: {
                      ...d.preferences,
                      processing: value as "ai" | "demo",
                    },
                  }));
                  toast.success("Default processing mode updated");
                }}
              />
              <div>
                <strong>{title}</strong>
                <span>{desc}</span>
              </div>
            </label>
          ))}
        </div>
      </section>
      <section className="settings-card">
        <div className="settings-icon-heading">
          <HardDrive size={20} />
          <h2>Memories, safely in this browser</h2>
        </div>
        <p>
          {storageError
            ? "Storage is unavailable or full. Export your data to avoid losing changes."
            : "Screenshots and reminders are stored using IndexedDB on this device, and persist when you refresh."}{" "}
          Clearing your browser data will remove them. There is no cross-device
          sync or cloud account.
        </p>
        <button className="button secondary" onClick={exportData}>
          <Download size={16} />
          Export memories
        </button>
      </section>
      <section className="settings-card">
        <h2>A fresh demo, anytime</h2>
        <p>
          Restore the sample memories for a presentation, or clear your
          workspace. Both replace the current local data—export first if you
          want to keep it.
        </p>
        <div className="settings-buttons">
          <button
            className="button secondary"
            onClick={() => setConfirmation("reset")}
          >
            <RotateCcw size={16} />
            Reset demo data
          </button>
          <button
            className="button danger-outline"
            onClick={() => setConfirmation("clear")}
          >
            <Trash2 size={16} />
            Clear workspace
          </button>
        </div>
      </section>
      {confirmation && (
        <AppModal
          open
          onClose={() => setConfirmation(null)}
          title={
            confirmation === "reset"
              ? "Bring back the demo memories?"
              : "Clear this workspace?"
          }
          description="This replaces all screenshots and reminders stored in this browser."
        >
          <p className="confirm-copy">
            Export your memories first if you’d like to keep them. This action
            cannot be undone.
          </p>
          <div className="modal-actions">
            <button
              className="button secondary"
              onClick={() => setConfirmation(null)}
            >
              Cancel
            </button>
            <button
              className="button danger-button"
              onClick={() => {
                if (confirmation === "reset") reset();
                else update(d => ({ ...d, memories: [], reminders: [] }));
                toast.success(
                  confirmation === "reset"
                    ? "Demo memories restored"
                    : "Workspace cleared"
                );
                setConfirmation(null);
              }}
            >
              {confirmation === "reset"
                ? "Reset demo data"
                : "Clear everything"}
            </button>
          </div>
        </AppModal>
      )}
    </div>
  );
}
