# Screen flow and hierarchy

Read this before building or redesigning a screen. A screen is one step of a user's task, so its layout follows from the flow it sits in: where the user comes from, what they came to do, and where they land afterwards. Sources are named per rule; NN/g is nngroup.com, GOV.UK is design-system.service.gov.uk.

## Contents
1. Sketch the flow first
2. Action hierarchy
3. Text hierarchy
4. Choosing the container (page, modal, drawer, sheet, popover, inline)
5. Navigation
6. Feedback and errors

## 1. Sketch the flow first

Before writing code, write these lines in your notes (not in the UI) and tell the author in one or two lines what you assumed:

```
job:        what the user wants done, in their words
entry:      where they arrive from (nav, link, notification, previous step)
happy path: the fewest steps, one decision per step
errors:     what can go wrong and where each is fixed (inline, next to the cause)
exit:       Back and Cancel return to a sensible state; progress is kept
after:      where the user lands and what confirms it worked
```

- Ask each piece of information once and pre-fill what you already know (GOV.UK question pages).
- Wizard for rare tasks, novices or branching answers; one form for frequent tasks, experts, or steps done in any order (NN/g, wizards). A wizard shows its steps, lets the user leave and resume, and names the real action instead of "Siguiente".
- Progressive disclosure: what most users need is visible; the rest sits behind a labelled control that says what it opens, two levels at most (NN/g, progressive disclosure).
- After a one-off action (pay, send, delete), the landing says what happened, what comes next, and links to the likely next task (GOV.UK confirmation pages).

## 2. Action hierarchy

- One primary action per view, styled as the only filled button. Dialogs and side panels may have their own primary. Reading pages may have none (Carbon, GOV.UK). Several primaries compete and slow the decision (Hick's law).
- Secondary actions outlined, tertiary as text. Rare or dangerous actions go in an overflow menu or at the end, never next to the primary as an equal.
- Labels are verb + object in sentence case: "Guardar cambios", "Crear factura", not "Enviar" or "OK" (Carbon). The primary label echoes the title of the dialog (Atlassian).
- Placement: in dialogs, primary at the bottom right with the secondary to its left (Carbon, Atlassian); in page forms, primary at the left, aligned with the fields (Carbon, GOV.UK). Follow whatever the project already does if it is consistent.
- Destructive: confirm only what is serious and cannot be undone; prefer undo for the rest (NN/g, confirmation dialogs). The confirmation names the consequence and its buttons name outcomes ("Eliminar proyecto" / "Conservar"), with no default focus on the destructive one. Danger style always has a text label, not only red or an icon (Carbon, GOV.UK).

## 3. Text hierarchy

Users scan before they read: headings first, then the first words of each line (NN/g, F-pattern and layer-cake).
- One clear page title that says where the user is; section headings visibly stronger than body.
- Front-load: the first two words of a heading, label or button carry the meaning.
- Hierarchy through size and weight steps from the `design.md` scale, not through color alone. Three to four levels on a screen is usually enough: title, section, body, meta.
- Labels stay visible outside the field; hints sit outside too; a placeholder is never the label (NN/g, placeholders).
- Numbers that matter are larger than their labels; units and meta are quieter.
- Keep body lines under about 80 characters.

## 4. Choosing the container

Pick by asking: does the user need to see what is behind it, how long is the task, and must they answer before continuing?

| Situation | Use | Why / source |
|---|---|---|
| Must answer before continuing: irreversible confirmation, a missing input that blocks the action they started, a short question about the current task | Modal dialog | Interrupts on purpose (NN/g modal vs nonmodal, Carbon) |
| Edit or inspect one item while keeping the list or page in view; a few fields; repeated often | Side panel / drawer | Keeps context; one open at a time (Carbon right panel) |
| Small set of options or info with controls tied to one element | Popover / menu | Smallest interruption (Atlassian) |
| Short detail on mobile, referring to what is behind | Bottom sheet, with a visible close and Back support, never stacked | NN/g bottom sheets |
| Long or complex task, many fields, tables, multiple steps, or something worth a URL or a Back button | Full page | Modals that scroll or nest fail (Carbon, Atlassian) |
| Show or hide a bit more within the flow | Inline expansion / accordion | Keeps the user in place (NN/g progressive disclosure) |
| Non-urgent notice that something happened | Toast or inline message | Errors do not go in toasts: users miss them (NN/g indicators) |

Defaults: no modal opens another modal, only one overlay at a time, no modal for something the user does many times a day, no popup before content loads or right after login (NN/g popups). When unsure between modal and page, choose the page.

## 5. Navigation

- Few top-level sections that rarely grow: top bar. Many sections or a structure that grows: left sidebar (NN/g, vertical nav).
- Desktop navigation stays visible; a hamburger on desktop hides it. An icon-only collapsed rail only in tools used daily, with labels on hover and an expanded state (NN/g).
- Mobile: bottom tab bar with up to 5 frequent destinations; a menu for the rest (NN/g mobile navigation).
- Tabs for related, parallel views that the user does not need to compare; few, one row, 1 to 2 word labels, most used first and selected. Critical content never hides in a non-default tab (NN/g, tabs).
- List and detail on wide screens: side by side when users move between items often; on narrow screens, drill down to a detail page with Back.
- The current location is always marked (active nav item, page title, breadcrumb on deep levels).

## 6. Feedback and errors

- Every action gets a visible response near where the user is looking, within about 100 ms for the press and a progress indicator after about 1 s.
- Validation errors appear next to the field, say what is wrong and how to fix it, and do not erase what the user typed (NN/g indicators).
- Empty, loading and error states: `references/patterns/empty-loading-error-states.md`.

## Close

When you present the screen, tell the author in Spanish: the flow in one line (entry → steps → landing), the primary action, the container chosen for each overlay and why, and anything you left out on purpose.
