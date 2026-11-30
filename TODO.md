# Screenshot Archaeologist — outcomes and acceptance criteria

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

## Original foundation evidence

All seven product routes are declared and respond successfully. TypeScript checks and the production build pass. The complete test suite has 37 passing tests, covering backend validation/rate limits/errors, all five advertised natural-language queries, forgotten-memory transitions, demo clarity, and IndexedDB persistence. A read-only implementation review traced the full product; the confirmed batch-success and body-size findings were fixed. Real OCR recognized a readable internship screenshot with bundled assets and its text was successfully analyzed by the real platform AI. Reminder delivery is explicitly in-app only, screenshot storage is browser-local, and the README explains run/preview/demo flows and limitations.

## Final refinement — Screenshot Archaeologist

### Identity and product positioning

- [x] The product is named “Screenshot Archaeologist”. Its product story is “Recover the memory. Understand the intention. Complete the action.” Make clear it helps people understand what they saved and what to do next, not that it is the world’s first screenshot organizer or that OCR, categorization, search, and reminders are wholly new.
- [x] Make forgotten screenshot recovery and reconstructed stories immediately visible alongside the existing upload, memory, search, category, and reminder features. Present a coherent 2–3 minute demo journey: forgotten internship search → related evidence/story → explicit deadline and unconfirmed intention → user-confirmed reminder → user-selected activity status update.

### Search and forgotten screenshot recovery

- [x] Help users rediscover older screenshots through functional search, category filters, date-based browsing, recent memories, and contextual suggestions; never silently label an old screenshot an unfinished plan.
- [x] Add and test natural-language query examples “Find the internship I saved last month,” “Show me the cafe I wanted to visit,” “Find the scholarship deadline,” “Where is the laptop I wanted to buy?”, and “Find the travel plan I never completed.” Match titles, categories, OCR text, memory descriptions and relevant dates; use meaning-based search only when a genuinely available integration supports it, and describe practical text matching honestly.

### Context and screenshot-story reconstruction

- [x] Preserve per-screenshot descriptions, categories, OCR details, dates/deadlines, names, places, usable links and amounts when detectable; keep user-editable notes, current status, next action, and suggested “Why did I save this?” as explicitly user-confirmable context. Never invent personal facts.
- [x] Reconstruct meaningful stories across related screenshots rather than treating each image as an isolated gallery item. Include a realistic connected internship story spanning its opportunity, eligibility, application instructions, and an application update/confirmation.
- [x] Show story relationships, order/timeline, clear reasons items are related, and available dates. Let users manually connect screenshots and correct or remove incorrect connections; store relationships so they persist between refreshes.

### Forgotten plans, status, and actions

- [x] Add a visible “Forgotten Plans” or “Unfinished Memories” experience. Users can mark activities Not Started, In Progress, Completed, or Dismissed; the app asks users to confirm a plan/status and does not infer that a neglected screenshot is automatically an unfinished task.
- [x] Provide screenshot-linked actions that work: open safe saved links, add/edit notes, connect/disconnect screenshots, create reminders, update an internship as applied, complete a plan, dismiss a plan, and revisit an opportunity. Keep demo-only/sample data clearly identified.

### Screenshot-linked reminders and notifications

- [x] Link each reminder to its original screenshot when it was created from a memory. Support suggested-date review/confirmation, manual date/time, edit, completion and dismissal. Display upcoming, overdue, completed and dismissed reminders.
- [x] Offer browser-notification permission only after an explicit user action and use real browser notifications when supported and permitted. Also provide an in-app due/overdue state while the application is open. State the limits clearly: no push/email/background delivery or notifications after the browser is closed unless actually implemented.

### Organization and final quality

- [x] Support Education, Internships, Travel, Shopping, Events, Documents, Ideas, and Other as meaningful screenshot categories; preserve useful existing Career/Personal/Finance categories where needed and let users edit a screenshot’s category.
- [x] Inspect the existing implementation before changes, preserve working functionality, and finish by running project checks/build, verifying important controls/end-to-end behavior and responsive styling, checking routes and errors, and updating the concise project guide to distinguish functional, AI-generated, demo and unavailable behavior.

## Refinement evidence

The original project and IndexedDB storage key were retained. The refined app uses nine declared routes, exact product positioning, a four-step explicitly fictional internship story, user-confirmed plan states, screenshot-linked notes/URLs/actions, saved-date browsing, dismissal-aware reminder views, and explicit opt-in Notification API handling with in-app fallback. There is no application submission, semantic AI search, image-semantic analysis, closed-browser notification service, email, or cross-device sync. Demo states and the placeholder reference URL are labeled rather than presented as user actions or a live application page.

Final `pnpm check`, `pnpm test` (64 tests across eight files), `pnpm build`, and `git diff --check` passed. Tests cover all requested searches with unrelated-result exclusions and next-calendar-week boundaries, story merging/removal/order and explanation persistence, explicit status transitions, migration of old screenshots, reminder completion/dismissal, the full internship journey as state operations, generic demo-upload filename fallback, and static rendering of actual dashboard/search/story/plan/category/reminder components. HTTP checks returned 200 for all nine routes, the synchronized JSON route manifest, the re-used brand mark, and bundled OCR worker/language assets. The managed development service remains listening on port 3000.

A read-only implementation review traced the connected controls and found only two important search issues; both were fixed and received exclusion-focused regression tests. Responsive CSS and accessible Radix dialog structure were inspected in source. The original real OCR-to-AI integration remains unchanged and documented. No browser automation, rendered mobile/desktop viewport testing, or actual OS notification display was claimed. Notification permission/display can be blocked inside embedded Preview or suppressed by browser/system settings, so the UI and README promise only the implemented supported/permission-granted open-app scope. Production build emits nonblocking bundle-size and runtime-config-script warnings; it completes successfully.

## Browser-platform upgrade

- [x] Preserve the existing Screenshot Archaeologist foundation while extending bulk screenshot ingestion to 20 files per batch, keeping drag-and-drop, previews, resized JPEG storage, progress, partial success, and retryable failed files.
- [x] Fingerprint normalized screenshot previews before OCR, skip exact duplicates already saved or already queued, and cache successful AI analysis locally by normalized OCR text so repeated analysis is avoided where possible.
- [x] Add validated JSON backup restore with an explicit replacement confirmation; keep backups local and reject malformed or oversized payloads.
- [x] Add progressive browser sharing for memory metadata through Web Share with clipboard fallback; do not share private image bytes.
- [x] Keep privacy boundaries explicit: browser-local storage, local workspace clearing, no hidden gallery access, no cloud account deletion because this version has no account-backed data.
- [x] Add regression coverage for stable fingerprints, duplicate lookup, supported backup migration, malformed backup rejection, and preserve the existing upload-to-memory/story/reminder suite.

Upgrade validation: `pnpm check`, `pnpm test` (66 tests across eight files), `pnpm build`, and `git diff --check` pass. Browser Web Share, Notification API, file permissions, and IndexedDB availability remain dependent on the user’s browser and secure-context policy; no background phone-gallery access, push delivery, or closed-browser processing is claimed.
