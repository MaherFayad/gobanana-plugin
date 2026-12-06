Reference, load on demand: a question about what a state must hold.

# States: every control, every region, reachable

Read on every draft: build every state with the mechanic, not after it, and make each one reachable so the render loop and the reviewer can look at it. gb-shoot and gb-measure open each id with `--states` (playbook `gobanana-draft/render-loop`): a `?state=` shot identical to the default view prints FAIL.

## Make states reachable

A single file draft reads `?state=` from the URL. Ids are kebab case: `empty`, `loading`, `error`, `success`, `offline` where it applies, plus every `tokens.mechanic.states` id (`in-progress`, `needs-review`). The default view has no `?state=`; `default` and `idle` are never state ids. The script sets `data-state` on `<html>` and each region shows that state from sample data, with no timers. An app route draft reads the same search parameter, dev only. Combine them: `?state=error&data=worst`. The worst case dataset is `?data=worst` (playbook `gobanana-draft/worst-case-data`). The render loop screenshots every region state and every mechanic state.

## Control states

| Control | Build these states | Rules |
| --- | --- | --- |
| Button | default, hover, focus-visible, active, disabled, loading | Hover only inside `@media (hover: hover) and (pointer: fine)`. Active: `scale(0.97)`, 140ms. Loading: keep the label's width, spinner inside, label becomes the progress noun ("Saving" / "جار الحفظ"), `aria-busy="true"`, a second press does nothing. |
| Input, select, textarea | default, focus, filled, invalid, disabled, read only | Invalid is a border plus an icon plus a message, never color alone. Read only, not disabled, for values the user must read or copy. |
| Toggle, chip, tab, segmented | off, on, focus, disabled | Say the state: `aria-pressed`, `aria-selected` or `aria-checked`. On differs from off by more than color. |
| Card or row that opens | default, hover, focus, selected, pressed | The focus ring wraps the whole card. One link or button per card, never nested. |

Focus ring: `outline: 2px solid <token>; outline-offset: 2px` on `:focus-visible`, 3:1 against what it sits on (SC 1.4.11). Never `outline: none` without a replacement.

**Disabled is a last resort.** Never disable a submit button to signal a form error. When something must be disabled, say why next to it ("Pick a seat first") and keep the label readable.

## Region states

| State | Must have |
| --- | --- |
| Default | 3 to 6 real items. |
| Empty, first use | What goes here, why it is empty, ONE action to fill it, in the product's words. Templates or sample data labelled "Sample" ("بيانات تجريبية"), cleared in one action. |
| Empty after filters, no results | The query or the active filters, why nothing matched, "Clear filters" or one way to widen it. Different copy from first use. |
| Loading | The final layout with each value replaced by a flat shape at its real size; header, filters and navigation stay real. |
| Partial | What loaded stays usable; the failed part says so in place, with Retry. |
| Error | Inside the block that failed: what happened in plain words, the last known figure greyed with its time ("as of 09:40", never a bare dash), one Retry and a way out; the h1 drops the default count. Keep everything the user typed. Never a full screen banner for one block. |
| Stale | "Last updated 09:14" with Refresh; cached data never shown as live. |
| Offline | A banner that stays; what still works; queued actions marked; a status line: All changes saved, Saving, Offline (will sync), Save failed (Retry). |
| No permission or locked | Why, and how to get access (who to ask, which plan). The locked panel stays readable. |
| Success, end of flow | What happened, the reference number, what next. This is the peak end moment: build it with the same care as the hero. It may carry the signature element, but the next action stays the clearest thing on screen. |
| Overflow | 0, 1 and many items; "+12 more" (the worst case data covers the rest). |

## How long, what to show

| Wait | Show |
| --- | --- |
| under 300ms | the pressed state only |
| 300ms to 1s | a spinner inside a button; a skeleton for a content region |
| 1 to 5s | the skeleton stays; inline status text for actions |
| 5 to 10s | a progress bar with an estimate and Cancel |
| over 10s | named steps with progress; over 30s, run it in the background and notify when done |

- One timing rule: a skeleton or spinner appears only after 300ms and, once shown, stays at least 500ms so it never flashes. Same columns, card sizes and image ratios as the real layout; the real block's row count (5 to 10 table rows). Tint and radius from the tokens; a still tint, no shimmer gradient (and none under `prefers-reduced-motion`). Data lands into the same reserved height with no layout shift. `aria-busy="true"` on the region plus a hidden status ("Loading bookings"). Block only the region that loads.
- A refresh of data already on screen keeps the old values and updates the freshness stamp.

## Optimistic updates

Only for favourites, read state, reordering, tags and autosave, always with a rollback that says so with Retry. Never for payment, booking confirmation, or delete without undo.

## Messages: which one

A quick decision is a modal; an edit beside its context a side panel (a sheet at 390); urgent but not blocking a banner (2 at most). Success or info: a toast for 4s (8s for longer text). Error, warning, or any toast with an action: stays until dismissed (SC 2.2.1).

- Toasts: one place (bottom center on mobile, bottom end on desktop), newest on top, 3 at most, each with close. `role="status"` for info, `role="alert"` for errors (SC 4.1.3). Never over the focused element (SC 2.4.11) or a sticky main action such as the pay bar: lift above it.
- Undo beats "Are you sure?" for reversible actions: "الحجز في الأرشيف" with "تراجع". An undo toast may leave after 10s only when the same undo lives elsewhere (archive, history).

## Layout stability

CLS under 0.1: images and placeholders carry `width` and `height` or `aspect-ratio`, dynamic slots reserve `min-height`.

## Celebration

Only for a meaningful first (first booking, setup done): under 2s, through the signature element, dismissible, a still version under reduced motion. Never on every save, never a second flourish beside the signature.
