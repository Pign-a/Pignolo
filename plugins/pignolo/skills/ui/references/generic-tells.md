# Tells of a generic, AI-made interface

Generated interfaces converge on the average of everything they were trained on. One tell is harmless; several together read as "nobody designed this", and users judge how well a product works by how it looks (aesthetic-usability effect). Avoid these by default in every piece `ui` builds; break one only with a reason written in `design.md`. Adapted from the ZEN UX "AI-Generated App Red Flag Checklist" (18 tells), reworded and merged with this skill's rules.

## Color

1. **Default indigo/violet accent** (around `#6366F1`). The accent is a decision from the identity phase: a hue the category does not own, somewhat desaturated, used the same way on every button, link, focus ring and highlight.
2. **Gradient text on headlines.** Solid color; hierarchy comes from weight and slightly tighter letter-spacing.
3. **Dark mode as inverted light mode** on `#000` with the same bright accent. Use a near-black (about `#121212`), raised surfaces slightly lighter than the background, a desaturated accent, and re-check AA contrast.

## Spacing and layout

4. **Uniform spacing** (everything 24px apart). Spacing shows grouping (law of proximity): about 8px inside a group, 16px between related groups, 48 to 64px between sections, taken from the `design.md` scale.
5. **Mismatched nested corners**: `references/concentric-radius.md`.
6. **Same density everywhere**: data views compact (about 8px vertical row padding), marketing pages airy (`element-purpose.md` rule 6).
7. **Centered body text.** Center only headlines; anything longer than two lines is left-aligned.

## Components

8. **Everything in a card** (law of common region: when all is boxed, nothing reads as a group). A card only for something clickable or a real group; the rest sits on the page, separated by space.
9. **The same soft shadow on everything.** A shadow means "floats above the page": menus, modals, popovers, tooltips, toasts. Cards, buttons and inputs are flat (a hover shadow on a clickable card is allowed).
10. **Several filled primary buttons** (Hick's law, Von Restorff). One filled button per screen for the main action; the rest outlined or text.
11. **Emoji as icons** (🚀 ✨ ⚡). One icon family, one stroke weight, one size, everywhere.
12. **Blank empty states.** Every list, table and dashboard has one line saying what will appear and one button to create the first item. This is the tell that actually breaks the product.

## Typography

13. **One weight, sizes bunched together** (14, 16, 24). A scale with clear steps (for example 12, 14, 16, 20, 28, 40) and weights (regular, medium, semibold) separating headings, labels and body.

## Copy

14. **Hype adverbs**: "seamlessly", "effortlessly", "supercharge", "unlock", and their Spanish equivalents ("sin esfuerzo", "potenciá", "desbloqueá", "de forma fluida"). Say what the product does in the user's words.
15. **Placeholder proof**: invented testimonials, stock avatars, logos of companies that are not customers. Never generate them; no proof is better than fake proof. Sample data is marked as sample.

## Structure

16. **The three-up**: three columns of icon, short title, two lines. Keep the one feature that matters, larger, showing the real product.
17. **The same landing skeleton** (hero, three features, testimonials, pricing, CTA). Show the real product above the fold (screenshot, short loop, interactive demo) before describing it.
18. **Confidently average**: a competitor's logo would fit unnoticed. The identity needs at least one deliberate choice of its own (typeface, color, layout or voice); ask the author for it in the identity phase, it cannot be generated.

## Check before closing

Count the tells in the piece and tell the author the count and which ones, in Spanish. Three or more is a reason to fix before showing it.
