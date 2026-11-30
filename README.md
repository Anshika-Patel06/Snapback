# Screenshot Archaeologist

**Recover the memory. Understand the intention. Complete the action.** This refinement of the existing SnapBack AI app makes forgotten screenshot recovery, connected evidence, and user-confirmed plans central. It combines established OCR, categorization, text search, and reminders; it does not claim those features are new inventions. Use the Manus **Preview** panel to try the running app. The refined version is checkpointed, not published; publication is a separate choice.

## Run and validate

Node.js 22 and pnpm 10.18.0 are required. In `/home/ubuntu/snapback`:

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

The existing React/Express development server uses port 3000 and is managed automatically in Manus. `pnpm check` checks TypeScript, `pnpm test` runs regression tests, and `pnpm build` builds the frontend and server; `pnpm start` serves that production build.

Real analysis uses server-side `MANUS_API_URL` and `MANUS_API_KEY`, supplied by Manus at runtime. No key is embedded in client code. **OCR + AI** reads English text locally with bundled Tesseract worker, WASM, and language data, then sends only the extracted text to the verified platform model. Outside Manus, use the explicitly labeled **Demo mode** when that service is unavailable. Demo output is synthetic—not information read from the uploaded image.

## A 2–3 minute demo journey

1. On Overview, search **Find the internship I saved last month**. The fictional Figma product-design internship and its evidence were saved in the previous calendar month. Open the opportunity to recover the original sample, detected details, date to review, and an **unconfirmed** suggested intention.
2. Open its **Related screenshots**, or visit **Connected stories**. The four dated steps are the announcement, eligibility, application instructions, and a synthetic application-progress update. Edit a relationship explanation or story order, open the individual evidence, connect another screenshot, or remove a wrong relationship. No application was submitted or genuine confirmation received.
3. Edit or confirm **Why did I save this?**, review the date, and choose **Create linked reminder**. Adjust the suggested date/time or schedule manually, tick the review/confirmation box, and save. **Screenshot reminders** opens the associated original screenshot and supports edit, complete/reopen, dismiss/restore, and upcoming, overdue, completed, dismissed, and all views.
4. Choose **Mark internship as applied** or an activity status. This records your update only; it does not send an application. **Forgotten Plans** separates needs-review items from confirmed Not started/In progress plans, Completed plans, and Dismissed plans. A neglected screenshot is never automatically promoted to an unfinished plan.

The sample workspace also supports **Show me the cafe I wanted to visit**, **Find the scholarship deadline**, **Where is the laptop I wanted to buy?**, and **Find the travel plan I never completed**. Try local-calendar saved-from/to filters, category filtering, and date sorting. Settings can restore demo data; export first because reset replaces the current browser workspace.

## Functional behavior and honest limits

Upload up to twenty PNG, JPG, WebP, or GIF images, up to 10 MB each, using drag-and-drop or file selection. Preview and remove images before processing. Duplicate normalized screenshots are detected before OCR and skipped; successful items remain saved if another upload fails, while failed files stay ready for retry. The app stores resized JPEG previews, not the exact original file bytes. OCR requires readable English text; it is not semantic image understanding and may misread screenshots with little text, small fonts, or complicated layouts. The original pixels are not sent to AI. Extracted text may contain sensitive information, so review what you upload.

Bulk processing is bounded and resilient rather than an unattended server queue: OCR and AI work while the upload flow is open, successful files are persisted immediately, failures can be retried, and repeat OCR-text analysis can use the local cache. A reload or closed tab interrupts work that has not yet finished.

Each memory has editable descriptions, OCR content, category, dates, detected names/places/amounts, notes, safe HTTP/HTTPS links, next action, intention, and activity status. Links are user-supplied or detected from OCR, not verified offers. New uploads start **Needs your review**. Existing stored screenshots remain compatible, with old completed items retained as Completed and otherwise-unreviewed items left unreviewed. An old screenshot is only a recovery candidate after seven days without viewing, unless completed, dismissed, kept, or snoozed.

Search is **practical keyword/synonym matching, not semantic AI**. It includes titles, categories, OCR content, summaries, reasons, details, notes, story labels, links, and actions. “Last month” uses the previous local calendar month. “Next week” event queries use dates in the next local Monday–Sunday calendar week. “Never completed” looks only at explicitly confirmed active plans. Relationship suggestions use shared words; story connections and explanations are editable and must be reviewed, not treated as known personal history.

**Notifications are in-app by default.** Due/overdue notices and reminder-list states work while the app is open; the loop checks approximately every 30 seconds and catches overdue reminders on return. Settings offers an explicit **Enable browser notifications** button and test control. Only supported, secure browsers with granted permission use the actual Notification API. Unsupported, denied, or constructor-failure cases retain in-app notices. Browsers may block permission inside embedded Preview, throttle inactive tabs, or suppress system alerts; notification construction is not proof the operating system displayed it. There is **no push service, email, closed-browser delivery, service worker, or unattended scheduling**.

Screenshots, stories, notes, statuses, reminders, and preferences persist in IndexedDB in the current browser/device. The original `snapback-ai` storage key remains intentionally unchanged, preserving earlier users’ data. There is no account, cross-device sync, or managed database. JSON export, validated **Restore backup**, display name, processing preferences, reset, and workspace clearing remain available. Restore replaces the current local workspace only after confirmation; backups are not uploaded. **Share details** uses the browser Web Share API when available and otherwise copies metadata to the clipboard; it does not expose private image bytes. Clearing browser data or the local workspace removes the browser-owned data. Account deletion is not applicable because this version has no account-backed cloud data.

All preloaded screenshots and their statuses are clearly synthetic demo examples. Sample opportunities, requirements, application updates, cafe addresses, events, prices, and bookings are illustrative, not verified offers or personal facts. The laptop and scholarship examples are comparison/context notes, not real product or program listings.

## Project structure and evidence

`client/src/pages` contains Overview, the searchable library, Forgotten Screenshots, Connected Stories, Forgotten Plans, screenshot reminders, categories, and settings. `client/src/components` contains responsive cards and accessible Radix dialogs for bulk upload, editing, confirmation, sharing, and reminders. `MemoryContext.tsx` keeps browser-local state and migrations; `client/src/lib` contains the domain, sample data, text/date search, content fingerprints, analysis caching, import validation, pure story/status transitions, and regression tests. `server/analysis.ts` retains bounded, rate-limited, source-grounded OCR-text analysis with strict validation and timeout/error handling. `client/public/manus-routes.json` declares nine product routes.

Validation uses TypeScript, unit/integration-state tests, source inspection, a read-only implementation review, HTTP route/API checks, and production builds. The current suite passes **66 tests across eight files**. The original real OCR-to-AI integration was retained; repeat analysis can reuse a privacy-local OCR-text cache keyed by normalized text. `node scripts/validate-ocr.mjs /absolute/path/to/screenshot.png` can repeat the OCR check against a running server; its readable test screenshot must contain `BRIGHT STUDIO`. Responsive styles were inspected in source. No browser automation, rendered-viewport testing, or actual OS notification display was claimed.
