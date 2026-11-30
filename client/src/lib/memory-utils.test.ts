import { describe, expect, it, vi } from "vitest";
import { makeDemoData, dateOffset, demoAnalysis } from "./demo";
import {
  searchMemories,
  isForgotten,
  daysAgo,
  toDateTimeInput,
  extractSafeLinks,
  suggestedRelated,
  fingerprint,
  findDuplicateMemory,
} from "./memory-utils";

describe("archaeological natural-language search", () => {
  const memories = makeDemoData().memories;
  it.each([
    ["Find the internship I saved last month", "demo-career"],
    ["Show me the cafe I wanted to visit", "demo-cafe"],
    ["Find the scholarship deadline", "demo-scholarship"],
    ["Where is the laptop I wanted to buy?", "demo-laptop"],
    ["Find the travel plan I never completed", "demo-travel"],
    ["Find the internship poster I saved", "demo-career"],
    ["Find the event happening next week", "demo-event"],
    ["Find screenshots about Python courses", "demo-course"],
    ["Show products I wanted to buy", "demo-shopping"],
  ])("finds %s", (query, id) =>
    expect(searchMemories(memories, query).some(m => m.id === id)).toBe(true)
  );
  it("honors calendar-month filtering rather than a guessed rolling window", () => {
    const [target] = searchMemories(memories, "internship last month");
    expect(target.id).toBe("demo-career");
    const recent = {
      ...target,
      id: "recent",
      savedAt: new Date().toISOString(),
    };
    expect(
      searchMemories([...memories, recent], "internship last month").some(
        m => m.id === "recent"
      )
    ).toBe(false);
  });
  it("does not substitute other shopping products or coffee recipes for the named subject", () => {
    expect(
      searchMemories(memories, "laptop wanted buy").map(m => m.id)
    ).toEqual(["demo-laptop"]);
    expect(
      searchMemories(memories, "cafe wanted visit").map(m => m.id)
    ).toEqual(["demo-cafe"]);
  });
  it("does not treat an unreviewed old screenshot as an unfinished plan", () => {
    const travel = memories.find(m => m.id === "demo-travel")!;
    expect(
      searchMemories(
        [{ ...travel, planStatus: "unreviewed", planConfirmed: false }],
        "travel never completed"
      )
    ).toEqual([]);
  });
  it("does not return scholarship opportunities for the internship query", () => {
    expect(
      searchMemories(memories, "Find the internship I saved last month").every(
        memory => memory.category === "Internships"
      )
    ).toBe(true);
  });
  it("limits next-week events to the next Monday–Sunday calendar window", () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date(2026, 10, 28, 12));
      const data = makeDemoData();
      const event = data.memories.find(memory => memory.id === "demo-event")!;
      const farAway = {
        ...event,
        id: "far-away",
        deadline: new Date(2026, 11, 8, 9).toISOString(),
      };
      const thisWeek = {
        ...event,
        id: "this-week",
        deadline: new Date(2026, 10, 29, 9).toISOString(),
      };
      expect(
        searchMemories(
          [event, farAway, thisWeek],
          "Find the event happening next week"
        ).map(memory => memory.id)
      ).toEqual(["demo-event"]);
    } finally {
      vi.useRealTimers();
    }
  });
  it("searches linked story names, connection notes, links, and editable notes", () => {
    const m = memories[0];
    m.notes = "Tailor my case-study portfolio";
    m.links = ["https://example.org/apply"];
    expect(searchMemories(memories, "tailor portfolio")[0].id).toBe(m.id);
    expect(searchMemories(memories, "example.org")[0].id).toBe(m.id);
    expect(searchMemories(memories, "Figma requirements")[0].id).toBe(m.id);
  });
  it("returns proper empty results and all memories for an empty query", () => {
    expect(searchMemories(memories, "notfoundzzzz")).toEqual([]);
    expect(searchMemories(memories, "")).toHaveLength(memories.length);
  });
});
describe("related screenshot suggestions", () => {
  it("suggests linked story evidence with an explanation but excludes dismissed or already linked items", () => {
    const memories = makeDemoData().memories;
    const seed = memories[0];
    const suggested = suggestedRelated(seed, memories);
    expect(
      suggested.some(x => x.memory.id === "demo-career-eligibility" && x.why)
    ).toBe(true);
    expect(
      suggestedRelated(
        { ...seed, dismissedRelatedIds: ["demo-career-eligibility"] },
        memories
      ).some(x => x.memory.id === "demo-career-eligibility")
    ).toBe(false);
  });
});
describe("forgotten-plan transitions", () => {
  const memory = makeDemoData().memories.find(m => m.id === "demo-course")!;
  it("includes an old, untouched plan candidate", () =>
    expect(isForgotten(memory)).toBe(true));
  it("excludes completed, dismissed, kept, recently viewed, and snoozed memories", () => {
    expect(isForgotten({ ...memory, completed: true })).toBe(false);
    expect(
      isForgotten({ ...memory, planStatus: "completed", planConfirmed: true })
    ).toBe(false);
    expect(
      isForgotten({ ...memory, planStatus: "dismissed", planConfirmed: true })
    ).toBe(false);
    expect(isForgotten({ ...memory, kept: true })).toBe(false);
    expect(
      isForgotten({ ...memory, lastViewed: new Date().toISOString() })
    ).toBe(false);
    expect(isForgotten({ ...memory, snoozedUntil: dateOffset(3) })).toBe(false);
  });
  it("returns snoozed memories after snooze expires", () =>
    expect(isForgotten({ ...memory, snoozedUntil: dateOffset(-1) })).toBe(
      true
    ));
  it("handles age and local date fields", () => {
    expect(daysAgo(dateOffset(3))).toBe(0);
    const value = dateOffset(2, 10);
    expect(new Date(toDateTimeInput(value)).getTime()).toBe(
      new Date(value).getTime()
    );
  });
});
describe("safe links and demo provenance", () => {
  it("creates stable content fingerprints and finds previously saved duplicates", async () => {
    const first = await fingerprint("normalized screenshot bytes");
    expect(await fingerprint("normalized screenshot bytes")).toBe(first);
    const memory = { ...makeDemoData().memories[0], contentHash: first };
    expect(findDuplicateMemory([memory], first)?.id).toBe(memory.id);
    expect(findDuplicateMemory([memory], "different")).toBeUndefined();
  });
  it("keeps generic-filename demo uploads working when a category has no seeded example", () => {
    expect(demoAnalysis("Screenshot_123.png")).toMatchObject({
      category: "Other",
      mode: "demo",
    });
    expect(demoAnalysis("Screenshot_123.png").extractedText).toContain(
      "not extracted from your image"
    );
  });
  it("only preserves http and https destinations from OCR", () =>
    expect(
      extractSafeLinks(
        "https://good.example/app, www.site.example/x javascript:alert(1) https://name:secret@private.example"
      )
    ).toEqual(["https://good.example/app", "https://www.site.example/x"]));
  it("keeps all example screenshots visibly synthetic", () => {
    const d = makeDemoData();
    expect(d.memories.length).toBeGreaterThanOrEqual(10);
    expect(
      d.memories.filter(m => m.storyId === "story-figma-opportunity")
    ).toHaveLength(4);
    expect(d.memories.every(m => m.mode === "demo")).toBe(true);
    expect(
      d.memories.find(m => m.id === "demo-career-update")!.extractedText
    ).toContain("No application confirmation");
    expect(demoAnalysis("internship.png").extractedText).toContain(
      "not extracted from your image"
    );
  });
});
