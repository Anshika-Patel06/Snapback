import { describe, expect, it } from "vitest";
import { makeDemoData, dateOffset } from "./demo";
import {
  connectScreenshots,
  disconnectScreenshot,
  planStatusPatch,
  reminderMatchesFilter,
} from "./archaeology-utils";
import { loadData, saveData } from "../contexts/MemoryContext";
import { IDBFactory } from "fake-indexeddb";

describe("editable screenshot stories", () => {
  it("connects two screenshots reciprocally, with a saved explanation and timeline", () => {
    const memories = makeDemoData().memories;
    const connected = connectScreenshots(
      memories,
      "demo-cafe",
      "demo-other",
      "new-story"
    );
    const cafe = connected.find(m => m.id === "demo-cafe")!;
    const idea = connected.find(m => m.id === "demo-other")!;
    expect(cafe.storyId).toBe("new-story");
    expect(idea.storyId).toBe(cafe.storyId);
    expect(cafe.relatedIds).toContain(idea.id);
    expect(idea.relatedIds).toContain(cafe.id);
    expect(cafe.storyRelation).toContain("Connected by you");
    expect(idea.storyOrder).toBe(1);
    expect(cafe.storyOrder).toBe(2);
    expect(connected.find(m => m.id === "demo-career")).toEqual(memories[0]);
  });
  it("extends existing stories and merges both groups without losing members", () => {
    const data = makeDemoData();
    const connected = connectScreenshots(
      data.memories,
      "demo-cafe",
      "demo-other",
      "new-story"
    );
    const joined = connectScreenshots(
      connected,
      "demo-career",
      "demo-cafe",
      "unused"
    );
    const group = joined.filter(m => m.storyId === "story-figma-opportunity");
    expect(group).toHaveLength(6);
    expect(new Set(group.map(m => m.storyOrder)).size).toBe(6);
  });
  it("removes the selected screenshot from a story without deleting it or unrelated links", () => {
    const data = makeDemoData();
    const connected = connectScreenshots(
      data.memories,
      "demo-career",
      "demo-career-eligibility",
      "unused"
    );
    const removed = disconnectScreenshot(
      connected,
      "demo-career-eligibility",
      "demo-career"
    );
    expect(removed).toHaveLength(data.memories.length);
    expect(
      removed.find(m => m.id === "demo-career-eligibility")!.storyId
    ).toBeUndefined();
    expect(removed.find(m => m.id === "demo-career")!.relatedIds).not.toContain(
      "demo-career-eligibility"
    );
    expect(removed.find(m => m.id === "demo-document")!.relatedIds).toEqual([
      "demo-travel",
    ]);
    expect(
      removed.filter(m => m.storyId === "story-figma-opportunity")
    ).toHaveLength(3);
  });
  it("does not create relations for missing or identical ids", () => {
    const memories = makeDemoData().memories;
    expect(connectScreenshots(memories, "missing", "demo-cafe", "new")).toBe(
      memories
    );
    expect(connectScreenshots(memories, "demo-cafe", "demo-cafe", "new")).toBe(
      memories
    );
  });
  it("restores corrected relationship explanations and timeline order after refresh", async () => {
    globalThis.indexedDB = new IDBFactory();
    const data = makeDemoData();
    data.memories = connectScreenshots(
      data.memories,
      "demo-cafe",
      "demo-other",
      "new-story"
    );
    data.memories[4].storyRelation = "A recipe saved from the cafe page";
    data.memories[4].storyOrder = 1;
    await saveData(data);
    expect(await loadData()).toEqual(data);
  });
});

describe("user-confirmed activity state", () => {
  it("keeps legacy completion and confirmed plan states consistent", () => {
    expect(planStatusPatch("not-started")).toEqual({
      planStatus: "not-started",
      planConfirmed: true,
      completed: false,
    });
    expect(planStatusPatch("in-progress")).toMatchObject({
      planConfirmed: true,
      completed: false,
    });
    expect(planStatusPatch("completed")).toMatchObject({
      planConfirmed: true,
      completed: true,
    });
    expect(planStatusPatch("dismissed")).toMatchObject({
      planConfirmed: true,
      completed: false,
    });
    expect(planStatusPatch("unreviewed")).toMatchObject({
      planConfirmed: false,
      completed: false,
    });
  });
});

describe("honest reminder views", () => {
  const reminder = makeDemoData().reminders[0];
  it("separates upcoming from overdue and hides dismissed reminders from both", () => {
    expect(reminderMatchesFilter(reminder, "upcoming")).toBe(true);
    expect(
      reminderMatchesFilter({ ...reminder, due: dateOffset(-1) }, "overdue")
    ).toBe(true);
    expect(
      reminderMatchesFilter({ ...reminder, due: dateOffset(-1) }, "upcoming")
    ).toBe(false);
    expect(
      reminderMatchesFilter({ ...reminder, dismissed: true }, "upcoming")
    ).toBe(false);
    expect(
      reminderMatchesFilter(
        { ...reminder, dismissed: true, due: dateOffset(-1) },
        "overdue"
      )
    ).toBe(false);
    expect(
      reminderMatchesFilter({ ...reminder, dismissed: true }, "dismissed")
    ).toBe(true);
    expect(
      reminderMatchesFilter({ ...reminder, completed: true }, "completed")
    ).toBe(true);
  });
});
