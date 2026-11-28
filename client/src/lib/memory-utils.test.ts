import { describe, expect, it } from "vitest";
import { makeDemoData, demoAnalysis, dateOffset } from "./demo";
import {
  searchMemories,
  isForgotten,
  daysAgo,
  toDateTimeInput,
} from "./memory-utils";

describe("functional screenshot search", () => {
  const memories = makeDemoData().memories;
  it.each([
    ["Find the internship poster I saved", "demo-career"],
    ["Show me the cafe I wanted to visit", "demo-cafe"],
    ["Find screenshots about Python courses", "demo-course"],
    ["Show products I wanted to buy", "demo-shopping"],
    ["Find the event happening next week", "demo-event"],
  ])('finds "%s"', (query, id) =>
    expect(searchMemories(memories, query).some(m => m.id === id)).toBe(true)
  );
  it("finds extracted-text details and confirmed memory descriptions", () => {
    expect(searchMemories(memories, "Church Street")[0].id).toBe("demo-cafe");
    expect(searchMemories(memories, "portfolio")[0].id).toBe("demo-career");
  });
  it("returns proper empty results and all memories for empty input", () => {
    expect(searchMemories(memories, "notfoundzzzz")).toEqual([]);
    expect(searchMemories(memories, "")).toHaveLength(memories.length);
  });
});

describe("forgotten-memory rescue transitions", () => {
  const memory = makeDemoData().memories.find(m => m.id === "demo-course")!;
  it("includes old untouched incomplete memories", () =>
    expect(isForgotten(memory)).toBe(true));
  it("excludes completed, kept, viewed, and snoozed memories", () => {
    expect(isForgotten({ ...memory, completed: true })).toBe(false);
    expect(isForgotten({ ...memory, kept: true })).toBe(false);
    expect(
      isForgotten({ ...memory, lastViewed: new Date().toISOString() })
    ).toBe(false);
    expect(isForgotten({ ...memory, snoozedUntil: dateOffset(3) })).toBe(false);
  });
  it("returns snoozed memories after their snooze date", () =>
    expect(isForgotten({ ...memory, snoozedUntil: dateOffset(-1) })).toBe(
      true
    ));
  it("uses nonnegative ages and local datetime input roundtrips", () => {
    expect(daysAgo(dateOffset(3))).toBe(0);
    const value = dateOffset(2, 10);
    expect(new Date(toDateTimeInput(value)).getTime()).toBe(
      new Date(value).getTime()
    );
  });
});

describe("demo clarity", () => {
  it("labels demo-generated results and never invents an image-derived deadline", () => {
    const result = demoAnalysis("internship.png");
    expect(result.mode).toBe("demo");
    expect(result.category).toBe("Career");
    expect(result.extractedText).toContain("not extracted from your image");
    expect(result.deadline).toBeNull();
  });
  it("has the five requested demo example categories and unconfirmed reasons", () => {
    const data = makeDemoData();
    expect(data.memories.map(m => m.category)).toEqual(
      expect.arrayContaining([
        "Career",
        "Personal",
        "Shopping",
        "Events",
        "Education",
      ])
    );
    expect(data.memories.every(m => !m.confirmed)).toBe(true);
  });
});
