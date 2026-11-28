import type { AppData, Analysis, Memory } from "./types";
export function dateOffset(days: number, hour = 10) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}
function nextWeekDate() {
  const today = new Date();
  const untilMonday = (8 - today.getDay()) % 7 || 7;
  return dateOffset(untilMonday + 5, 9);
}
function previousMonthDate(day: number, offset = 0) {
  const d = new Date();
  d.setMonth(d.getMonth() - 1, day + offset);
  d.setHours(10, 0, 0, 0);
  return d.toISOString();
}
function seed(
  input: Partial<Memory> &
    Pick<
      Memory,
      "id" | "title" | "category" | "summary" | "extractedText" | "action"
    >
): Memory {
  return {
    id: input.id,
    title: input.title,
    category: input.category,
    summary: input.summary,
    extractedText: input.extractedText,
    action: input.action,
    image: input.image || "",
    visual: input.visual,
    savedAt: input.savedAt || dateOffset(-12),
    lastViewed: input.lastViewed || dateOffset(-12),
    reason:
      input.reason ||
      "You might have saved this because it seemed useful at the time. Please edit this suggestion if you remember more.",
    confirmed: false,
    details: input.details || [],
    deadline: input.deadline || null,
    mode: "demo",
    completed: false,
    kept: false,
    notes: input.notes || "",
    links: input.links || [],
    relatedIds: input.relatedIds || [],
    dismissedRelatedIds: [],
    storyId: input.storyId,
    storyTitle: input.storyTitle,
    storyOrder: input.storyOrder,
    storyRelation: input.storyRelation,
    planStatus: input.planStatus || "unreviewed",
    planConfirmed: input.planConfirmed || false,
    applied: input.applied || false,
    ...(input.snoozedUntil ? { snoozedUntil: input.snoozedUntil } : {}),
  };
}
export function makeDemoData(): AppData {
  const storyId = "story-figma-opportunity";
  const storyTitle = "Product design internship · Figma";
  const opportunity = seed({
    id: "demo-career",
    title: "The design internship you saved",
    category: "Internships",
    visual: "career",
    summary:
      "A remote product design opportunity, connected to its requirements, application steps, and a sample application update.",
    reason:
      "You might have saved this to explore a remote design internship and build your portfolio.",
    extractedText:
      "Figma Product Design Internship. Remote. Summer program. Apply with your portfolio. Applications close soon. Fictional demo opportunity. Demo reference link: https://example.org/ (placeholder, not an application page).",
    details: [
      "Company: Figma (fictional demo opportunity)",
      "Role: Product Design Intern",
      "Location: Remote",
      "Application deadline: " + new Date(dateOffset(2)).toLocaleDateString(),
      "Demo content · not a live opening",
    ],
    action: "Review the opportunity and decide whether to apply",
    deadline: dateOffset(2, 18),
    savedAt: previousMonthDate(21),
    lastViewed: previousMonthDate(21),
    storyId,
    storyTitle,
    storyOrder: 1,
    storyRelation: "Opportunity announcement",
    planStatus: "not-started",
    planConfirmed: true,
    links: ["https://example.org/"],
    notes:
      "Sample story for the hackathon demo. Fictional opportunity; verify all details independently. The saved example.org link is only a placeholder, not an internship application page.",
  });
  const eligibility = seed({
    id: "demo-career-eligibility",
    title: "Who can apply? The eligibility notes",
    category: "Internships",
    visual: "career",
    summary:
      "The requirements note saved alongside the product design opportunity.",
    extractedText:
      "Figma Design Internship eligibility: portfolio of product or visual design projects. Student or recent graduate. Remote. Demo-only fictional requirements.",
    reason:
      "You may have saved this to check whether your experience fits the internship.",
    details: [
      "Portfolio required",
      "Student or recent graduate (illustrative demo requirement)",
      "Keep a copy of your work samples",
    ],
    action: "Compare your experience with the listed requirements",
    savedAt: previousMonthDate(22),
    storyId,
    storyTitle,
    storyOrder: 2,
    storyRelation: "Eligibility requirements",
    planStatus: "in-progress",
    planConfirmed: true,
    notes: "Relationship is part of the demo story.",
  });
  const instructions = seed({
    id: "demo-career-instructions",
    title: "How to apply: portfolio + short note",
    category: "Internships",
    visual: "career",
    summary: "An application checklist linked to the same saved opportunity.",
    extractedText:
      "Submit product design portfolio and short introduction via careers@example.com. Application deadline appears on the opportunity announcement. Fictional demo content; no message was sent.",
    reason:
      "You may have saved this checklist so you could prepare the materials before applying.",
    details: [
      "1. Prepare a product design portfolio",
      "2. Write a short introduction",
      "3. Review the deadline from the opportunity screenshot",
      "No application sent — demo instructions only",
    ],
    action: "Gather your portfolio and draft an introduction",
    savedAt: previousMonthDate(23),
    storyId,
    storyTitle,
    storyOrder: 3,
    storyRelation: "Application instructions",
    planStatus: "in-progress",
    planConfirmed: true,
    notes: "Example instructions only. No email was sent.",
  });
  const application = seed({
    id: "demo-career-update",
    title: "A sample application update",
    category: "Internships",
    visual: "event",
    summary:
      "A mock follow-up note closes the story loop. It is demo evidence, not a real sent application.",
    extractedText:
      "DEMO ONLY. Sample application update for the fictional Figma Product Design internship. The user marked the application as in progress. No application confirmation or email was generated.",
    reason:
      "You might add a real confirmation here after you apply; this sample exists only to demonstrate story reconstruction.",
    details: [
      "Synthetic story step for demonstration",
      "No application was sent",
      "Replace or remove this example before real use",
    ],
    action: "Update this story when you take a real application step",
    savedAt: previousMonthDate(24),
    storyId,
    storyTitle,
    storyOrder: 4,
    storyRelation: "Sample application progress update",
    planStatus: "in-progress",
    planConfirmed: true,
    notes:
      "Clearly synthetic follow-up. Never present this as a real confirmation.",
  });
  const cafe = seed({
    id: "demo-cafe",
    title: "A little coffee, a little quiet",
    category: "Personal",
    visual: "cafe",
    image: "/manus-storage/cafe_9c74b1b1.jpeg",
    summary:
      "A cozy coffee spot to come back to, with good coffee, big windows, and no rush.",
    reason:
      "You might have saved this cafe as a new spot to visit or work from over the weekend.",
    extractedText:
      "Sunday Coffee cafe. Quiet work-friendly coffee shop. Good coffee and cozy seating. 24 Church Street. Open 8 am – 8 pm. Fictional demo business and address.",
    details: [
      "Place: Sunday Coffee (fictional demo cafe)",
      "Address: 24 Church Street (illustrative)",
      "Hours: 8:00 AM – 8:00 PM (illustrative)",
      "Wi-Fi and indoor seating (illustrative)",
    ],
    action: "Plan a visit to the cafe",
    savedAt: dateOffset(-3),
    lastViewed: dateOffset(-3),
    planStatus: "not-started",
    planConfirmed: true,
  });
  const headphones = seed({
    id: "demo-shopping",
    title: "Your next focus upgrade",
    category: "Shopping",
    visual: "shopping",
    image: "/manus-storage/headphones_421cca0e.webp",
    summary: "A pair of headphones worth comparing before buying.",
    reason:
      "You might want to compare these noise-canceling headphones before buying a focus upgrade.",
    extractedText:
      "Sony WH-1000XM5 wireless noise canceling headphones. Black. 30-hour battery life. Demo price $299. Illustrative sample, not a live offer.",
    details: [
      "Product: Sony WH-1000XM5",
      "Color: Black (demo listing)",
      "Battery: up to 30 hours (sample detail)",
      "Price: $299 (illustrative, not a live offer)",
    ],
    action: "Compare prices before buying",
    savedAt: dateOffset(-4),
    lastViewed: dateOffset(-4),
    planStatus: "not-started",
    planConfirmed: true,
  });
  const event = seed({
    id: "demo-event",
    title: "Make something that matters",
    category: "Events",
    visual: "event",
    summary:
      "A fictional weekend hackathon: big ideas, good company, and an event to decide whether you want to attend.",
    reason:
      "You might have saved this to evaluate whether to register for a community hackathon.",
    extractedText:
      "DEMO EVENT. BUILD TOGETHER. Design + Code Hackathon. 24 hours. Fictional Community Hall. Bring your idea and your team. Registration required. Illustrative only.",
    details: [
      "Event: Build Together Hackathon (fictional demo)",
      "Venue: Community Hall (illustrative)",
      "Duration: 24 hours",
      "Date: " +
        new Date(nextWeekDate()).toLocaleDateString() +
        " (sample only)",
    ],
    action: "Decide whether to register for the hackathon",
    deadline: nextWeekDate(),
    savedAt: dateOffset(-6),
    lastViewed: dateOffset(-6),
    planStatus: "not-started",
    planConfirmed: true,
  });
  const course = seed({
    id: "demo-course",
    title: "That Python course you bookmarked",
    category: "Education",
    visual: "course",
    summary:
      "Small lessons, big possibilities. Pick up where your curiosity left off.",
    reason:
      "You might have saved this Python course to learn a new skill in your spare time.",
    extractedText:
      "Python for Everybody. Beginner Python programming course. 12 modules. Learn coding, data structures, and practical projects. Self paced. Demo course listing.",
    details: [
      "Course: Python for Everybody (demo example)",
      "Level: Beginner",
      "Format: Self-paced, 12 modules",
      "Topics: Python, data structures, projects",
    ],
    action: "Start the first Python lesson",
    savedAt: dateOffset(-12),
    lastViewed: dateOffset(-12),
    planStatus: "not-started",
    planConfirmed: true,
  });
  const travel = seed({
    id: "demo-travel",
    title: "The travel plan you meant to pick back up",
    category: "Travel",
    visual: "travel",
    summary:
      "A cabin and mountain trail worth returning to when your dates are clearer.",
    reason:
      "You might have saved this cabin to plan a peaceful weekend trip with friends.",
    extractedText:
      "Fictional mountain cabin weekend getaway. Two bedrooms, hiking trails, scenic views. Flexible dates. Travel wishlist. Not booked.",
    details: [
      "Place: Pinewood Cabin (fictional demo listing)",
      "Stay: Two-bedroom sample cabin",
      "Dates: Not selected",
      "Not booked · demonstration",
    ],
    action: "Choose dates or dismiss this travel idea",
    savedAt: dateOffset(-18),
    lastViewed: dateOffset(-18),
    planStatus: "not-started",
    planConfirmed: true,
  });
  const scholarship = seed({
    id: "demo-scholarship",
    title: "A scholarship deadline to check",
    category: "Education",
    visual: "course",
    summary:
      "A scholarship reminder for study—check the original source before acting.",
    reason:
      "You might have saved this to investigate scholarship eligibility and applications.",
    extractedText:
      "DEMO ONLY. Scholarship program placeholder. Application deadline December 15, 2026. Verify the official program and deadline before using.",
    details: [
      "Opportunity: scholarship (fictional placeholder)",
      "Date: December 15, 2026 (demo date)",
      "Source: not a real scholarship listing",
      "Verify current eligibility and deadline",
    ],
    action: "Find and verify the official scholarship source",
    deadline: "2026-12-15T12:00:00.000Z",
    savedAt: dateOffset(-32),
    lastViewed: dateOffset(-32),
    planStatus: "not-started",
    planConfirmed: true,
  });
  const laptop = seed({
    id: "demo-laptop",
    title: "The laptop you wanted to compare",
    category: "Shopping",
    visual: "shopping",
    image: "/manus-storage/headphones_421cca0e.webp",
    summary:
      "A saved product comparison note—check the actual listing, price, and model before buying.",
    reason:
      "You might have saved a laptop comparison idea before making a purchase.",
    extractedText:
      "DEMO ONLY. Laptop product research note. Compare battery life, keyboard, memory, and current price. No actual laptop offer.",
    details: [
      "Product: laptop comparison (not a specific model)",
      "Compare: memory, keyboard, battery",
      "Price: not extracted from a listing",
    ],
    action: "Compare laptop models before deciding",
    savedAt: dateOffset(-20),
    lastViewed: dateOffset(-20),
    planStatus: "not-started",
    planConfirmed: true,
  });
  const finance = seed({
    id: "demo-finance",
    title: "A subscription worth reviewing",
    category: "Finance",
    visual: "course",
    summary: "A little reminder to check what you are paying for.",
    reason: "You might want to review this subscription before it renews.",
    extractedText:
      "DEMO EXAMPLE. Monthly subscription renewal. Review plan. Sample charge $12.99. Price illustrative.",
    details: [
      "Service: Cloud workspace (fictional demo)",
      "Monthly price: $12.99 (illustrative)",
      "Action: Review the renewal",
    ],
    action: "Review the subscription renewal",
    deadline: dateOffset(7),
    savedAt: dateOffset(-16),
    lastViewed: dateOffset(-16),
    planStatus: "not-started",
    planConfirmed: true,
  });
  const idea = seed({
    id: "demo-other",
    title: "An idea for a rainy afternoon",
    category: "Ideas",
    visual: "cafe",
    image: "/manus-storage/cafe_9c74b1b1.jpeg",
    summary: "A saved recipe and something new to try when there is time.",
    reason:
      "You might have wanted to try this homemade coffee recipe on a quiet afternoon.",
    extractedText:
      "Homemade iced coffee recipe. Coffee, milk, ice. Save for later. Weekend inspiration.",
    details: [
      "Recipe: Iced coffee",
      "Ingredients: Coffee, milk, ice",
      "Prep time: 5 minutes",
    ],
    action: "Try the iced coffee recipe",
    savedAt: dateOffset(-14),
    lastViewed: dateOffset(-14),
    planStatus: "not-started",
    planConfirmed: true,
  });
  const docs = seed({
    id: "demo-document",
    title: "The travel receipt worth keeping",
    category: "Documents",
    visual: "travel",
    summary:
      "A sample reservation document saved as trip context, not a booked trip.",
    reason:
      "You might have saved this receipt to keep travel dates and confirmation details together.",
    extractedText:
      "DEMO ONLY. Sample reservation note. Reference: TRIP-EXAMPLE. Dates and traveler details not supplied. Not a real booking.",
    details: [
      "Document type: fictional travel note",
      "Reservation: no booking exists",
      "Keep related screenshots together",
    ],
    action: "Add a genuine travel confirmation if you book",
    savedAt: dateOffset(-27),
    lastViewed: dateOffset(-27),
    planStatus: "not-started",
    planConfirmed: true,
    relatedIds: ["demo-travel"],
  });
  const memories = [
    opportunity,
    eligibility,
    instructions,
    application,
    cafe,
    headphones,
    event,
    course,
    travel,
    scholarship,
    laptop,
    finance,
    idea,
    docs,
  ];
  return {
    version: 1,
    preferences: { name: "Alex", processing: "ai", notifications: false },
    memories,
    reminders: [
      {
        id: "reminder-1",
        memoryId: "demo-career",
        title: "Review the internship opportunity",
        due: dateOffset(2, 18),
        completed: false,
        createdAt: dateOffset(-1),
      },
      {
        id: "reminder-2",
        memoryId: "demo-cafe",
        title: "Decide whether to visit the cafe",
        due: dateOffset(1, 11),
        completed: false,
        createdAt: dateOffset(-3),
      },
      {
        id: "reminder-3",
        memoryId: "demo-event",
        title: "Check the sample hackathon date",
        due: nextWeekDate(),
        completed: false,
        createdAt: dateOffset(-6),
      },
      {
        id: "reminder-overdue-demo",
        memoryId: "demo-travel",
        title: "Check whether the travel idea is still relevant",
        due: dateOffset(-2, 10),
        completed: false,
        createdAt: dateOffset(-12),
      },
    ],
  };
}
export function demoAnalysis(filename: string): Analysis {
  const text = filename.toLowerCase();
  const match =
    text.includes("job") || text.includes("intern")
      ? "Internships"
      : text.includes("cafe") || text.includes("coffee")
        ? "Personal"
        : text.includes("course") ||
            text.includes("python") ||
            text.includes("scholarship")
          ? "Education"
          : text.includes("event") || text.includes("poster")
            ? "Events"
            : text.includes("product") ||
                text.includes("shop") ||
                text.includes("laptop")
              ? "Shopping"
              : text.includes("travel")
                ? "Travel"
                : text.includes("document") || text.includes("receipt")
                  ? "Documents"
                  : "Other";
  const samples = makeDemoData().memories;
  const sample =
    samples.find(m => m.category === match) ||
    samples.find(m => m.category === "Ideas") ||
    samples[0];
  return {
    title:
      filename.replace(/\.[^.]+$/, "").replace(/[_-]/g, " ") ||
      "A new screenshot memory",
    summary: "Demo-generated example: " + sample.summary,
    category: match,
    reason: sample.reason,
    extractedText:
      "Demo-generated content, not extracted from your image. " +
      sample.extractedText,
    details: [
      "Demo-generated example — review and edit all details",
      ...sample.details,
    ],
    action: sample.action,
    deadline: null,
    links: [],
    mode: "demo",
  };
}
