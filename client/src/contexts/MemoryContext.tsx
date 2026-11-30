import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { makeDemoData } from "@/lib/demo";
import { extractSafeLinks } from "@/lib/memory-utils";
import {
  connectScreenshots,
  disconnectScreenshot,
} from "@/lib/archaeology-utils";
import type { AppData, Memory, Reminder } from "@/lib/types";

function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("snapback-ai", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("app");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
export async function loadData(): Promise<AppData | undefined> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("app", "readonly");
    const req = tx.objectStore("app").get("state");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => db.close();
  });
}
export function migrateAppData(data: AppData): AppData {
  return {
    ...data,
    preferences: {
      ...data.preferences,
      notifications: data.preferences.notifications ?? false,
    },
    memories: data.memories.map(memory => ({
      ...memory,
      notes: memory.notes ?? "",
      links: Array.isArray(memory.links)
        ? memory.links
        : extractSafeLinks(memory.extractedText || ""),
      relatedIds: Array.isArray(memory.relatedIds) ? memory.relatedIds : [],
      dismissedRelatedIds: Array.isArray(memory.dismissedRelatedIds)
        ? memory.dismissedRelatedIds
        : [],
      planStatus:
        memory.planStatus ?? (memory.completed ? "completed" : "unreviewed"),
      planConfirmed: memory.planConfirmed ?? Boolean(memory.completed),
      applied: memory.applied ?? false,
    })),
    reminders: data.reminders.map(reminder => ({
      ...reminder,
      dismissed: reminder.dismissed ?? false,
    })),
  };
}
export function parseImportedData(value: unknown): AppData {
  if (!value || typeof value !== "object")
    throw new Error("This file is not a workspace export.");
  const candidate = value as Partial<AppData>;
  if (
    candidate.version !== 1 ||
    !Array.isArray(candidate.memories) ||
    !Array.isArray(candidate.reminders) ||
    !candidate.preferences ||
    typeof candidate.preferences !== "object"
  )
    throw new Error("This export is not a supported Screenshot Archaeologist backup.");
  if (
    candidate.memories.some(
      memory =>
        !memory ||
        typeof memory !== "object" ||
        typeof memory.id !== "string" ||
        typeof memory.image !== "string"
    )
  )
    throw new Error("The backup contains an invalid screenshot record.");
  if (
    candidate.reminders.some(
      reminder =>
        !reminder || typeof reminder !== "object" || typeof reminder.id !== "string"
    )
  )
    throw new Error("The backup contains an invalid reminder record.");
  return migrateAppData(candidate as AppData);
}
export async function saveData(data: AppData): Promise<void> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("app", "readwrite");
    tx.objectStore("app").put(data, "state");
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
    tx.onabort = () => {
      db.close();
      reject(tx.error);
    };
  });
}
type Store = {
  data: AppData;
  ready: boolean;
  saving: boolean;
  storageError: boolean;
  update: (fn: (data: AppData) => AppData) => void;
  patchMemory: (id: string, patch: Partial<Memory>) => void;
  connectMemories: (firstId: string, secondId: string) => void;
  disconnectMemories: (firstId: string, secondId: string) => void;
  removeMemory: (id: string) => void;
  addMemories: (items: Memory[]) => void;
  importData: (data: AppData) => void;
  saveReminder: (reminder: Reminder) => void;
  removeReminder: (id: string) => void;
  reset: () => void;
};
const Context = createContext<Store | null>(null);
export function MemoryProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => makeDemoData());
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const current = useRef(data);
  const queue = useRef(Promise.resolve());
  useEffect(() => {
    let cancelled = false;
    loadData()
      .then(stored => {
        if (cancelled) return;
        if (
          stored?.version === 1 &&
          Array.isArray(stored.memories) &&
          Array.isArray(stored.reminders)
        ) {
          const migrated = migrateAppData(stored);
          current.current = migrated;
          setData(migrated);
          queue.current = queue.current
            .then(() => saveData(migrated))
            .catch(() => setStorageError(true));
        } else {
          const initial = current.current;
          queue.current = queue.current
            .then(() => saveData(initial))
            .catch(() => setStorageError(true));
        }
      })
      .catch(() => {
        setStorageError(true);
        toast.error(
          "Browser storage is unavailable. Changes will only last for this session."
        );
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);
  function update(fn: (data: AppData) => AppData) {
    const next = fn(current.current);
    current.current = next;
    setData(next);
    setSaving(true);
    queue.current = queue.current
      .then(() => saveData(next))
      .then(() => setStorageError(false))
      .catch(() => {
        setStorageError(true);
        toast.error(
          "Could not save to this browser. Storage may be full. Export your memories in Settings."
        );
      })
      .finally(() => setSaving(false));
  }
  function patchMemory(id: string, patch: Partial<Memory>) {
    update(d => ({
      ...d,
      memories: d.memories.map(m => (m.id === id ? { ...m, ...patch } : m)),
    }));
  }
  function connectMemories(firstId: string, secondId: string) {
    update(d => ({
      ...d,
      memories: connectScreenshots(
        d.memories,
        firstId,
        secondId,
        `story-${crypto.randomUUID()}`
      ),
    }));
  }
  function disconnectMemories(firstId: string, secondId: string) {
    update(d => ({
      ...d,
      memories: disconnectScreenshot(d.memories, firstId, secondId),
    }));
  }
  function removeMemory(id: string) {
    update(d => ({
      ...d,
      memories: d.memories
        .filter(m => m.id !== id)
        .map(m => ({
          ...m,
          relatedIds: (m.relatedIds ?? []).filter(
            relatedId => relatedId !== id
          ),
        })),
      reminders: d.reminders.filter(r => r.memoryId !== id),
    }));
    toast.success("Screenshot and its reminders deleted");
  }
  function addMemories(items: Memory[]) {
    update(d => ({ ...d, memories: [...items, ...d.memories] }));
  }
  function importData(imported: AppData) {
    update(() => imported);
    toast.success(
      `Restored ${imported.memories.length} screenshot${imported.memories.length === 1 ? "" : "s"} and ${imported.reminders.length} reminder${imported.reminders.length === 1 ? "" : "s"}`
    );
  }
  function saveReminder(reminder: Reminder) {
    update(d => ({
      ...d,
      reminders: d.reminders.some(r => r.id === reminder.id)
        ? d.reminders.map(r => (r.id === reminder.id ? reminder : r))
        : [...d.reminders, reminder],
    }));
  }
  function removeReminder(id: string) {
    update(d => ({ ...d, reminders: d.reminders.filter(r => r.id !== id) }));
    toast.success("Reminder deleted");
  }
  return (
    <Context.Provider
      value={{
        data,
        ready,
        saving,
        storageError,
        update,
        patchMemory,
        connectMemories,
        disconnectMemories,
        removeMemory,
        addMemories,
        importData,
        saveReminder,
        removeReminder,
        reset: () => update(() => makeDemoData()),
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useMemories() {
  const ctx = useContext(Context);
  if (!ctx) throw new Error("MemoryProvider is missing");
  return ctx;
}
