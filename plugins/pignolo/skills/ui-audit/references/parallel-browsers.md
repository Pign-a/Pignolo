# When agents say they cannot audit several screens at once

Read this when an agent reports that it cannot use the browser for more than one screen, that "Chrome is busy", that only one agent can use the browser, or when every browser measure comes back `no verificado` with no clear reason. It explains where the limit really is and how to investigate.

## Where the limit usually comes from

- **A shared, real browser.** Browser tools that drive the user's own Chrome (the Claude in Chrome extension, a browser MCP server, a remote-debugging port on 9222) control one browser with one set of tabs. Two agents using it at once click in each other's tabs, so the tool or the model refuses to parallelize. This limit belongs to that tool, not to auditing.
- **Subagents without a shell.** The `ui-auditor` agent cannot run commands on purpose. Measuring is done by the main thread with scripts, and auditors only read the results. An agent asked to "open the browser" from a read-only subagent will say it cannot.

Pignolo's `browser.mjs` does not use the shared browser: every call starts its own headless Chrome or Edge with `--remote-debugging-pipe` (no port to collide on) and a temporary `--user-data-dir`, and removes it at the end. Several calls in parallel work: measured on 2026-12-01, four screens in about 3.6 s against 2.9 s for one.

## How to investigate, in order

1. **Is a browser found?** `node "<root>/ui-audit/scripts/audit.mjs" env` and read the browser line. Without one, set `PIGNOLO_UI_BROWSER` to the Chrome or Edge executable.
2. **Does it start alone?** Run one `browser.mjs measure` on one screen and read `degraded` in its JSON:
   - `CDP pipe closed` right away on Linux: Chrome refuses to run as root without `--no-sandbox` (containers, CI, cloud sessions). Since 1.2.1 the script adds it by itself when it runs as root on Linux; on an older version, point `PIGNOLO_UI_BROWSER` to a small wrapper script that adds `--no-sandbox`.
   - Edge closing the pipe on some Windows machines: point `PIGNOLO_UI_BROWSER` to Chrome.
   - A company policy that blocks remote debugging: the browser cannot be driven on that machine; say so.
   - `requires session`: the screen needs a login; audit a screen that does not.
3. **Does it start in parallel?** Run two `measure` calls at once on two runs. If one alone works and two fail, look for: a fixed `--user-data-dir` or debugging port added by a wrapper or an environment variable (each process needs its own), not enough memory (each headless Chrome takes roughly 100 to 300 MB), or a sandbox that limits processes. Lower the parallelism (two at a time) rather than giving up.
4. **Is the development server answering?** Measures need a local URL that responds; a dev server that serves one request at a time can make parallel loads time out. Check with one request per URL, or use `--file` for static pages.

## What not to do

Do not fall back to judging screens only from screenshots and call it an audit: report each browser measure as `no verificado` with the reason found above. Do not point several agents at the user's own browser to work around the limit.
