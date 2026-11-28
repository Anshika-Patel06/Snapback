import type { AppData, Analysis, Memory } from "./types";

export function dateOffset(days: number, hour = 10): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}
export function makeDemoData(): AppData {
  const base = {
    confirmed: false,
    completed: false,
    kept: false,
    mode: "demo" as const,
  };
  const memories: Memory[] = [
    {
      ...base,
      id: "demo-career",
      title: "Design internship at Figma",
      summary:
        "A little more design, a lot more possibility. A remote product design internship with a team you love.",
      category: "Career",
      visual: "career",
      image: "",
      savedAt: dateOffset(-1),
      lastViewed: dateOffset(-1),
      reason:
        "You might have saved this to explore a remote design internship and build your portfolio.",
      extractedText:
        "Figma Product Design Internship. Remote. Summer program. Apply with your portfolio. Applications close soon.",
      details: [
        "Company: Figma (fictional demo opportunity)",
        "Role: Product Design Intern",
        "Location: Remote",
        "Application deadline: " + new Date(dateOffset(2)).toLocaleDateString(),
      ],
      action: "Apply for the design internship",
      deadline: dateOffset(2, 18),
    },
    {
      ...base,
      id: "demo-cafe",
      title: "A little coffee, a little quiet",
      summary:
        "The kind of cozy corner you want to spend a slow Sunday in. Good coffee, big windows, no rush.",
      category: "Personal",
      visual: "cafe",
      image: "/manus-storage/cafe_9c74b1b1.jpeg",
      savedAt: dateOffset(-3),
      lastViewed: dateOffset(-3),
      reason:
        "You might have saved this cafe as a new spot to visit or work from over the weekend.",
      extractedText:
        "Sunday Coffee cafe. Quiet work-friendly coffee shop. Good coffee and cozy seating. 24 Church Street. Open 8 am – 8 pm.",
      details: [
        "Place: Sunday Coffee (demo cafe)",
        "Address: 24 Church Street",
        "Hours: 8:00 AM – 8:00 PM",
        "Wi-Fi and indoor seating",
      ],
      action: "Plan a visit to the cafe",
      deadline: null,
    },
    {
      ...base,
      id: "demo-shopping",
      title: "Your next focus upgrade",
      summary:
        "Sony WH-1000XM5. Noise out, ideas in. A pair of headphones worth coming back to.",
      category: "Shopping",
      visual: "shopping",
      image: "/manus-storage/headphones_421cca0e.webp",
      savedAt: dateOffset(-4),
      lastViewed: dateOffset(-4),
      reason:
        "You might want to compare these noise-canceling headphones before buying a focus upgrade.",
      extractedText:
        "Sony WH-1000XM5 wireless noise canceling headphones. Black. 30-hour battery life. Compare prices. Demo price $299.",
      details: [
        "Product: Sony WH-1000XM5",
        "Color: Black",
        "Battery: up to 30 hours",
        "Price: $299 (illustrative demo price)",
      ],
      action: "Compare prices before buying",
      deadline: null,
    },
    {
      ...base,
      id: "demo-event",
      title: "Make something that matters",
      summary:
        "A weekend of big ideas and good company. Your next hackathon is just around the corner.",
      category: "Events",
      visual: "event",
      image: "",
      savedAt: dateOffset(-6),
      lastViewed: dateOffset(-6),
      reason:
        "You might have saved this to register for the hackathon and meet other builders.",
      extractedText:
        "BUILD TOGETHER. Design + Code Hackathon. 24 hours. Community Hall. Bring your idea and your team. Registration required.",
      details: [
        "Event: Build Together Hackathon (demo)",
        "Venue: Community Hall",
        "Duration: 24 hours",
        "Date: " + new Date(dateOffset(5)).toLocaleDateString(),
      ],
      action: "Register for the hackathon",
      deadline: dateOffset(5, 9),
    },
    {
      ...base,
      id: "demo-course",
      title: "That Python course you bookmarked",
      summary:
        "Small lessons, big possibilities. Pick up where your curiosity left off.",
      category: "Education",
      visual: "course",
      image: "",
      savedAt: dateOffset(-12),
      lastViewed: dateOffset(-12),
      reason:
        "You might have saved this Python course to learn a new skill in your spare time.",
      extractedText:
        "Python for Everybody. Beginner Python programming course. 12 modules. Learn coding, data structures, and practical projects. Self paced.",
      details: [
        "Course: Python for Everybody (demo listing)",
        "Level: Beginner",
        "Format: Self-paced, 12 modules",
        "Topics: Python, data structures, projects",
      ],
      action: "Start the first Python lesson",
      deadline: null,
    },
    {
      ...base,
      id: "demo-travel",
      title: "A weekend in the mountains",
      summary:
        "Fresh air, slower mornings, and a cabin away from the noise. A little escape for later.",
      category: "Travel",
      visual: "travel",
      image: "",
      savedAt: dateOffset(-18),
      lastViewed: dateOffset(-18),
      reason:
        "You might have saved this cabin to plan a peaceful weekend trip with friends.",
      extractedText:
        "Mountain cabin weekend getaway. Two bedrooms, hiking trails, scenic views. Flexible dates. Travel wishlist.",
      details: [
        "Place: Pinewood Cabin (demo listing)",
        "Stay: Two-bedroom mountain cabin",
        "Dates: Not selected",
        "Nearby: Hiking trails",
      ],
      action: "Pick dates for a weekend getaway",
      deadline: null,
    },
    {
      ...base,
      id: "demo-finance",
      title: "A subscription worth reviewing",
      summary:
        "A little reminder to check what you’re paying for. Keep the things you actually use.",
      category: "Finance",
      visual: "course",
      image: "",
      savedAt: dateOffset(-16),
      lastViewed: dateOffset(-16),
      reason: "You might want to review this subscription before it renews.",
      extractedText:
        "Monthly subscription renewal. Review account plan. Demo charge $12.99. Renewal date.",
      details: [
        "Service: Cloud workspace (demo)",
        "Monthly price: $12.99 (demo)",
        "Action: Review renewal",
      ],
      action: "Review the subscription renewal",
      deadline: dateOffset(7),
    },
    {
      ...base,
      id: "demo-other",
      title: "An idea for a rainy afternoon",
      summary:
        "A saved recipe, a little inspiration, and something new to try when there’s time.",
      category: "Other",
      visual: "cafe",
      image: "/manus-storage/cafe_9c74b1b1.jpeg",
      savedAt: dateOffset(-14),
      lastViewed: dateOffset(-14),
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
      deadline: null,
    },
  ];
  return {
    version: 1,
    preferences: { name: "Alex", processing: "ai" },
    memories,
    reminders: [
      {
        id: "reminder-1",
        memoryId: "demo-career",
        title: "Apply for the design internship",
        due: dateOffset(2, 18),
        completed: false,
        createdAt: dateOffset(-1),
      },
      {
        id: "reminder-2",
        memoryId: "demo-cafe",
        title: "Try that cozy coffee spot",
        due: dateOffset(1, 11),
        completed: false,
        createdAt: dateOffset(-3),
      },
      {
        id: "reminder-3",
        memoryId: "demo-event",
        title: "Register for Build Together",
        due: dateOffset(5, 9),
        completed: false,
        createdAt: dateOffset(-6),
      },
    ],
  };
}

export function demoAnalysis(filename: string): Analysis {
  const text = filename.toLowerCase();
  const match =
    text.includes("job") || text.includes("intern")
      ? "Career"
      : text.includes("cafe") || text.includes("coffee")
        ? "Personal"
        : text.includes("course") || text.includes("python")
          ? "Education"
          : text.includes("event") || text.includes("poster")
            ? "Events"
            : text.includes("product") || text.includes("shop")
              ? "Shopping"
              : text.includes("travel")
                ? "Travel"
                : "Other";
  const sample = makeDemoData().memories.find(m => m.category === match)!;
  return {
    title:
      filename.replace(/\.[^.]+$/, "").replace(/[_-]/g, " ") ||
      "A new screenshot memory",
    summary: "Demo-generated example: " + sample.summary,
    category: sample.category,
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
    mode: "demo",
  };
}
