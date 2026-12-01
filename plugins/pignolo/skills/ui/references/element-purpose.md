# Every element earns its place

Agents tend to fill a screen with what looks good instead of what the user needs: walls of explanatory text, long scrolling pages, and a pattern the author asked for once (a bento grid, a hero, cards) repeated everywhere because it was approved. These rules exist to stop that. They apply to every screen and piece `ui` builds or changes.

## Before placing anything

Write one line per element in your notes (not in the UI): `element → the user task it serves → why this pattern and not a simpler one`. If you cannot fill the line, the element does not go in. Common reasons that are not reasons: "it looks modern", "the other screen has it", "to fill space", "to explain the screen".

## Rules, with their reason

1. **One main action per screen, and it is the most visible thing.** The user should know what to do in under 5 seconds (NN/g, first-impression studies). Secondary actions are quieter (`references/patterns/button-hierarchy-and-states.md`).
2. **Pick the pattern from the data and the task, not from taste.**
   - Compare many records by the same fields, sort or filter → table.
   - Scan items with a title and a few facts, act on one → list rows.
   - Few heterogeneous items, each with its own content and action → cards.
   - A handful of numbers to watch at a glance → KPI cards, at most 4 to 6.
   - Bento grid → only a dashboard or landing overview of heterogeneous blocks of different weight. Never for uniform records, forms, settings or detail pages.
   - Fill or edit data → form, one column (Baymard, NN/g: one column completes faster).
   - Trend over time → chart; a single value → number, not a chart.
3. **A pattern the author approved for one screen is approved for that screen.** Do not copy it to others unless the same task and data shape repeat there. If you think it fits elsewhere, ask in one line.
4. **Show, do not explain.** No paragraphs telling the user what the screen does. Labels, titles and empty states carry the meaning; help text only where an error is likely, next to the field, one line (NN/g: users scan, they read about 20 to 28% of the words). If a screen needs a paragraph to be understood, the design is wrong, not the copy.
5. **Above the fold holds the task.** What the user came for is visible without scrolling at 1366×768 and 390×844. Long content is split by what the user does with it: tabs or sections for parallel views, steps for sequences, progressive disclosure (expanders, "ver más", details panel) for what few users need. Scroll is fine for a feed or a list of records; it is not fine for reaching the main action or for a page of stacked cards.
6. **Density matches the use.** Tools used daily (admin, operations) are compact; occasional flows (onboarding, checkout) get more air. Do not pad a work tool with marketing spacing.
7. **No decoration without information.** Icons only where they speed recognition (navigation, status, repeated actions), never one per paragraph. No badges, gradients, illustrations or counters that do not tell the user something they act on.
8. **Reuse before inventing.** Use the catalog and kit pieces; a new component needs a reason that the existing ones do not cover.
9. **States are part of the element.** Empty, loading, error and long-content states are designed with it (`references/patterns/empty-loading-error-states.md`); an element that only works with perfect sample data is not done.

## Check before closing

Tell the author, in Spanish, the list of elements on the screen with the task each serves (one line each), the main action, and what you deliberately left out. Flag any pattern you reused from another screen and why. If something only had a "looks good" reason, remove it.
