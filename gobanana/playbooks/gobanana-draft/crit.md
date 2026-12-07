Reference, load on demand: the critic panel on every draft before it is shown and on every Finished round; a review the user asked for, of a draft or a built page (playbook `gobanana-draft/core`, section 6), and a reviewer's crit.

# The critic panel

Once per draft, after its measure run and fix passes, before `add_to_canvas` and before it is shown. The thread that can start subagents runs it (a `gb-builder` cannot: the main thread runs it when the builders return).

- **Two critics per draft,** every draft's critics in one message: fresh subagents with no transcript. Each gets only the absolute path of the draft's `fidelity.jpg` (the draft and its parts beside their refs) and the prompt below; never the builder's notes or scores, the tokens, the brief or who built it.

```text
You see this work for the first time. Open the image at <path>: top row, a new screen (left) and its reference; below, its parts beside theirs. Score the top row, left against right, 0 to 100, on each axis: layout, light and depth, colour, type and materials, density. 100 means nobody could tell which one is the reference. No overall score. Then one line "Weakest: <axis> in <region>: <what is wrong, the fix to the left screen, with numbers>" and at most 2 more gaps written the same way. Per part row: "<part>: recognisable" or "<part>: dissolved".
```

- **A landing page** adds to the prompt: "Also open <path of full-1440>: one gap names its weakest section below the first screen."
- **One number per axis, never one overall number:** the median per axis. Two critics more than 10 apart on an axis: one more critic for that draft, then the median of 3. Motion is not on a still: write "motion: not scored".
- **The fix pass:** the lowest median, in the region the critics named, on the weakest screen (a landing page: the full page or 390). Under the bar (80 on every axis; Finished mode: the ledger's bar), read on the calibrated median (the median plus get_canvas `calibration.offset`): one fix pass on that axis in that region, then the finished-page runs of core section 5 once (a static kind: every FAIL too, in this one pass even at the bar); never a second panel on this draft (Finished mode: one panel per round). A wild card's layout comes from its skeleton: its fix pass takes the lowest axis but layout. A part both critics call dissolved only breaks a tie.
- **A way back:** copy the draft and its measure files before the fix pass. A rerun is worse only on more FAIL ids (gb-measure, gb-lint or gb-fidelity); a lower gb-fidelity score alone never reverts it, and a floor fix is never reverted. Worse: place the copy with the pass's floor fixes, once per draft, said in its build note ("Fix pass reverted: FAILs 2 to 4").
- **Every axis at the bar on the first look:** before you stop, look yourself at the `full-*` shots at full size, below the first screen, and at the hero's small details (labels, icons, chart marks); fix what you find, and write what you checked, even when it found nothing.
- **Copy and finish,** fixed in the fix pass whatever the scores: lines that contradict across the states and times shown (a cut-off, empty, error: "Arrives today" and "Order by 2pm for tomorrow" at 3pm); builder notes, process labels, grid numbers, legends or bracketed placeholders on the art ("Half step:", "Tile one. Lemon."); places, dates, tracks and figures outside the brief's market and city (a Saudi bank never says Dubai; a Riyadh club's tracks lie near Riyadh or are labelled as trips); a chart that disagrees with its status labels.
- **Your own score,** or the builder's, is logged beside the medians and never decides. No Agent tool or a refused spawn (claude.ai, Cowork): one pass, you score it yourself with the same prompt, every number marked "self-scored".
- **Measured or eyeballed:** a number a command printed in this pass is measured; a number a model judged (every panel score) is eyeballed; a check that did not run is "not measured". Label every number you report this way. Build `note`: "Panel, eyeballed, median of 2: layout 88, colour 79, ...". `measure` (core section 7) adds `scores` (each axis median as `{ "value": 81, "label": "eyeballed" }` under `layout`, `light`, `colour`, `type`, `density`), `criticMedian` (the lowest, eyeballed), `critics` (how many, measured), `motion` (`{ "label": "not measured" }` on a still) and `colorDelta` (fidelity.json's).
- **Calibration:** get_canvas `calibration.offset` is added to every critic median you report (clamped 0 to 100, raw in brackets). When the user rates a draft ("this is a 60"), save their number minus its `criticMedian`, clamped -50 to +20: `add_to_canvas { canvasId, items: [], calibration: { offset, source: "<their words>" } }`. A `CALIBRATION_NOT_SAVED` reply: add the offset yourself for the rest of the session.

# The critique

**The bar:** `fidelity.jpg` from gb-fidelity and the full shot at 25%. Ask one question first: **would this sit next to its references, the hero first?** Yes, close (one or two visible things keep it below) or not yet. Never pass out of kindness.

Write it in about 800 characters and append it to `studio/crits.md`. In this order:

1. **The look:** each panel axis with the gap you see, gb-fidelity's measured scores beside them ("hero: a photo fills the right half; page: none"). A wordmark, logo, copy, illustration, photo or brand mark of the hero left on the page is a fix.
2. **The whole page:** every region at the hero's level; a region left in a generic default (grey sheet, stock cards, system blue) is a fix.
3. **Job and must-keeps:** each must-keep is there and works; the one action is on the first screen; nothing invented; no picture of the brief's subject on the first screen and no reason given: a note, not a fix.
4. **Run the mechanic** (scroll, tap or swipe it, then look again; a landing page may have none): one that does nothing is a fix.
5. **Fixes:** at most 5, most important first, each concrete with numbers ("the headline is 40px: set it 96px, as the hero"). Name what to cut.

**What a fix never does:** add a feature, a control or a block the job does not need; drop a must-keep; go under the floor of core section 4. At 390 a fix reflows, wraps or crops; it never hides a name or value the 1440 shows.

**Arabic pages** (only when the user asked for Arabic): read it as a native Gulf MSA reader; never ask for diacritics.
