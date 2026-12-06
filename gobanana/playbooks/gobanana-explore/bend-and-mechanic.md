# GoBanana bend and mechanic

A direction is a **product strategy** plus a **hero**. The strategy is a different way to get the job done, keeping every must-keep, with its mechanic: how the page is organised and navigated (at wildness 3 and up, the whole layout). The look is its hero's (playbook `gobanana-explore/scouting-and-craft-target`). Directions differ in strategy and skeleton, never only in ornament.

## The call

`bend_brief` with `brief`, `wildness`, `platform`, `pages`, `job` (the job words), `candidates` (from the grounding-families playbook), `canvasId`, `taste` (only words the user gave or confirmed; none under "just go"), `context` (on a reused board, or when it changed), `mustKeep` (the intake's must-keeps first, then the problem summary and the Mobbin baseline: "clear total", "one primary action", "step indicator") and `count`. Send it in the same message as the sweep's `rate_references` call.

- **`lens` only when the user asked for a cultural or style lens.** The result may list suggested lenses as data; never pick one yourself.
- **`moves` only when asked.**

If it answers `Ask the user first:`, relay that question and stop. Never fill fields to get past it. Under "just go": list the gaps you filled in `context.assumed`.

Each direction returns a `title`, a `mechanic` `{ element, how }`, a `skeleton`, a `spec`, `artQueries`, a `source`, `wild` (true on exactly one, with a reason) and a `language` (words to find the hero by; the hero's own look wins). The result adds `diversity` (with `pairsBelow4`, `sameStructure` and `sameSkeleton`), `recentIdeas`, `droppedAsRecent`, `workKinds` and `tasteConflicts`.

## Read the result before you go on

- **The one duplicate rule:** a pair in `diversity.sameStructure` or `diversity.sameSkeleton` is one idea twice. Keep the stronger; give the other a different skeleton (another dominant element, another way to move) in the one extra bend, or drop it as `duplicate_idea` once that bend is spent.
- **The wild card** (`wild: true`): keep it unless it breaks the job or a must-keep; it wins a duplicate pair. Its hero may come from another industry, on purpose. It keeps its hero's look (palette, type, depth, imagery) but takes its layout from its own skeleton, not the hero's; the same floor checks and fix pass as the rest. The subtract candidate is never the wild card.
- **`recentIdeas` and "Do not reuse these ideas":** none of them comes back, in any wording. `droppedAsRecent` lists what the server removed; replace a flagged one with a fresh candidate. A "Close to a recent idea" line: reword it, or say how it differs.
- **A mechanic that reads like a template** (the same verb on every direction, "as the tabs"): your `why` was too vague. Rewrite it as what happens on the screen and bend once more.

At most one extra bend; then pick from both rolls, never a third bend.

## Wildness

- **1 to 5:** 1 Fresh, 2 Bold, 3 Weird (default), 4 Wild, 5 Bananas. "A bit fresher" is 1 or 2, "push this" or "go wild" 4, "bananas" 5.
- **Wildness 3 and up, or any candidate with a skeleton:** the direction owns its layout. The skeleton is the page; the idea lives in how it is organised, not in one strip.
- **Work screens (dashboard, inbox, queue, console, checkout) at wildness 1 or 2:** the known layout stays. The idea lives on one working part (`queue`, `item-card`, `status`, `preview`, `filter`, `total`, `progress`) and the rest stays in the flat form of the user's material.
- **Static kinds** (pageType `slide`, `social_post`, `logo`, `brand_identity`): each candidate describes the deliverable, not a page. `skeleton`: the artboard's composition ("a 3 slide deck: full-bleed number on the left, the claim on a 12 column grid"); `why`: the idea the sheet shows. No live mechanic, rare moment, tap, scroll or swipe; the bar's mechanic line does not apply.
- **Canvas pages** (board, editor, whiteboard, map, studio): keep space to work in, a tool rail, zoom, and a keyboard path for every drag. The idea may be the canvas itself: how frames group, how you move, where the inspector sits.

## Pick the directions

Keep the `count`. Fewer pass the bar: bend once more with new candidates.

- **The mechanic is live:** it answers something the user does or something true right now (it recounts as an item is added, shows today's real queue, follows the step they are on). A mechanic that only plays on load is decoration.
- **It never breaks the job or a must keep.**
- **One rare moment** per direction: where the idea plays once, under 2 seconds (a first success, an empty state, the first run), with a still version.
- **One is the subtract direction:** the same job with the Worth questioning items applied and nothing added. Send it as one candidate with `subtract: true`, at or before position `count` in your list: it keeps its place and pushes out nothing earlier, so one sent later is lost. Only ideas from the user's own words go before it; when they fill every slot, leave it out. Its card says what it removes.
- **Different heroes:** each direction's `looks` asks for a clearly different hero (ground, palette, type class, imagery), from the user's taste words or the direction's own. Light and dark are equally likely; never a default.
- **Use the server's language as given;** a sharper title is fine, keep the `directionId`.

## The bar

A direction passes when it gets the job done with every must-keep, can match the craft of its hero, and its strategy is visible at a glance. Drop it when:

- it has no concrete UI move for this page on this platform;
- it only restyles the Mobbin baseline, or lands in the rut or its predictable opposite;
- it pairs with another in `diversity.pairsBelow4` (keep the stronger, drop the other as `duplicate_idea`), or breaks the one duplicate rule;
- it breaks or slows the job, or drops a must-keep;
- its idea sentence fails the competitor test (playbook `gobanana-explore/grounding-families`): rework the sentence once, else drop it (`off_brief`);
- its mechanic is not live.

## Challengers and raises

Only with a lens the user asked for does `bend_brief` add challengers. Judge each: would this audience know it by heart, and does the page still read at a glance? **Wins** and **competitive** join the pick ("Stretch, challenger"). A **declined** one is not searched or shown; write its one missing discipline into the closest kept direction as `RAISE from <challenger title>: <the discipline, applied>`.

## Rate the directions

After the searches and before placing, one `rate_directions` call with every idea from every bend: `keep` with `strong_salvage` or `great_refs`, or `drop` with `reasons` (`no_ui_path`, `no_usable_refs`, `off_brief`, `duplicate_idea`, `too_literal`; a declined challenger is `off_brief`). Every run, even a thin one. Dropped directions leave the canvas. In the reply, dropped ideas are counts and reasons only, never named.
