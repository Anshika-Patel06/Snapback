import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { IDBFactory } from "fake-indexeddb";
import {
  loadData,
  saveData,
  migrateAppData,
  parseImportedData,
} from "../contexts/MemoryContext";
import { makeDemoData } from "./demo";

beforeEach(() => vi.stubGlobal("indexedDB", new IDBFactory()));
afterEach(() => vi.unstubAllGlobals());
describe("browser-local memory persistence", () => {
  it("restores screenshot bytes, stories, links, notes, reminders, statuses, and preferences", async () => {
    const data = makeDemoData();
    data.memories[0].image = "data:image/jpeg;base64,c2NyZWVuc2hvdA==";
    data.memories[0].notes = "Check portfolio";
    data.memories[0].links = ["https://example.org/apply"];
    data.memories[0].relatedIds = ["demo-career-eligibility"];
    data.preferences.name = "Jamie";
    data.preferences.notifications = true;
    await saveData(data);
    expect(await loadData()).toEqual(data);
  });
  it("persists edits, confirmed reasons, category changes, connections, status, and reminder completion/dismissal", async () => {
    const data = makeDemoData();
    await saveData(data);
    const loaded = (await loadData())!;
    loaded.memories[0] = {
      ...loaded.memories[0],
      reason: "I plan to apply after checking the requirements.",
      confirmed: true,
      category: "Ideas",
      planStatus: "in-progress",
      planConfirmed: true,
      relatedIds: ["demo-career-eligibility"],
    };
    loaded.reminders[0] = {
      ...loaded.reminders[0],
      completed: true,
      dismissed: false,
      title: "Updated reminder",
    };
    loaded.reminders[1] = { ...loaded.reminders[1], dismissed: true };
    await saveData(loaded);
    const restored = (await loadData())!;
    expect(restored.memories[0]).toMatchObject({
      confirmed: true,
      category: "Ideas",
      planStatus: "in-progress",
      planConfirmed: true,
      relatedIds: ["demo-career-eligibility"],
    });
    expect(restored.reminders[0]).toMatchObject({
      completed: true,
      title: "Updated reminder",
    });
    expect(restored.reminders[1].dismissed).toBe(true);
  });
  it("migrates old screenshots with source links but does not promote unknown screenshots into plans", () => {
    const data = makeDemoData();
    const old = {
      ...data,
      preferences: { name: "Taylor", processing: "ai" },
      memories: data.memories
        .slice(0, 2)
        .map(
          ({
            notes: _notes,
            links: _links,
            relatedIds: _related,
            dismissedRelatedIds: _dismissed,
            planStatus: _status,
            planConfirmed: _confirmed,
            applied: _applied,
            ...memory
          }) => memory
        ),
      reminders: data.reminders.map(
        ({ dismissed: _dismissed, ...reminder }) => reminder
      ),
    } as unknown as typeof data;
    old.memories[1].completed = true;
    const migrated = migrateAppData(old);
    expect(migrated.memories[0]).toMatchObject({
      planStatus: "unreviewed",
      planConfirmed: false,
      notes: "",
      links: ["https://example.org/"],
      relatedIds: [],
    });
    expect(migrated.memories[1]).toMatchObject({
      planStatus: "completed",
      planConfirmed: true,
    });
    expect(migrated.reminders[0].dismissed).toBe(false);
    expect(migrated.preferences.notifications).toBe(false);
  });
  it("preserves an intentionally empty workspace rather than restoring demo data", async () => {
    const data = { ...makeDemoData(), memories: [], reminders: [] };
    await saveData(data);
    expect(await loadData()).toEqual(data);
  });
  it("validates and migrates a supported JSON backup before replacing workspace data", () => {
    const data = makeDemoData();
    const parsed = parseImportedData(JSON.parse(JSON.stringify(data)));
    expect(parsed.memories).toHaveLength(data.memories.length);
    expect(parsed.reminders).toHaveLength(data.reminders.length);
    expect(() => parseImportedData({ version: 1, memories: [], reminders: [] })).toThrow(
      /supported Screenshot Archaeologist backup/
    );
    expect(() => parseImportedData({ version: 2 })).toThrow();
  });
});
