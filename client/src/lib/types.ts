export const categories = [
  "Career",
  "Shopping",
  "Travel",
  "Events",
  "Education",
  "Personal",
  "Finance",
  "Other",
] as const;
export type Category = (typeof categories)[number];
export type Memory = {
  id: string;
  title: string;
  summary: string;
  category: Category;
  image: string;
  visual?: "career" | "cafe" | "shopping" | "event" | "course" | "travel";
  savedAt: string;
  lastViewed: string;
  reason: string;
  confirmed: boolean;
  extractedText: string;
  details: string[];
  action: string;
  deadline: string | null;
  completed: boolean;
  kept: boolean;
  snoozedUntil?: string;
  mode: "demo" | "ai";
};
export type Reminder = {
  id: string;
  memoryId?: string;
  title: string;
  due: string;
  completed: boolean;
  createdAt: string;
};
export type Preferences = { name: string; processing: "ai" | "demo" };
export type AppData = {
  memories: Memory[];
  reminders: Reminder[];
  preferences: Preferences;
  version: 1;
};
export type Analysis = Pick<
  Memory,
  | "title"
  | "summary"
  | "category"
  | "reason"
  | "extractedText"
  | "details"
  | "action"
  | "deadline"
  | "mode"
>;
