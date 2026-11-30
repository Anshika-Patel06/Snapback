import { useEffect, useRef, useState } from "react";
import { Route, Switch, useLocation } from "wouter";
import { Toaster, toast } from "sonner";
import {
  LayoutDashboard,
  Images,
  Bell,
  History,
  FolderOpen,
  Search,
  Settings as SettingsIcon,
  ArrowUpRight,
  HelpCircle,
  Menu,
  X,
  Check,
  HardDrive,
  Sparkles,
  Briefcase,
  ShoppingBag,
  Plane,
  CalendarDays,
  GraduationCap,
  Heart,
  Wallet,
  Folder,
  Waypoints,
  ListTodo,
  FileText,
  Lightbulb,
  School,
} from "lucide-react";
import ErrorBoundary from "./components/ErrorBoundary";
import { TooltipProvider } from "./components/ui/tooltip";
import { MemoryProvider, useMemories } from "./contexts/MemoryContext";
import Dashboard from "./pages/Dashboard";
import Library from "./pages/Library";
import { Reminders, Categories, Settings } from "./pages/Workspace";
import { Plans, Stories } from "./pages/Archaeology";
import NotFound from "./pages/NotFound";
import { UploadModal } from "./components/UploadModal";
import { MemoryModal } from "./components/MemoryModal";
import { ReminderModal, type ReminderDraft } from "./components/ReminderModal";
import { AppModal } from "./components/AppModal";
import { isForgotten } from "./lib/memory-utils";
import { categories, type Memory } from "./lib/types";
const navItems = [
  { path: "/", label: "Overview", icon: LayoutDashboard },
  { path: "/memories", label: "All screenshots", icon: Images },
  { path: "/stories", label: "Connected stories", icon: Waypoints },
  { path: "/plans", label: "Forgotten plans", icon: ListTodo },
  { path: "/reminders", label: "Screenshot reminders", icon: Bell },
  { path: "/forgotten", label: "Forgotten screenshots", icon: History },
  { path: "/categories", label: "Categories", icon: FolderOpen },
];
const categoryIcon = (category: (typeof categories)[number]) =>
  ({
    Education: School,
    Internships: Briefcase,
    Travel: Plane,
    Shopping: ShoppingBag,
    Events: CalendarDays,
    Documents: FileText,
    Ideas: Lightbulb,
    Career: Briefcase,
    Personal: Heart,
    Finance: Wallet,
    Other: Folder,
  })[category];
function Brand() {
  return (
    <div className="brand">
      <img src="/archaeologist-logo.svg" alt="" />
      <span className="brand-name">
        <strong>Screenshot</strong>
        <em>Archaeologist</em>
      </span>
    </div>
  );
}
function AppShell() {
  const store = useMemories();
  const { data, ready, patchMemory, removeMemory, saving, storageError } =
    store;
  const [path, navigate] = useLocation();
  const [upload, setUpload] = useState(false);
  const [opened, setOpened] = useState<string | null>(null);
  const [draft, setDraft] = useState<ReminderDraft | null>(null);
  const [deleting, setDeleting] = useState<Memory | null>(null);
  const [help, setHelp] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const notified = useRef(new Set<string>());
  const memory = data.memories.find(m => m.id === opened);
  const forgotten = data.memories.filter(m => isForgotten(m)).length;
  const active = data.reminders.filter(
    r => !r.completed && !r.dismissed
  ).length;
  const unreviewedPlans = data.memories.filter(
    m => (m.planStatus || "unreviewed") === "unreviewed"
  ).length;
  const routeTitle =
    path === "/search"
      ? "Search memories"
      : path === "/settings"
        ? "Your workspace"
        : path === "/stories"
          ? "Connected stories"
          : path === "/plans"
            ? "Forgotten plans"
            : navItems.find(n => n.path === path)?.label || "Your memories";
  useEffect(() => {
    setMobile(false);
  }, [path]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        searchInput.current?.focus();
      }
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const deliver = () => {
      const now = Date.now();
      for (const reminder of data.reminders) {
        const due = new Date(reminder.due).getTime();
        if (
          reminder.completed ||
          reminder.dismissed ||
          !Number.isFinite(due) ||
          due > now
        )
          continue;
        const key = `archaeologist-reminder:${reminder.id}:${reminder.due}`;
        if (notified.current.has(key)) continue;
        try {
          if (sessionStorage.getItem(key)) {
            notified.current.add(key);
            continue;
          }
        } catch {
          /* In-memory duplicate prevention still works. */
        }
        try {
          if (
            data.preferences.notifications &&
            "Notification" in window &&
            Notification.permission === "granted"
          ) {
            const notification = new Notification(reminder.title, {
              body: `Due reminder · ${data.memories.find(m => m.id === reminder.memoryId)?.title || "Open your screenshot reminders"}`,
              tag: key,
            });
            notification.onclick = () => {
              window.focus();
              navigate("/reminders");
              notification.close();
            };
          } else {
            toast.info(`Reminder due: ${reminder.title}`, {
              description:
                "This in-app notice only appears while Screenshot Archaeologist is open.",
            });
          }
        } catch {
          toast.info(`Reminder due: ${reminder.title}`, {
            description: "See the in-app reminders list.",
          });
        }
        notified.current.add(key);
        try {
          sessionStorage.setItem(key, "1");
        } catch {
          /* Restricted storage does not prevent in-app reminders. */
        }
      }
    };
    deliver();
    const timer = window.setInterval(deliver, 30000);
    return () => window.clearInterval(timer);
  }, [
    data.reminders,
    data.memories,
    data.preferences.notifications,
    ready,
    navigate,
  ]);
  function open(m: Memory) {
    patchMemory(m.id, { lastViewed: new Date().toISOString() });
    setOpened(m.id);
  }
  function remind(m?: Memory) {
    setDraft(m ? { memory: m } : {});
  }
  const actions = {
    onUpload: () => setUpload(true),
    onOpen: open,
    onRemind: remind,
  };
  if (!ready)
    return (
      <div className="app-loading">
        <Brand />
        <div className="loading-dots">
          <i />
          <i />
          <i />
        </div>
        <p>Making a little room for your memories…</p>
      </div>
    );
  return (
    <div className="app-shell">
      {mobile && (
        <button
          className="sidebar-backdrop"
          aria-label="Close navigation"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={`sidebar ${mobile ? "mobile-open" : ""}`}>
        <button
          className="brand-button"
          onClick={() => navigate("/")}
          aria-label="Screenshot Archaeologist dashboard"
        >
          <Brand />
        </button>
        <div className="workspace-switch">
          <span className="workspace-icon">A</span>
          <div>
            <strong>Personal workspace</strong>
            <span>Good things, remembered.</span>
          </div>
          <span className="workspace-dot" />
        </div>
        <div className="nav-group-title">YOUR SPACE</div>
        <nav className="main-nav">
          {navItems.map(({ path: p, label, icon: Icon }) => (
            <button
              key={p}
              className={path === p ? "active" : ""}
              onClick={() => navigate(p)}
            >
              <Icon size={18} />
              <span>{label}</span>
              {p === "/forgotten" && forgotten > 0 && (
                <span className="nav-count">{forgotten}</span>
              )}
              {p === "/memories" && (
                <span className="nav-count subtle">{data.memories.length}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-divider" />
        <div className="nav-group-title">A PLACE FOR EVERYTHING</div>
        <nav className="category-nav">
          {categories.slice(0, 8).map(c => {
            const Icon = categoryIcon(c);
            return (
              <button
                key={c}
                onClick={() => navigate(`/memories?category=${c}`)}
              >
                <span className={`category-dot category-${c.toLowerCase()}`}>
                  <Icon size={13} />
                </span>
                <span>{c}</span>
                <span>
                  {data.memories.filter(m => m.category === c).length}
                </span>
              </button>
            );
          })}
          <button
            className="all-categories"
            onClick={() => navigate("/categories")}
          >
            All categories
            <ArrowUpRight size={13} />
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="local-card">
            <span>
              <HardDrive size={16} />
            </span>
            <div>
              <strong>A little space of your own.</strong>
              <p>Memories stay in this browser.</p>
            </div>
          </div>
          <button
            className={`sidebar-link ${path === "/settings" ? "active" : ""}`}
            onClick={() => navigate("/settings")}
          >
            <SettingsIcon size={17} />
            Settings
          </button>
          <button className="sidebar-link" onClick={() => setHelp(true)}>
            <HelpCircle size={17} />A little help
            <ArrowUpRight size={14} />
          </button>
          <button className="profile" onClick={() => navigate("/settings")}>
            <span className="avatar">
              {data.preferences.name.slice(0, 1).toUpperCase()}
            </span>
            <div>
              <strong>{data.preferences.name}’s workspace</strong>
              <span>Personal · Browser-local</span>
            </div>
            <SettingsIcon size={14} />
          </button>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="mobile-menu icon-button"
              onClick={() => setMobile(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <span>Your workspace</span>
            <span className="breadcrumb-slash">/</span>
            <strong>{routeTitle}</strong>
          </div>
          <form
            className="global-search"
            onSubmit={e => {
              e.preventDefault();
              navigate(`/search?q=${encodeURIComponent(search)}`);
              searchInput.current?.blur();
            }}
          >
            <Search size={16} />
            <input
              ref={searchInput}
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Find something you saved…"
              aria-label="Global memory search"
            />
            <kbd>⌘ K</kbd>
          </form>
          <div className="topbar-actions">
            <span className={`sync-status ${storageError ? "sync-error" : ""}`}>
              <span />
              {storageError
                ? "Storage issue"
                : saving
                  ? "Saving…"
                  : "Saved locally"}
            </span>
            <button
              className="notification-button icon-button"
              aria-label={`${active} active reminders, ${unreviewedPlans} plans to review`}
              onClick={() => navigate("/reminders")}
            >
              <Bell size={19} />
              {active > 0 && <i />}
            </button>
            <button
              className="top-avatar"
              aria-label="Workspace settings"
              onClick={() => navigate("/settings")}
            >
              {data.preferences.name.slice(0, 1).toUpperCase()}
            </button>
          </div>
        </header>
        <main className="page-content">
          <Switch>
            <Route path="/">
              <Dashboard {...actions} />
            </Route>
            <Route path="/memories">
              <Library {...actions} onDelete={setDeleting} />
            </Route>
            <Route path="/forgotten">
              <Library mode="forgotten" {...actions} onDelete={setDeleting} />
            </Route>
            <Route path="/stories">
              <Stories {...actions} />
            </Route>
            <Route path="/plans">
              <Plans {...actions} />
            </Route>
            <Route path="/search">
              <Library mode="search" {...actions} onDelete={setDeleting} />
            </Route>
            <Route path="/reminders">
              <Reminders
                onCreate={() => remind()}
                onEdit={setDraft}
                onOpen={open}
              />
            </Route>
            <Route path="/categories">
              <Categories />
            </Route>
            <Route path="/settings">
              <Settings />
            </Route>
            <Route path="/404" component={NotFound} />
            <Route component={NotFound} />
          </Switch>
        </main>
      </div>
      {upload && <UploadModal open onClose={() => setUpload(false)} />}{" "}
      {memory && (
        <MemoryModal
          key={memory.id}
          memory={memory}
          onClose={() => setOpened(null)}
          onOpen={open}
          onRemind={m => {
            setOpened(null);
            remind(m);
          }}
          onDelete={m => {
            setOpened(null);
            setDeleting(m);
          }}
        />
      )}
      {draft && (
        <ReminderModal
          key={draft.reminder?.id || draft.memory?.id || "new"}
          draft={draft}
          onClose={() => setDraft(null)}
        />
      )}{" "}
      {deleting && (
        <AppModal
          open
          onClose={() => setDeleting(null)}
          title="Let this screenshot go?"
          description="This removes the memory and any reminders attached to it."
        >
          <p className="confirm-copy">
            “{deleting.title}” will be deleted from this browser. You can’t undo
            this action.
          </p>
          <div className="modal-actions">
            <button
              className="button secondary"
              onClick={() => setDeleting(null)}
            >
              Keep memory
            </button>
            <button
              className="button danger-button"
              onClick={() => {
                removeMemory(deleting.id);
                setDeleting(null);
              }}
            >
              Delete screenshot
            </button>
          </div>
        </AppModal>
      )}
      {help && (
        <AppModal
          open
          onClose={() => setHelp(false)}
          title="A little guide to Screenshot Archaeologist"
          description="Recover the memory. Understand the intention. Complete the action."
        >
          <div className="help-guide">
            <section>
              <span>01</span>
              <div>
                <h3>Capture the moment</h3>
                <p>
                  Upload up to twenty screenshots. OCR reads English text locally;
                  duplicates are skipped and repeat analyses can be reused. Demo
                  mode creates labeled examples instead.
                </p>
              </div>
            </section>
            <section>
              <span>02</span>
              <div>
                <h3>Keep the thought</h3>
                <p>
                  Open a memory to edit details, change its category, and
                  confirm “Why did I save this?” Only you know the real reason.
                </p>
              </div>
            </section>
            <section>
              <span>03</span>
              <div>
                <h3>Take a little next step</h3>
                <p>
                  Create a reminder, choose a date, and confirm it. Reminders
                  are in-app by default. Opt into supported browser
                  notifications in Settings; the app must stay open. Check
                  Forgotten Screenshots for candidates untouched for seven days,
                  and confirm plan states yourself.
                </p>
              </div>
            </section>
            <section>
              <span>04</span>
              <div>
                <h3>Find it when you need it</h3>
                <p>
                  Search by keywords, synonyms, and saved-date phrases—not
                  semantic AI. Share memory details when your browser supports it,
                  and export or restore your browser-local workspace in Settings.
                </p>
              </div>
            </section>
          </div>
          <button
            className="button primary full-width"
            onClick={() => setHelp(false)}
          >
            A little clearer now <Check size={16} />
          </button>
        </AppModal>
      )}
    </div>
  );
}
export default function App() {
  return (
    <ErrorBoundary>
      <TooltipProvider>
        <MemoryProvider>
          <AppShell />
          <Toaster position="bottom-right" richColors closeButton />
        </MemoryProvider>
      </TooltipProvider>
    </ErrorBoundary>
  );
}
