import { beforeEach, describe, expect, it, vi, afterEach } from "vitest";
import { IDBFactory } from "fake-indexeddb";
import { makeDemoData, dateOffset } from "./demo";
import { isForgotten, searchMemories, extractSafeLinks } from "./memory-utils";
import {
  connectScreenshots,
  disconnectScreenshot,
  planStatusPatch,
  reminderMatchesFilter,
} from "./archaeology-utils";
import { loadData, migrateAppData, saveData } from "../contexts/MemoryContext";
import type { Reminder } from "./types";

beforeEach(() => vi.stubGlobal("indexedDB", new IDBFactory()));
afterEach(() => vi.unstubAllGlobals());

describe("Screenshot Archaeologist demo journey state", () => {
  it("recovers connected internship evidence, records a reviewed reminder and chosen applied state, and restores them on reload", async () => {
    const data = makeDemoData();
    const candidates = data.memories.filter(memory => isForgotten(memory));
    const opportunity = searchMemories(
      candidates,
      "Find the internship I saved last month"
    ).find(memory => memory.id === "demo-career")!;
    expect(opportunity).toBeDefined();
    expect(opportunity.confirmed).toBe(false);
    expect(opportunity.deadline).not.toBeNull();
    expect(extractSafeLinks(opportunity.extractedText)).toContain(
      "https://example.org/"
    );
    const story = data.memories
      .filter(memory => memory.storyId === opportunity.storyId)
      .sort((a, b) => (a.storyOrder || 0) - (b.storyOrder || 0));
    expect(story.map(memory => memory.id)).toEqual([
      "demo-career",
      "demo-career-eligibility",
      "demo-career-instructions",
      "demo-career-update",
    ]);
    expect(
      story.every(memory => Boolean(memory.storyRelation && memory.savedAt))
    ).toBe(true);
    expect(story[3].extractedText).toContain("No application confirmation");
    opportunity.reason =
      "I want to compare the requirements with my portfolio before applying.";
    opportunity.confirmed = true;
    const reminder: Reminder = {
      id: "user-confirmed-demo-reminder",
      memoryId: opportunity.id,
      title: "Review portfolio and eligibility",
      due: dateOffset(1, 18),
      completed: false,
      dismissed: false,
      createdAt: new Date().toISOString(),
    };
    data.reminders.push(reminder);
    Object.assign(opportunity, planStatusPatch("in-progress"), {
      applied: true,
      notes:
        "Applied flag entered by the user. This app did not submit an application.",
    });
    data.memories = connectScreenshots(
      data.memories,
      opportunity.id,
      "demo-document",
      "new-story"
    );
    await saveData(data);
    const restored = migrateAppData((await loadData())!);
    expect(
      restored.memories.find(memory => memory.id === opportunity.id)
    ).toMatchObject({
      applied: true,
      confirmed: true,
      planConfirmed: true,
      planStatus: "in-progress",
      completed: false,
    });
    const linked = restored.reminders.find(item => item.id === reminder.id)!;
    expect(
      restored.memories.some(memory => memory.id === linked.memoryId)
    ).toBe(true);
    expect(reminderMatchesFilter(linked, "upcoming")).toBe(true);
    linked.due = dateOffset(-1);
    expect(reminderMatchesFilter(linked, "overdue")).toBe(true);
    linked.dismissed = true;
    expect(reminderMatchesFilter(linked, "overdue")).toBe(false);
    expect(reminderMatchesFilter(linked, "dismissed")).toBe(true);
    linked.dismissed = false;
    linked.completed = true;
    expect(reminderMatchesFilter(linked, "completed")).toBe(true);
    restored.memories = disconnectScreenshot(
      restored.memories,
      "demo-document",
      opportunity.id
    );
    const plan = restored.memories.find(
      memory => memory.id === opportunity.id
    )!;
    Object.assign(plan, planStatusPatch("completed"));
    expect(isForgotten(plan)).toBe(false);
    Object.assign(plan, planStatusPatch("dismissed"));
    expect(isForgotten(plan)).toBe(false);
    await saveData(restored);
    expect(await loadData()).toEqual(restored);
  });
});
