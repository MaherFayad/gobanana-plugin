Reference, load on demand: the critic loop on every draft before it is shown and on every Finished round; a review the user asked for, of a draft or a built page (playbook `gobanana-draft/core`, section 6), and a reviewer's crit. The bar is playbook `gobanana-draft/taste`, never likeness to a reference.

# The critic loop

Once per draft, after its measure run and fix passes, before `add_to_canvas` and before it is shown. The thread that can start subagents runs it (a `gb-builder` cannot: the main thread runs it when the builders return). Every draft's critics go in one message.

1. **Cut first:** remove what adds nothing: at least every decorative glow, orb or blob, every label that repeats its heading, every container that only wraps one thing. Then gb-shoot and gb-measure again (core section 5); a cut that breaks a must-keep, the mechanic or the main action goes back.
2. **Round 1:** a fresh critic, a subagent with no transcript. It gets only the absolute paths of the draft's `view-*` shots (a landing page also `full-1440`), one line "<page kind>: <product> for <audience> in <market>" from CONTEXT.md and tokens.json, the prompt below and playbook `gobanana-draft/taste` pasted whole under it. Never the hero or any reference, `fidelity.jpg`, the code, the tokens, the builder's notes, an earlier critique, a score or the stop rule.

```text
You see this work for the first time. It is for: <product line>. Open <paths>. Judge it on its own merits by the rubric below; there is no reference to match. Judge how well it executes its own style, not which style it is. 1. Name its aesthetic in 3 to 6 words. 2. In 2 lines, how a top studio would execute that aesthetic for this product. 3. Each "What to look at" item 1 to 5 with one line of evidence. 4. Every AI look item you see, with where. 5. The 3 biggest gaps, worst first: "<axis or item> in <region>: <what is wrong>; fix: <the change, with numbers>". 6. "Score: N/10" by the rubric's kind, weights and caps.
```

3. **Fix the 3 gaps** in the one language, by the rubric; an AI look item the brief or the user's chosen style calls for stays, with "kept: <item>, <why>" in the note. Then core section 5's three runs once; a new floor FAIL is fixed before round 2.
4. **Round 2,** only when round 1 scored under 9/10: a new fresh critic, the same prompt, the new shots. Then stop: never a third round or a fix after it. Its gaps go in the build note ("Open gaps: ...") and the reply.

- **The measure floor stays:** gb-measure FAILs (AA contrast, sizes, collisions) and gb-fidelity's `near-copy` and `copied-art` are FAILs whatever the score. gb-fidelity's look scores are information, never a gap.
- **A way back:** copy the draft and its measure files before each fix. A rerun is worse only on more FAIL ids (gb-measure, gb-lint or gb-fidelity); a lower gb-fidelity score alone never reverts it, and a floor fix is never reverted. Worse: place the copy with the floor fixes, once per draft, said in its build note ("Fix reverted: FAILs 2 to 4"). A static kind: every FAIL too, in each fix, even at 9.
- **Copy and finish,** fixed in the first fix whatever the critic says: lines that contradict across the states shown ("Arrives today" and "Order by 2pm for tomorrow" at 3pm); builder notes, process labels, grid numbers or bracketed placeholders on the art; places, dates and figures outside the brief's market (a Saudi bank never says Dubai); a chart that disagrees with its status labels.
- **No subagent tool** or a refused spawn (claude.ai, Cowork): each round is a separate pass. Put the code, the references and your notes out of mind, open only the shots, answer the same prompt, and mark the score "self-scored".
- **Measured or eyeballed:** a number a command printed is measured; a critic's score is eyeballed; a check that did not run is "not measured". Build `note`: "Critic, eyeballed: round 1 6/10, round 2 8/10. Open gaps: ...". `measure` (core section 7) adds `scores`: `criticMedian` (the last score times 10, `{ "value": 80, "label": "eyeballed" }`) and `critics` (the rounds run, measured).
- **Calibration:** get_canvas `calibration.offset` is added to every critic score you report, read as score times 10 (clamped 0 to 100, raw in brackets). When the user rates a draft ("this is a 60"), save their number minus its `criticMedian`, clamped -50 to +20: `add_to_canvas { canvasId, items: [], calibration: { offset, source: "<their words>" } }`. A `CALIBRATION_NOT_SAVED` reply: add the offset yourself for the rest of the session.

# The critique

**The bar:** playbook `gobanana-draft/taste`, on the `view-*` and `full-*` shots. Ask one question first: **would a top studio ship this for this product?** Yes, close (one or two visible things keep it below) or not yet. Never pass out of kindness, and never grade likeness to the hero or a keep.

Write it in about 800 characters and append it to `studio/crits.md`. In this order:

1. **The look:** the aesthetic in a few words, each rubric axis with the gap you see, and every AI look item. A wordmark, logo, copy, illustration, photo or brand mark of a reference left on the page is a fix.
2. **The whole page:** every region at the same level of craft; a region left in a generic default (grey sheet, stock cards, system blue) is a fix.
3. **Job and must-keeps:** each must-keep is there and works; the one action is on the first screen; nothing invented; no picture of the brief's subject on the first screen and no reason given: a note, not a fix.
4. **Run the mechanic** (scroll, tap or swipe it, then look again; a landing page may have none): one that does nothing is a fix.
5. **Fixes:** at most 5, most important first, each concrete with numbers ("the headline is 40px against 36px body: set it 72px"). Name what to cut.

**What a fix never does:** add a feature, a control or a block the job does not need; drop a must-keep; go under the floor of core section 4. At 390 a fix reflows, wraps or crops; it never hides a name or value the 1440 shows.

**Arabic pages** (only when the user asked for Arabic): read it as a native Gulf MSA reader; never ask for diacritics.
