# Draft core: compose it, the hero leading, then apply the business

Budget: about 7 minutes.

## 1. The steps

**Inputs:** `design/gobanana/<slug>/tokens.json` and the rough (`design/gobanana/roughs/<slug>.html`) when explore left them. No tokens: one `reconcile_direction`; write its `tokensFile` to `tokens.json` with one Write, verbatim. `reconcile_direction`'s kept list and room replace the full get_canvas.

**Static kinds** (slides, social posts, logos, brand sheets): playbook `gobanana-draft/static` replaces sections 2 and 3.

## 2. Step 1: compose it, the hero leading

- **See them:** `get_snapshot { canvasId, itemIds: [tokens.heroRef.itemId, each keep], detail: true }` (8 per call). You may download the hero and its images to look at them; they stay local and are never uploaded, placed or committed.
- **Source chrome is not design:** credit bars ("curated by Mobbin"), frames, bezels, backdrops, watermarks; never build them. A hero result with `screen` (video stills too): only that box counts; give gb-fidelity `--hero-crop x,y,w,h --ref-size <imageW>x<imageH>` from it.
- **The hero sets the base,** at the viewport width (390 or 1440): its palette, type, scale, spacing, density, texture, crop and image treatment, matched from the image at full size; and every region no keep owns. `tokens.starterHead` first; the hero's faces, else the closest open faces by width and weight.
- **Each keep lends a part:** at least 2 keeps (all when fewer) lend one part each in the hero's treatment: what its `steal:` note or `part` names (layout, shape, a move), never its whole page, marked `data-gb-part="<part>"`; at most one keep region on a phone first screen.
- **The brief composes the layout:** the job, the must-keeps and the idea decide what goes where.
- **Never a near copy:** no reference's layout taken whole, the hero's included. gb-fidelity FAILs `near-copy` against the hero or any `--refs` keep: recompose it, the brief's content leading. Far from the hero is a `WARN`: the hero guides, playbook `gobanana-draft/taste` grades.
- **The phone:** a status bar row when the hero has one (gb-fidelity warns `no-status-bar`).

## 3. Step 2: apply the business

Text and tap targets under the floor rise to it (section 4). Put in:

- the product's words, names and numbers in the one language, totals that add up;
- every must-keep of the builderBrief, working, in the block that fits it;
- the direction's idea, and its mechanic marked `data-mechanic="scroll|tap|swipe"`, its control `data-mechanic-target` (optional on a landing page; a static line gets none), working for real: a tap changes the state, the total updates;
- 2 to 4 small motions in the hero's character: press states (140ms, `scale(0.97)`), the mechanic's change over 150 to 300ms on `cubic-bezier(0.23, 1, 0.32, 1)` (instant when `tokens.mechanic.motion` is `still`), one entrance, one signature motion from the hero's `motionRef`; all inside `prefers-reduced-motion: no-preference` (playbook `gobanana-draft/motion`; `static`: `gobanana-draft/motion-recipes`);
- the product's own wordmark (none given: a sample name), the subject and its pictures by playbook `gobanana-draft/pictures`. Every logo, brand mark, copy, illustration and photo of the hero is replaced before anything is uploaded.

## 4. The floor: accessibility and honesty, nothing else

- **Contrast (WCAG 2.2 AA):** text 4.5:1, large text and UI parts 3:1.
- **Type:** body 16px or more (Arabic 17px); nothing read under 14px.
- **Targets and focus:** 44px on the phone, 24px at 1440; focus visible; every drag has a keyboard path.
- **Phone:** 16px side margins at 390 (only a full-bleed background or photo runs to the edge); no sideways scroll; the main action not cut off or covered.
- **Pictures:** every `<img>` has `alt`, a size and `loading="lazy"` but the first.
- **One language:** `tokens.primaryLanguage` (English unless the user asked for another), `lang` and `tokens.dir` on `<html>`, no switch. Arabic when asked: playbook `gobanana-draft/content-and-arabic`.
- **Honesty:** never invent licences, certifications, regulators, awards, reviews or customers; a claim not in the brief stays out. A name, fee, price, threshold, area or figure not in CONTEXT.md is a sample: plausible, `data-sample` on its element, listed under To confirm; no placeholder text ("Wordmark", lorem), emoji or empty picture box in the UI.

## 5. Measure once

`<T>`: the plugin's `tools` folder, written out as your skill or packet gives it; every script is already there. `<O>`: `design/gobanana/.checks`. A run refused, no shell or browser: `check_draft`, playbook `gobanana-draft/render-loop`, Blocked or no browser; never rerun, copy, rewrite or route around a refused run, and never pass a hand-rolled score as gb-fidelity's.

Each check is ONE literal command, its own call, paths written out: no variable, `&`, pipe or redirect. `<F>`: the draft's absolute path; `<K>`: tokens.json's; `<hero>`: its `imageUrl` or the downloaded file; `<V>`: `--viewport <size>` when `tokens.viewports` holds one size, else nothing. A size the user asks for (1024) goes in `tokens.viewports` first.

Once, on the finished page (`--subject`: plain words, no quotes or apostrophes; `none`: no picture slot in the hero):

```bash
node "<T>/gb-shoot.mjs" <F> --out <O> --tokens <K> --no-worst <V>
node "<T>/gb-measure.mjs" <F> --lint --tokens <K> --subject "<subject>" <V> --out <O>/<slug>
node "<T>/gb-fidelity.mjs" <F> --hero <hero> --color --refs "<part>=<imageUrl>,..." --tokens <K> <V> --out <O>/<slug>
```

`--refs`: every keep as `<part>=<imageUrl>` (near-copy reads each); no keeps, no `--refs`. App draft with a mechanic: `node "<T>/gb-probe.mjs" <F> <O>/<slug>/probe --tap`; look at its two `tap-*.png` strips; `FAIL mechanic-still`: wire it, kept under reduced motion. **One look and fix pass (60 to 90s):** `view-*` beside `fidelity.jpg`: nothing overlapping, no half-width card beside an empty column, no placeholder text, the subject in every picture slot, the mechanic moving; the main action and the key number on the first screen; section 2's base and keep regions, no reference's page; `--color` says greyer or louder: fix its source first (palette token, overlay, opacity). Fix what fails and the FAILs `side-margin`, `overflow`, `body-size`, `small-text`, `target-size`, `covered-content`, `contrast`, `clipped-text`, `empty-tile`, `placeholder`, `home-indicator` and `mechanic-still` (broken, not style), replace every picture `FAIL copied-art` names and recompose what `near-copy` names; nothing else changes (a landing page: its Checks too). Run the three again, once. Floor FAILs left (`side-margin`, `clipped-text`, `text-overlap`, `target-size`, `small-text`, `contrast`): one more pass on those alone, the three again. **Open FAILs:** then every FAIL still standing goes in `measure.openFails` (gb-measure `failIds` plus `lint-<rule>` ids; gb-fidelity's in `fidelity.fails`) and is named in the reply; the draft is placed with them.

## 6. A review, only when asked

The critic loop (playbook `gobanana-draft/crit`) runs on every draft. A written review only when asked: its critique, then six axes 1 to 5 in `studio/grade.md`: **Taste** (playbook `gobanana-draft/taste`), **Whole page crafted**, **Job and must-keeps**, **Mechanic**, **Type and spacing finish**, **Copy and honesty**. Never one overall grade.

## 7. Place and show

`add_to_canvas { type: "build", imageUrl, url, directionId, measure, fidelity, refsUsed }`: gb-shoot's `<name>/upload-<lang>-<width>.jpg` at the primary viewport (a landing page: two, playbook `gobanana-draft/landing`), via `get_upload_link` and `curl -fsS -T '<file>' -H "content-type: <contentType>" "<uploadUrl>"`; `measure` from the last run's measure.json, `checks` its top level (first run counts; the reply says the last run's); `fidelity`: fidelity.json as is, no free-text check note (gb-fidelity's jpgs and hero-trimmed.png hold the hero: never upload them); `refsUsed`: `[{ part: "hero", itemId }]` plus `{ part, itemId }` per keep. `url` only when the user serves the draft; never ask for a hosted link.
