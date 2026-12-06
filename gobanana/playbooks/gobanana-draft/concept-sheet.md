Reference, load on demand: the user asks for several concepts or versions of one screen at once.

# Concept sheet: several concepts of one screen at once

Use it when the user asks for several concepts, versions or options of one page or screen at once ("8 concepts for the project page", "same real data", "show me options") before a direction is picked. The bar is N concepts that each could ship, not one template in N skins.

## Rules that never bend

- **Count:** the number of directions the user asked for, 1 to 8 (`count`); none named, 4. More than 8: say 8 is the most that stay different, and offer a second round.
- **One concept, one direction:** each comes from a `bend_brief` direction with its own mechanic and its own skeleton (each candidate sent with `why` and `skeleton`): where the dominant element sits, how many columns or zones, how you move, where the action lives. A different ornament or colour on the same skeleton is the same concept: rebuild it. A non empty `diversity.sameSkeleton` means rework those candidates before any build; after placing, step 8 checks `sameness`.
- **Each concept takes its own hero's look:** the taste words choose a clearly different hero per concept, and the hero sets ground, palette, type and density (`reconcile_direction`). Light and dark are equally likely; never a default.
- **One content file for all:** the real data is turned into product content once (step 4) and every concept reads it. Never commands, flags, hashes or raw log lines as copy; never dialect (playbook `gobanana-draft/content-and-arabic`).
- **Live HTML and the board:** the gallery is the live deliverable; every concept's screenshot also goes on the board beside its direction, and the report ends with the board link.
- **Every concept is checked** before the gallery is shown: shots, measure and lint per concept, sameness across all. A concept that cannot be fixed in 2 rounds is left out and named.
- **States:** each concept has its default, `?data=worst`, `?state=empty` and `?state=error` in the page's language. The other states come with the full draft of the pick.

## Speed

Fast because the shared work is done once and the builds run side by side; never because a check is skipped.
- Skip the rough screens and the "Which one should I finish?" stop: the user already asked for the concepts.
- `reconcile_direction` for every concept in one turn.
- Claude Code: one `gb-builder` per concept in one message, at most 3 in flight, each with its slug, tokens, the content file and its row of the concept table. One agent alone: build them one after another in one file each, then check them (step 7).

## Steps

1. **Intake** (gobanana-explore stage 1). Taste words are never filled for the user: without them, ask; under "just go", pass none and let each direction bring its own style words.
2. **Board and bend.** `new_canvas` (a board only when the user named one), then one `search_references` sweep (`sweep: true`, `count: 40`); `bend_brief` with `count: N`, N plus 3 fresh candidates (each with `why` and `skeleton`; none from `recentIdeas`, no playbook example copied blindly, no two from one family, no lens unless asked: playbook `gobanana-explore/grounding-families`) and `mustKeep`. Check each direction against the bar in playbook `gobanana-explore/bend-and-mechanic`.
3. **References.** In one turn, `search_references { heroes: true, directionId }` per direction; in the next, one direction search each (`count: 12`) for the part references; see them all (`get_snapshot` `tray: true`); `rate_references` per direction with its hero first (`hero: true`, `craft: true`: the curated candidate whose structure best carries the concept, never a presentation or a web result, a different one per concept), `place_kept`.
4. **Content once.** Write `design/gobanana/<page>/content.json`: every record the screen shows, in the one language, in the product's own nouns (playbook `gobanana-draft/content-and-arabic`, Real data from logs and tools), plus a `worst` set (longest names, biggest counts, an empty list, a failure). Every concept reads this file; no concept writes its own copy.
5. **Concept table,** before any code, in the reply and in `design/gobanana/<page>/concepts.md`:

   | # | Name | Mechanic | Skeleton | Hero and its look | Type pair | Signature |
   | --- | --- | --- | --- | --- | --- | --- |
   | 1 | <name> | <what it does on the screen> | <dominant element, zones, how you move> | <the hero's link; ground and palette> | <display, text> | <where the idea is most visible> |

   No two rows share a mechanic or a skeleton; fix the table before building.
6. **Build** each concept as one screen into `drafts/<page>/<slug>.html` (or the target the user named, playbook `gobanana-draft/output-targets`), from its tokens and the content file, by the two steps of playbook `gobanana-draft/core` (sections 2 and 3), each from its own hero.
7. **Check,** each run ONE literal command (core section 5), all sent together (`<D>`: the absolute path of `drafts/<page>`): gb-shoot once for every concept, gb-measure and gb-fidelity once per concept (playbook `gobanana-draft/render-loop` for how to read each):

   ```bash
   node "<T>/gb-shoot.mjs" <D>/<slug-1>.html <D>/<slug-2>.html --out <O>/sheet-r1 --states empty,error
   node "<T>/gb-measure.mjs" <D>/<slug>.html --lint --tokens <its tokens.json> --out <O>/sheet-r1/<slug>
   node "<T>/gb-fidelity.mjs" <D>/<slug>.html --hero <its tokens.heroRef.imageUrl> --tokens <its tokens.json> --out <O>/sheet-r1/<slug>
   ```

   Look at every concept's `fidelity.jpg` (local only, never uploaded) and `view-*` shots, then read the numbers. FAILs go in `openFails`.
8. **Place** each concept's default screenshot on the board beside its direction (playbook `gobanana-draft/output-targets`, On the board) as a full draft, with `measure`, `fidelity` (its fidelity.json as is) and `refsUsed` (its hero and every keep it used), then `get_canvas { canvasId, summary: true }`: `sameness` level `same` or `closest` at 0.75 or more: keep the concept whose mechanic is stronger and rebuild the other from a different skeleton row, once; then `open_canvas`.
9. **Show** one gallery: an HTML artifact (or `drafts/<page>/index.html`) with one tab per concept and the state switch (default, worst case, empty, error) feeding an iframe, each tab naming its mechanic and signature in one line. Then the report: the gallery link and the board link, the concept table, per concept the FAIL and WARN counts with reasons, the sameness line and its closest pair, the concepts left out and why, and every hero with its source link. Last line: "Which ones should I take further? I can draft one in full with every state, or mix the mechanic of one with the look of another."

## When things go wrong

- No browser: build, run gb-lint, mark every visual item "not checked" (`check_draft` when you have it: playbook `gobanana-draft/render-loop`).
- The user asks for more concepts than directions that stay different: show the ones that pass and say why the rest were left out.
- The user names one concept to keep: read playbook `gobanana-draft` and draft it in full from step 3, reusing its tokens and the content file.
