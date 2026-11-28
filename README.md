# SnapBack AI

**Your screenshots remember what you forget.** A complete responsive screenshot-memory app built for a hackathon demo. Open the Manus **Preview** panel to use the running application. Use **Publish** when you choose to deploy it.

## Running

The project requires Node.js 22 and pnpm 10.18.0. From `/home/ubuntu/snapback`, run:

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

The development server uses port 3000 by default. For a production build, use `pnpm build` followed by `pnpm start`. In Manus, the platform manages the development command and Preview automatically.

Real AI analysis uses `MANUS_API_URL` and `MANUS_API_KEY` on the server at runtime. Manus supplies these project credentials; no key is embedded in browser code. Outside Manus, when the platform AI service is unavailable, switch to **Demo mode** in the upload dialog or Settings. Demo mode is functional but its output is explicitly labeled as examples, not information read from your image.

## A two-minute demo

Start on Overview and open the design internship. Review its sample details and edit or confirm **Why did I save this?** Create a reminder, select a date/time, tick the confirmation checkbox, and save. Visit Smart reminders to edit, complete, reopen, or delete it.

Open Forgotten Memories to rescue an older example. Create a confirmed reminder, snooze it for three days, complete it, keep it out of rescue, or delete it with confirmation. The rescue list includes incomplete, unkept memories last viewed at least seven days ago.

Use the top search bar or search-page example phrases to find the internship, cafe, Python course, shopping product, or upcoming event. Search uses practical keywords and synonyms across titles, categories, extracted text, summaries, suggested reasons, details, and actions—not semantic AI. Category filters and manual category edits work.

Upload up to five PNG, JPG, WebP, or GIF images using drag-and-drop or file selection, up to 10 MB each. Preview and remove images before processing. For real understanding, choose a clear English screenshot with visible text. OCR runs in the browser with bundled worker, WASM, and English language assets; AI organizes only the extracted text. If one image fails, earlier successful memories remain saved and unfinished images can be retried. Choose Demo mode for images without readable text, without pretending their contents were understood.

## Privacy, persistence, and reminders

Images are resized to at most 1800 pixels on the longest side and stored as JPEG previews with their memories and reminders in IndexedDB on the current browser/device. Refreshing preserves data. There is no account, cross-device sync, or managed database. Settings supports your display name, default processing mode, JSON export, demo-data reset, and workspace clearing with confirmation. Clearing browser data removes the workspace.

Original images are not sent to the AI service. In OCR + AI mode, extracted text—which may include sensitive information—is sent to the platform model. Use Demo mode if you do not want that text sent. Sample opportunities, cafe details, events, prices, courses, and bookings are illustrative demo information, not verified offers.

Suggested saving reasons remain explicitly unconfirmed until you approve them. AI dates are schedulable only when the source contains an explicit, valid, unambiguous date with a year. Ambiguous or yearless dates remain in extracted details and need manual scheduling. Suggested times must be reviewed. Reminders are **in-app only**: no background emails, system push notifications, or unattended scheduled jobs are implemented.

## Project structure

`client/src/pages` contains the dashboard, searchable screenshot library, Forgotten Memories, reminders, categories, and settings. `client/src/components` provides cards, screenshot visuals, and accessible upload, editor, reminder, and confirmation dialogs. `client/src/contexts/MemoryContext.tsx` manages IndexedDB-backed application state. `client/src/lib` contains types, relative-date sample memories, search/date utilities, and regression tests.

`server/analysis.ts` provides rate-limited OCR-text AI analysis with strict JSON/Zod validation, source-grounded date handling, bounded input, and timeout/error handling. `client/public/manus-routes.json` declares the seven product routes. The Dockerfile installs pinned dependencies and builds/serves the application.

## Validation

```bash
pnpm check   # TypeScript
pnpm test    # Backend, search, rescue, and persistence regressions
pnpm build   # Production frontend and server
```

A reusable OCR/API integration check is available as `node scripts/validate-ocr.mjs /absolute/path/to/screenshot.png`. It expects a readable sample screenshot containing the test company name `BRIGHT STUDIO` and a running development server.

Validation used code inspection, unit tests, HTTP readiness/page/API checks, a real AI pilot, and an OCR-to-AI integration run. It does not claim browser automation or screenshot-based visual testing.
