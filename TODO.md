# SnapBack AI — outcomes and acceptance criteria

## Dashboard and product experience
- [x] Build a complete, functional, modern web application called SnapBack AI—not only a landing page or static UI—with working navigation, interactions, realistic demo data, success/error feedback, and polished loading and empty states.
- [x] Provide a premium, clean and elegant productivity-app interface: modern dashboard, responsive desktop/tablet/mobile layout, professional typography, rounded cards, balanced spacing, smooth transitions and subtle animation, clear navigation, and no clutter or excessive gradients.
- [x] Use a sophisticated light theme with a soft neutral background, dark text and a tasteful purple or blue accent; make the app feel intelligent, friendly and trustworthy.
- [x] Dashboard includes a personalized welcome, total screenshots saved, active reminders, upcoming deadlines, recently uploaded screenshots, screenshots waiting for action, and a prominent “Upload Screenshot” action.
- [x] Add “Your Memories, Recovered” showing screenshots the user has not interacted with recently.

## Screenshot upload and understanding
- [x] Users can upload screenshot images from their device, drag and drop images, preview uploads, remove an image before processing, and upload multiple screenshots where practical.
- [x] Process uploaded screenshots with AI or OCR where available; extract a screenshot title, main content, category, important dates and deadlines, company/place/product names, and a possible user action.
- [x] If AI or OCR integration is unavailable, provide realistic sample/demo-generated results and clearly indicate that the results are demo-generated; show loading during processing and handle errors.
- [x] Include realistic demo examples: an internship poster with detected application deadline; a cafe screenshot with a suggested visit reminder; a shopping product screenshot with a suggested purchase action; an event poster with an event date; and a course screenshot with a suggested learning action.

## Screenshot memories and categories
- [x] Each screenshot memory card contains the original screenshot, AI-generated title, short summary, category, date saved, important extracted information, and suggested next action.
- [x] Include “Why did I save this?” with a possible reason, clearly labeled as an AI-generated suggestion until user confirmation; do not imply the app knows the user's actual intention.
- [x] Let users edit and confirm the suggested reason/memory.
- [x] Let users edit screenshot memories and delete screenshots.
- [x] Automatically organize screenshots into Career, Shopping, Travel, Events, Education, Personal, Finance, and Other; allow users to change categories manually.

## Smart reminders
- [x] Detect possible reminders from screenshot content (for example internship deadline → apply before deadline; event poster → attend event; shopping product → buy or compare later; course screenshot → start learning; travel booking → remember departure details; return policy → return before deadline).
- [x] Users can create and edit reminders, select a date and time, mark reminders complete, delete reminders, and view upcoming reminders.
- [x] Always ask the user to confirm AI-suggested reminders; if screenshot content has no clear date, let the user set one manually.

## Forgotten Memories rescue
- [x] Provide a “Forgotten Memories” page showing screenshots saved for a long time but not completed or acted upon, with sample data.
- [x] Show a friendly age-aware prompt such as “You saved this 12 days ago. Do you still want to do something with it?”
- [x] Each rescued item offers “Remind me later”, “Create reminder”, “Mark as completed”, “Keep in memories”, and “Delete screenshot”; each action works.

## Search and persistence
- [x] Provide functional natural-language-style search examples such as “Find the internship poster I saved”, “Show me the cafe I wanted to visit”, “Find screenshots about Python courses”, “Show products I wanted to buy”, and “Find the event happening next week”.
- [x] If semantic AI search is unavailable, implement practical text search over screenshot titles, categories, extracted text, and memory descriptions.
- [x] Preserve screenshot memories and reminders between refreshes using browser storage or a suitable database.

## Application quality and implementation constraints
- [x] Application includes working navigation, screenshot upload and preview, stored screenshot information, editing/deleting memories, creating/editing/completing reminders, functional search, realistic sample data, working buttons, success/error messages, loading states during AI processing, proper empty states, and mobile/desktop behavior.
- [x] Do not expose API keys or secret credentials in frontend code. If an external AI API requires unavailable credentials, implement a clearly labeled demo mode rather than pretending an integration is connected.
- [x] Build and validate the application, fix errors, and provide clear instructions for running and previewing it. Final product should be suitable for a hackathon demo and prioritize screenshot understanding, “Why did I save this?”, smart reminder suggestions, Forgotten Screenshot Rescue, and AI-powered search over unnecessary features.

## Delivered evidence

All seven product routes are declared and respond successfully. TypeScript checks and the production build pass. The complete test suite has 37 passing tests, covering backend validation/rate limits/errors, all five advertised natural-language queries, forgotten-memory transitions, demo clarity, and IndexedDB persistence. A read-only implementation review traced the full product; the confirmed batch-success and body-size findings were fixed. Real OCR recognized a readable internship screenshot with bundled assets and its text was successfully analyzed by the real platform AI. Reminder delivery is explicitly in-app only, screenshot storage is browser-local, and the README explains run/preview/demo flows and limitations.
