# Auditing several screens

Use this when the request names more than one screen or route ("auditá login, dashboard y ajustes"). Each screen gets its own run folder and its own headless browser, so the measures run in parallel and nothing is shared between them.

1. **One run per screen.** Do steps 1 and 2 of `references/prepare-run.md` once per screen, each with its own `--slug` (for example `login`, `dashboard`). Keep the list `screen → <run>`.
2. **Norms** once per run (step 3).
3. **Measure in parallel.** Start `browser.mjs measure`, then `capture` and `dom`, for every run at the same time: one Bash call per screen with `run_in_background: true`, or one call that starts them with `&` and ends with `wait`. Each command opens its own Chrome with a temporary profile and closes it, so they do not collide. Four screens take about the time of one plus a little. Then run step 5 (`audit.mjs check`) per run.
4. **One auditor per screen.** Dispatch one `ui-auditor` per run in the same message, each given only its own `<run>`. The auditor only reads files: it needs no browser, so any number can run together.
5. **Validate per run** (step 5 of the skill: `auditor.json`, `auditor-check`, `facts.json`).
6. **One report.** First line per screen from `report-line`. Then:
   - **Shared findings first**: the same rule id failing on two or more screens (for example `ACTION-01` everywhere, or `COLOR-03` on the same token). These usually come from one component or token, so one fix solves them all; say which.
   - Then each screen's own findings by severity, as in a single audit.
   - `notVerified` per screen, with its reason.

Keep the image budget per screen (8). If the browser cannot open for one screen, that screen is "sin navegador" and the others continue.

If parallel measuring fails, read `references/parallel-browsers.md` before falling back to one screen at a time.
