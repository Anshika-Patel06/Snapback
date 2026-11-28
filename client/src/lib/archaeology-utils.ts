import type { Memory, PlanStatus, Reminder } from "./types";

export function connectScreenshots(
  memories: Memory[],
  firstId: string,
  secondId: string,
  newStoryId: string
): Memory[] {
  if (firstId === secondId) return memories;
  const first = memories.find(m => m.id === firstId);
  const second = memories.find(m => m.id === secondId);
  if (!first || !second) return memories;
  const storyId = first.storyId || second.storyId || newStoryId;
  const storyTitle =
    first.storyTitle ||
    second.storyTitle ||
    `${first.title} · related screenshots`;
  const oldIds = new Set([first.storyId, second.storyId].filter(Boolean));
  const group = memories.filter(
    m =>
      m.id === firstId ||
      m.id === secondId ||
      (m.storyId && oldIds.has(m.storyId))
  );
  const ordered = [...group].sort((a, b) => {
    if (a.storyId === b.storyId && a.storyId)
      return (
        (a.storyOrder || 0) - (b.storyOrder || 0) ||
        a.savedAt.localeCompare(b.savedAt)
      );
    return a.savedAt.localeCompare(b.savedAt);
  });
  const orders = new Map(
    ordered.map((memory, index) => [memory.id, index + 1])
  );
  return memories.map(memory => {
    if (!orders.has(memory.id)) return memory;
    const isFirst = memory.id === firstId;
    const isSecond = memory.id === secondId;
    return {
      ...memory,
      storyId,
      storyTitle,
      storyOrder: orders.get(memory.id),
      storyRelation:
        memory.storyRelation ||
        "Connected by you. Review and edit this relationship.",
      relatedIds: [
        ...new Set([
          ...(memory.relatedIds || []),
          ...(isFirst ? [secondId] : isSecond ? [firstId] : []),
        ]),
      ],
      dismissedRelatedIds: (memory.dismissedRelatedIds || []).filter(
        id => id !== (isFirst ? secondId : isSecond ? firstId : "")
      ),
    };
  });
}

/** Removing a story member removes it from the group, not the original screenshot. */
export function disconnectScreenshot(
  memories: Memory[],
  firstId: string,
  secondId: string
): Memory[] {
  const first = memories.find(m => m.id === firstId);
  if (!first) return memories;
  const second = memories.find(m => m.id === secondId);
  const sameStory = Boolean(first.storyId && first.storyId === second?.storyId);
  return memories.map(memory => {
    if (memory.id === firstId)
      return {
        ...memory,
        relatedIds: sameStory
          ? []
          : (memory.relatedIds || []).filter(id => id !== secondId),
        ...(sameStory
          ? {
              storyId: undefined,
              storyTitle: undefined,
              storyOrder: undefined,
              storyRelation: undefined,
            }
          : {}),
      };
    if (sameStory || memory.id === secondId)
      return {
        ...memory,
        relatedIds: (memory.relatedIds || []).filter(id => id !== firstId),
      };
    return memory;
  });
}

export function planStatusPatch(status: PlanStatus): Partial<Memory> {
  return {
    planStatus: status,
    planConfirmed: status !== "unreviewed",
    completed: status === "completed",
  };
}

export function reminderIsActive(reminder: Reminder): boolean {
  return !reminder.completed && !reminder.dismissed;
}

export function reminderMatchesFilter(
  reminder: Reminder,
  filter: string,
  now = Date.now()
): boolean {
  const past = new Date(reminder.due).getTime() < now;
  return (
    filter === "all" ||
    (filter === "completed" && reminder.completed) ||
    (filter === "dismissed" && Boolean(reminder.dismissed)) ||
    (filter === "upcoming" && reminderIsActive(reminder) && !past) ||
    (filter === "overdue" && reminderIsActive(reminder) && past)
  );
}
