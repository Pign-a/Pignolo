# Concentric corner radius

Applies to every piece `ui` builds or touches (identity, catalog, options, kit, any stack). When a rounded element sits inside another rounded element, the corners must share a center. Otherwise the gap between the two curves is thicker at the corner than on the sides and the piece looks off, even to people who cannot say why.

## The rule

```
inner radius = outer radius - distance
distance     = outer padding + outer border width (+ inner margin, if any)
```

- Floor: never below 2px (or `0.125em`). A result of 0 or less means the inner element sits far from the edge: then it is no longer nested visually and keeps its own token radius.
- Distance at least twice the outer radius: ignore the rule, use the inner element's own token. Between half and twice, pick the larger of the concentric result and half the outer radius, so the inner corner does not go sharp (this follows Ariakit's `ak-frame`).
- Pills (`--radius-full`) inside pills stay pills; a non-pill inside a pill uses the formula with the pill's real radius (half its height).
- Applies at every level: a card inside a panel inside a dialog is computed level by level from its direct parent.
- Usual cases: button inside a card footer flush to the edge, segmented control and its active thumb, input with an inner button, image or chart inside a card, menu item highlight inside a popover, sidebar item highlight inside the sidebar, toast actions.

## How to write it

Do not hard-code the derived number. Carry it in CSS so it survives a token change:

```css
.frame { --frame-r: var(--radius-lg); --frame-p: var(--space-2); border-radius: var(--frame-r); padding: var(--frame-p); }
.frame > .inner { border-radius: max(2px, calc(var(--frame-r) - var(--frame-p) - var(--frame-border, 0px))); }
```

In Tailwind v4: `rounded-[max(2px,calc(var(--radius-lg)-var(--space-2)))]`, or define a utility. In other stacks (`references/stacks.md`), compute the same formula from the stack's tokens (Flutter `BorderRadius.circular(outer - padding)`, SwiftUI `ConcentricRectangle`/`.containerShape` where available, otherwise the formula).

`design.md` records the radius scale; derived inner radii are not new tokens, they are the formula. Ariakit's `@ariakit/tailwind` (`ak-frame-<radius>/<padding>`, MIT, experimental and non-semver) does this automatically and is fine to use if the project already chose it; never add it as a dependency without the author's yes.

## Check

Before closing a piece, list each nested rounded pair and its numbers in one line (`card 12 / p 8 → button 4`). A pair where the inner radius is ≥ the outer one, or differs from the formula by more than 2px, is a finding (in `ui-audit` it is a judgment finding `J-nn` until a browser measure exists).
