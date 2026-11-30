export const categories = [
  "Education",
  "Internships",
  "Travel",
  "Shopping",
  "Events",
  "Documents",
  "Ideas",
  "Career",
  "Personal",
  "Finance",
  "Other",
] as const;
export type Category = (typeof categories)[number];
export type PlanStatus =
  | "unreviewed"
  | "not-started"
  | "in-progress"
  | "completed"
  | "dismissed";
export type Memory = {
  id: string;
  contentHash?: string;
  analysisHash?: string;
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
  notes?: string;
  links?: string[];
  relatedIds?: string[];
  dismissedRelatedIds?: string[];
  storyId?: string;
  storyTitle?: string;
  storyOrder?: number;
  storyRelation?: string;
  planStatus?: PlanStatus;
  planConfirmed?: boolean;
  applied?: boolean;
};
export type Reminder = {
  id: string;
  memoryId?: string;
  title: string;
  due: string;
  completed: boolean;
  dismissed?: boolean;
  createdAt: string;
};
export type Preferences = {
  name: string;
  processing: "ai" | "demo";
  notifications?: boolean;
};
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
> & { links?: string[] };
