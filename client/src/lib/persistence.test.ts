import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { IDBFactory } from "fake-indexeddb";
import { saveData, loadData } from "../contexts/MemoryContext";
import { makeDemoData } from "./demo";

beforeEach(() => vi.stubGlobal("indexedDB", new IDBFactory()));
afterEach(() => vi.unstubAllGlobals());
describe("browser-local memory persistence", () => {
  it("restores screenshot image data, memories, reminders, and preferences", async () => {
    const data = makeDemoData();
    data.memories[0].image = "data:image/jpeg;base64,c2NyZWVuc2hvdA==";
    data.memories[0].title = "My uploaded screenshot";
    data.preferences.name = "Jamie";
    await saveData(data);
    expect(await loadData()).toEqual(data);
  });
  it("persists edits, confirmed reasons, category changes, and reminder completion", async () => {
    const data = makeDemoData();
    await saveData(data);
    const loaded = (await loadData())!;
    loaded.memories[0] = {
      ...loaded.memories[0],
      reason: "I want to apply next summer.",
      confirmed: true,
      category: "Personal",
    };
    loaded.reminders[0] = {
      ...loaded.reminders[0],
      completed: true,
      title: "Updated reminder",
    };
    await saveData(loaded);
    const restored = (await loadData())!;
    expect(restored.memories[0]).toMatchObject({
      reason: "I want to apply next summer.",
      confirmed: true,
      category: "Personal",
    });
    expect(restored.reminders[0]).toMatchObject({
      completed: true,
      title: "Updated reminder",
    });
  });
  it("preserves an intentionally empty workspace rather than restoring demo data", async () => {
    const data = { ...makeDemoData(), memories: [], reminders: [] };
    await saveData(data);
    const restored = (await loadData())!;
    expect(restored.memories).toEqual([]);
    expect(restored.reminders).toEqual([]);
    expect(restored.version).toBe(1);
  });
});
