import { useEffect, useRef, useState } from "react";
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
  BellOff,
  FileText,
  Lightbulb,
  FileUp,
} from "lucide-react";
import { toast } from "sonner";
import { parseImportedData, useMemories } from "@/contexts/MemoryContext";
import { dateLabel } from "@/lib/memory-utils";
import {
  categories,
  type Category,
  type Memory,
  type Reminder,
} from "@/lib/types";
import { AppModal } from "@/components/AppModal";
import type { ReminderDraft } from "@/components/ReminderModal";
import { MemoryVisual } from "@/components/MemoryVisual";

type ReminderFilter =
  | "upcoming"
  | "overdue"
  | "dismissed"
  | "completed"
  | "all";

const reminderFilters: { key: ReminderFilter; label: string }[] = [
  { key: "upcoming", label: "Upcoming" },
  { key: "overdue", label: "Overdue" },
  { key: "dismissed", label: "Dismissed" },
  { key: "completed", label: "Completed" },
  { key: "all", label: "All reminders" },
];

function matchesReminderFilter(
  reminder: Reminder,
  filter: ReminderFilter,
  now: number
) {
  const due = new Date(reminder.due).getTime();
  switch (filter) {
    case "upcoming":
      return !reminder.completed && !reminder.dismissed && due >= now;
    case "overdue":
      return !reminder.completed && !reminder.dismissed && due < now;
    case "dismissed":
      return Boolean(reminder.dismissed) && !reminder.completed;
    case "completed":
      return reminder.completed;
    case "all":
      return true;
  }
}

export function Reminders({
  onCreate,
  onEdit,
  onOpen,
}: {
  onCreate: () => void;
  onEdit: (draft: ReminderDraft) => void;
  onOpen?: (memory: Memory) => void;
}) {
  const { data, saveReminder, removeReminder } = useMemories();
  const [filter, setFilter] = useState<ReminderFilter>("upcoming");
  const [deleting, setDeleting] = useState<Reminder | null>(null);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const reminders = data.reminders
    .filter(r => matchesReminderFilter(r, filter, now))
    .sort((a, b) => new Date(a.due).getTime() - new Date(b.due).getTime());
  return (
    <div className="page-enter">
      <div className="page-heading">
        <div>
          <div className="eyebrow">LITTLE NUDGES. LESS MENTAL CLUTTER.</div>
          <h1>
            Screenshot reminders<span className="welcome-period">.</span>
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
          Always confirmed by you. Optional browser alerts work only while this
          app is open; it checks about every 30 seconds. If unsupported or
          denied, reminders stay in-app. No push or email, and nothing is
          delivered while the browser is closed.
        </span>
      </div>
      <div className="library-toolbar">
        <div className="filter-tabs">
          {reminderFilters.map(({ key, label }) => (
            <button
              key={key}
              className={filter === key ? "active" : ""}
              onClick={() => setFilter(key)}
            >
              {label}
              <span>
                {
                  data.reminders.filter(r => matchesReminderFilter(r, key, now))
                    .length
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
            const past = new Date(r.due).getTime() < now;
            const overdue = past && !r.completed && !r.dismissed;
            return (
              <article key={r.id} className={r.completed ? "is-completed" : ""}>
                <button
                  className="complete-circle"
                  aria-label={`${r.completed ? "Reopen" : "Complete"} ${r.title}`}
                  onClick={() => {
                    saveReminder({
                      ...r,
                      completed: !r.completed,
                      dismissed: false,
                    });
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
                  {m && onOpen ? (
                    <button
                      type="button"
                      aria-label={`Open original screenshot: ${m.title}`}
                      onClick={() => onOpen(m)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 9,
                        marginTop: 6,
                        padding: 0,
                        border: 0,
                        background: "transparent",
                        color: "inherit",
                        textAlign: "left",
                        font: "inherit",
                        cursor: "pointer",
                        maxWidth: "100%",
                      }}
                    >
                      <span
                        aria-hidden="true"
                        style={{
                          display: "block",
                          width: 42,
                          height: 42,
                          flex: "0 0 42px",
                          overflow: "hidden",
                          borderRadius: 6,
                        }}
                      >
                        <MemoryVisual memory={m} compact />
                      </span>
                      <span>{m.title}</span>
                      <ArrowUpRight size={13} />
                    </button>
                  ) : (
                    <p>{m?.title || "Your personal reminder"}</p>
                  )}
                  <span className={overdue ? "overdue" : ""}>
                    <CalendarDays size={13} />
                    {dateLabel(r.due, true)}
                    {overdue && " · Past due"}
                  </span>
                </div>
                <span
                  className={`reminder-status ${r.completed ? "done" : ""}`}
                >
                  {r.completed
                    ? "Completed"
                    : r.dismissed
                      ? "Dismissed"
                      : overdue
                        ? "Overdue"
                        : "Confirmed"}
                </span>
                {!r.completed && (
                  <button
                    className="icon-button"
                    aria-label={`${r.dismissed ? "Restore" : "Dismiss"} ${r.title}`}
                    title={
                      r.dismissed ? "Restore reminder" : "Dismiss reminder"
                    }
                    onClick={() => {
                      saveReminder({ ...r, dismissed: !r.dismissed });
                      toast.success(
                        r.dismissed ? "Reminder restored" : "Reminder dismissed"
                      );
                    }}
                  >
                    {r.dismissed ? (
                      <RotateCcw size={16} />
                    ) : (
                      <BellOff size={16} />
                    )}
                  </button>
                )}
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
              : filter === "dismissed"
                ? "Nothing set aside."
                : filter === "overdue"
                  ? "Nothing is overdue."
                  : "A little room to breathe."}
          </h3>
          <p>
            {filter === "completed"
              ? "Completed reminders will appear here."
              : filter === "dismissed"
                ? "Dismissed reminders stay saved here until you restore or complete them."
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
const categoryDetails: Record<
  Category,
  { icon: typeof Briefcase; note: string }
> = {
  Education: {
    icon: GraduationCap,
    note: "Courses, learning paths, and things to study.",
  },
  Internships: {
    icon: Briefcase,
    note: "Opportunities and applications to follow up.",
  },
  Travel: { icon: Plane, note: "Places to go. Moments to make." },
  Shopping: {
    icon: ShoppingBag,
    note: "Good finds, products, and ideas for later.",
  },
  Events: { icon: CalendarDays, note: "Things worth showing up for." },
  Documents: {
    icon: FileText,
    note: "Reference material worth keeping close.",
  },
  Ideas: { icon: Lightbulb, note: "Possibilities worth coming back to." },
  Career: { icon: Briefcase, note: "Next chapters and moves in your career." },
  Personal: { icon: Heart, note: "The little things, just for you." },
  Finance: { icon: Wallet, note: "A clearer picture of your money." },
  Other: { icon: Folder, note: "A home for everything else." },
};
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
        {categories.map(c => {
          const { icon: Icon, note } = categoryDetails[c];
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
              <span className="category-tile-note">{note}</span>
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
  const { data, update, reset, importData, storageError } = useMemories();
  const [name, setName] = useState(data.preferences.name);
  const [confirmation, setConfirmation] = useState<"reset" | "clear" | null>(
    null
  );
  const importInput = useRef<HTMLInputElement>(null);
  const notificationApiAvailable =
    typeof window !== "undefined" && "Notification" in window;
  const secureContext = typeof window !== "undefined" && window.isSecureContext;
  const notificationPermission = notificationApiAvailable
    ? Notification.permission
    : undefined;
  const notificationsEnabled = Boolean(
    data.preferences.notifications &&
      notificationApiAvailable &&
      secureContext &&
      notificationPermission === "granted"
  );

  useEffect(() => {
    if (
      data.preferences.notifications &&
      (!notificationApiAvailable ||
        !secureContext ||
        notificationPermission !== "granted")
    ) {
      update(d => ({
        ...d,
        preferences: { ...d.preferences, notifications: false },
      }));
    }
  }, [
    data.preferences.notifications,
    notificationApiAvailable,
    notificationPermission,
    secureContext,
    update,
  ]);

  function saveNotificationPreference(enabled: boolean) {
    update(d => ({
      ...d,
      preferences: { ...d.preferences, notifications: enabled },
    }));
  }

  async function enableBrowserNotifications() {
    if (!notificationApiAvailable) {
      toast.error(
        "This browser does not support browser notifications. Reminders remain in the app."
      );
      return;
    }
    if (!secureContext) {
      toast.error(
        "Browser notifications require a secure connection. Reminders remain in the app."
      );
      return;
    }
    if (Notification.permission === "denied") {
      saveNotificationPreference(false);
      toast.error(
        "Permission is denied in browser settings. Reminders remain in the app."
      );
      return;
    }
    if (Notification.permission === "granted") {
      saveNotificationPreference(true);
      toast.success("Browser notifications enabled while the app is open");
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        saveNotificationPreference(true);
        toast.success("Browser notifications enabled while the app is open");
      } else {
        saveNotificationPreference(false);
        toast.error(
          permission === "denied"
            ? "Permission was denied. Reminders remain in the app."
            : "Permission was not granted. Reminders remain in the app."
        );
      }
    } catch {
      saveNotificationPreference(false);
      toast.error(
        "The browser could not request notification permission. Reminders remain in the app."
      );
    }
  }

  function testBrowserNotification() {
    if (!notificationApiAvailable || !secureContext) {
      toast.error(
        "Browser notifications are unavailable here. Reminders remain in the app."
      );
      return;
    }
    if (
      Notification.permission !== "granted" ||
      !data.preferences.notifications
    ) {
      toast.error("Enable browser notifications before testing them.");
      return;
    }
    try {
      new Notification("Screenshot Archaeologist test", {
        body: "Browser alerts work only while the app is open. Due reminders are checked about every 30 seconds.",
      });
      toast.success(
        "Test notification requested. Browser and system settings may still suppress it."
      );
    } catch {
      toast.error(
        "The browser could not show a notification. Check its site settings; reminders remain available in the app."
      );
    }
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `screenshot-archaeologist-memories-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast.success("Your memories have been exported");
  }
  async function restoreData(file: File) {
    try {
      if (file.size > 50 * 1024 * 1024)
        throw new Error("Backups must be smaller than 50 MB.");
      const parsed = parseImportedData(JSON.parse(await file.text()));
      if (
        !window.confirm(
          `Replace this browser workspace with ${parsed.memories.length} screenshots and ${parsed.reminders.length} reminders? Export your current memories first if you want to keep them.`
        )
      )
        return;
      importData(parsed);
    } catch (error) {
      toast.error("Could not restore this backup", {
        description:
          error instanceof Error ? error.message : "Choose a valid JSON export.",
      });
    } finally {
      if (importInput.current) importInput.current.value = "";
    }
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
        <h2>Browser notifications</h2>
        <p>
          Optional browser alerts work only while Screenshot Archaeologist is
          open. The app checks for due reminders about every 30 seconds. If
          notifications are unsupported or permission is denied, reminders
          remain available in-app. There are no push or email alerts, and
          nothing is delivered while the browser is closed.
        </p>
        {!notificationApiAvailable && (
          <p className="muted small">
            This browser does not support notifications; use the in-app
            reminders list.
          </p>
        )}
        {notificationApiAvailable && !secureContext && (
          <p className="muted small">
            Notifications require a secure connection. Reminders remain
            available in-app.
          </p>
        )}
        {notificationApiAvailable &&
          secureContext &&
          notificationPermission === "denied" && (
            <p className="muted small">
              Permission is denied in browser settings. Change it there to
              enable optional alerts; reminders remain in-app.
            </p>
          )}
        {notificationApiAvailable &&
          secureContext &&
          notificationPermission === "default" && (
            <p className="muted small">
              Permission has not been requested. Clicking Enable will ask your
              browser; no prompt appears automatically.
            </p>
          )}
        {notificationApiAvailable &&
          secureContext &&
          notificationPermission === "granted" && (
            <p className="muted small">
              Browser permission is granted. The optional reminder alerts are{" "}
              {notificationsEnabled ? "enabled" : "currently disabled"}.
            </p>
          )}
        <div className="settings-buttons">
          {notificationApiAvailable &&
            secureContext &&
            (notificationsEnabled ? (
              <button
                className="button secondary"
                onClick={() => {
                  saveNotificationPreference(false);
                  toast.success("Browser notifications disabled");
                }}
              >
                Disable browser notifications
              </button>
            ) : (
              <button
                className="button primary"
                onClick={enableBrowserNotifications}
                disabled={notificationPermission === "denied"}
              >
                Enable browser notifications
              </button>
            ))}
          <button
            className="button secondary"
            onClick={testBrowserNotification}
            disabled={!notificationsEnabled}
          >
            Test notification
          </button>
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
        <input
          ref={importInput}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={event => {
            const file = event.target.files?.[0];
            if (file) void restoreData(file);
          }}
        />
        <button
          className="button secondary"
          onClick={() => importInput.current?.click()}
        >
          <FileUp size={16} />
          Restore backup
        </button>
        <p className="muted small">
          Restore replaces this browser’s workspace after validation. Images stay local;
          no backup is uploaded to a server.
        </p>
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
