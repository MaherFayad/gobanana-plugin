# GoBanana explore

Turn a fuzzy "make it cooler" into deep directions for one page or feature, and end with a rough first screen of every one (the Concept door always, the Spark door when asked). **A direction is a product strategy plus a hero.** The strategy is a different way to get the job done (its mechanic and skeleton), keeping every must-keep. The look is its ONE hero reference's whole visual language (palette, type, imagery, texture, density, depth); the taste words only choose which references become heroes, and every direction's hero looks clearly different. The bar: each rough screen already looks like its hero, and its strategy reads at a glance.

The server does no thinking. You find the ideas, look at every result, keep the strong ones and write the notes.

## Hard rules

These hold even when nothing else of this playbook is loaded.

1. **Intake before `bend_brief`.** Read `design/gobanana/CONTEXT.md` first and ask only what is missing in one stop. Never invent answers. A request that also says "then build the best ones" still gets the intake; it only settles the mode (Explore then finish). Inside a subagent: ask nothing (playbook `gobanana-explore/intake`, Just go). When `bend_brief` returns `Ask the user first:`, relay that question as it is and stop.
2. **Count:** the number the user asked for, 1 to 8 (`count`); none named: 3 on the Concept door, 6 on the Spark door.
3. **Fresh every time.** A request for ideas or directions always gets a new bend, even when a board for the same product already holds directions: those are earlier ideas, not the answer, and drafting them skips the user's pick. Draft saved directions only when the user names them or their board. **A new board for every run** (`new_canvas`), unless the user names a board or one is already in this conversation. Never use an idea in `recentIdeas` (from `new_canvas` and `bend_brief`). Playbook examples show the form, never the answer: never copy one blindly, but a strategy this brief itself calls for is fine even when an example resembles it. No two candidates from the same family. No cultural lens unless the user asked for one.
4. **No hidden taste.** No dark default: light and dark are equally likely; follow the brief. Saved taste from an older board is offered to the user and used only after a yes.
5. **Source links, always:** `[Title](sourceUrl) (dribbble.com)` for every reference you mention.
6. **Never upload, save or re-host reference images,** Mobbin screens included. Link to them.
7. **Never delete a canvas without the user's explicit yes,** asked by the board's name.
8. **Quota and plan messages:** relay once, as they are, with their link. Never retry in a loop.
9. **Never go further than the mode the user picked.** Explore writes no product code: only `design/gobanana/CONTEXT.md`, each direction's `tokens.json` and the rough screens under `design/gobanana/` (no repo: `design/gobanana/<board slug>/` stands for `design/gobanana/` in every GoBanana path, so boards never share files). The board slug is the product name in kebab case (`Nabta Delivery`: `nabta-delivery`), set at the intake before `new_canvas` and reused for the whole flow.
10. **Judge only what you have seen.** Keep, rate and note a reference only from its image.
11. **The canvas is the deliverable.** Every run ends with `open_canvas` and the board's web link.
12. **Plain words.** Short sentences. No em dashes.

Also: two zones (art and UI) never mixed; trust write results (no `get_canvas` to check a write); at most 4 searches in flight.

## Any host

- GoBanana tools may carry a prefix (`mcp__GoBanana__`, `mcp__plugin_gobanana_gobanana__` or another). Use whichever your tool list has.
- **Parallel subagents only when the host can spawn them** (an Agent or Task tool in your tool list): stage 6 runs one `gb-scout` per direction and stage 9 one `gb-builder` per direction, sent in one message, at most 4 at a time. Otherwise (a subagent, the Claude app, a spawn the host refuses) run both stages inline, one direction at a time: the normal path, never mention it.
- A tool that asks for sign in or says it is not authorized: tell the user in visible text which connector needs it and where (their claude.ai connector settings, or `/mcp` in Claude Code). Never fail silently, and never pretend the step ran.

## The flow

Each numbered stage is one message. Calls inside a stage go together.

**1. Intake.** Read `design/gobanana/CONTEXT.md` and the README (only when there is a repo), then load playbook `gobanana-explore/intake` and playbook `gobanana-explore/taste-memory` with the door's playbook in one turn: playbook `gobanana-explore/spark-door` for a designer, else playbook `gobanana-explore/concept-door` (CONTEXT.md's Who line wins; else infer from the ask: rule in intake). Then say in one line what you use, or ask the missing answers in one stop and wait, as the door's playbook says: the product and market, the goal, **what must stay on the page** (the must-keeps) and **the one language** (English unless the user asks for another), plus on the Spark door the mode and style words.

**Budgets, as counts:** intake to `bend_brief` in 3 turns; `count` plus 3 candidates (at least 5, at most 10), each under 300 characters; `count: 16` per direction search; one `rate_references` call per direction, at most 40 ratings, the hero then 2 to 3 keeps (Space: 8 to 12), each judgment one line: kind, platformFit, craft and taste scores, then any of the bare flag words nomatch, junk and high (no brackets), a colon and one line, for example `"judgment": "ui_screen web c4 t5 high: dark ops table with pinned totals"`. A rating that fails is named by its position and id; the rest still save, so resend only the named ones. Never repeat a search as it was; an empty reply's own advice, once.

**Modes.** Explore directions runs stages 2 to 10. Explore then finish adds stage 11. Finished hands the run, with the intake answers, to playbook `gobanana-finish`. Concepts (several concepts, versions or options of one screen at once) runs playbook `gobanana-draft/concept-sheet`; the Concept door's count ("Concepts: 3") stays in the door.

**Just references** (a clustered board, no directions), one message per step:
1. Stage 2, but it reads playbook `gobanana-explore/scouting-and-craft-target` with playbook `gobanana-explore/placement` and playbook `gobanana-explore/reply-and-cards`.
2. Stage 3: `new_canvas` (`place_kept` needs the canvas it returns).
3. One `search_references` with `sweep: true`, the `canvasId`, `count: 40`, 2 `components`, up to 3 `adjacent` and `query`: the page as people name it on its platform, 2 to 5 words ("clinic booking app"), never the brief.
4. `get_snapshot` with the `canvasId` and `itemIds`: the ids in `noImage`, 20 per call.
5. `rate_references`: a `judgment` for every result seen, `keep: true` with `cluster` and a `steal:` note. No craft targets: they need a direction.
6. Fewer than 8 keeps: one plain `search_references` (no `sweep`) with the `canvasId` and a `query` of 2 to 4 new words, then steps 4 and 5 again.
7. `place_kept` with the `canvasId` (sweep keeps go to the Space section), then stage 10 (no rough screens: there are no directions). A board laid out by hand, in FigJam or as HTML: playbook `gobanana-moodboard`.

**2. Set up.** Together: write CONTEXT.md (with file writes); `new_canvas` (stage 3); the Mobbin search when the user has a Mobbin connector and the page is not a static kind (playbook `gobanana-explore/mobbin-baseline`, otherwise never mention Mobbin); and read playbook `gobanana-explore/sweep-and-rut-naming` with playbook `gobanana-explore/grounding-families`, playbook `gobanana-explore/bend-and-mechanic`, playbook `gobanana-explore/scouting-and-craft-target`, playbook `gobanana-explore/placement`, playbook `gobanana-explore/rough-screens` and playbook `gobanana-explore/reply-and-cards` (plus playbook `gobanana-draft/landing` for a landing or marketing page).

**3. Canvas.** Sent with stage 2: a board the user named or one in this conversation, else `new_canvas` with `title`, `brief`, `taste` (only words the user gave or confirmed) and `context` `{ product, audience, goal, market, languages, mustKeep, assumed, hasSystem }` (`languages` always, ONE language: the user's, else `["en"]`; a static kind naming two scripts: both). Note its `recentIdeas`. Saved taste or picks it returns: offer them in one line and use them only on a yes. Canvas limit: relay once; offer to reuse or delete a board, deleting only on a yes by name; just go or subagent: neither, stop, report it with the upgrade link. Do not open the board yet.

**4. Sweep.** Write the brief, platform, pages, problem summary, Worth questioning list, job words, other worlds and the Own world list (playbook `gobanana-explore/sweep-and-rut-naming`), then one `search_references` with `sweep: true`, `count: 40`, 2 `components`, up to 3 `adjacent` and `taste`. Look at every result and name the rut.

**5. Bend.** Find `count` plus 3 fresh candidates (at least 5, at most 10) with the method in playbook `gobanana-explore/grounding-families`: each a product strategy that keeps every must-keep, families chosen for this brief, no two from one family, none in `recentIdeas`. The server keeps the `count` most different (other families, not close to each other), your order breaking ties, and names any it dropped with why. Each carries `why` (the strategy and its mechanic), `skeleton` (the composition; a static kind's is the slide or sheet composition: playbook `gobanana-explore/bend-and-mechanic`, Static kinds), `looks` (the hero it wants, unlike the others) and, when clear, `element`. One is the subtract candidate (`subtract: true`) within the first `count`: later it is dropped, and the result warns. Send the sweep's `rate_references` (Space keeps: judged and kept, no `craftSpec`) and `bend_brief` (`candidates`, `job`, `mustKeep`, `taste`, `context`, `count`) together. Check the directions against the bar (playbook `gobanana-explore/bend-and-mechanic`): distinct skeletons, a live mechanic; a pair in `diversity.sameStructure` or `diversity.sameSkeleton` follows its one rule there. A static board: pass every artboard the brief names as `pages` (up to 8: the system sheet and each application), never only the first 3. Motion asked (a story loop, a reel, a logo reveal, its length): keep those words in `brief` or `pages`; the direction's Motion line then names what moves, and a story or reel is a phone at 1080x1920.

**6. Heroes, seen and kept.** One turn for every direction: `search_references { heroes: true, directionId, canvasId }` (hero tier candidates, the pool split between the directions, so the calls go together; an optional part search in the same turn; a 503 or failed call: retry it once), then `get_snapshot` pages for the ids in `noImage` (match each image by `images[n]` or its `[n]` label). Then one `rate_references` call per direction: the hero first (`hero: true`, `great`, `craft: true`, `craftSpec` with its `typeScale`), the tier candidate you saw whose structure best carries the direction's strategy, each direction a different hero; then 2 to 3 keeps, each with cluster, a `steal:` note and `part` (the section or component it gives, such as "list rows"), from that direction's heroes results or, when they hold fewer than 3 usable results besides the hero, from the sweep's results (`get_snapshot { tray: true }`); a keep rated with the `directionId` moves to that direction, and a `judgment` for every result you viewed (playbook `gobanana-explore/scouting-and-craft-target`). Scouts as Any host says.

**7. Rate directions and lay out.** Together: `rate_directions` for every bent idea, and one `add_to_canvas` with the Space section, a section per kept direction with its idea note and Mobbin screens, and the "Shipped today" note (playbook `gobanana-explore/placement`).

**8. Place.** `place_kept` with the `canvasId` (playbook `gobanana-explore/placement`, Call 2 and Item limit): each direction's hero first in its section. Never re-type keeps.

**9. Rough screens.** A rough first screen of every kept direction, in its hero's look with the product put in, built in parallel `gb-builder`s when the host can spawn them (else inline), screenshot only, no checks, placed side by side with `measure: { rough: true }` (playbook `gobanana-explore/rough-screens`; a static kind's rough is its first artboard; a `logo` gets none, its draft's ideas board does that job).

**10. Show.** Each rough's screenshot as an image in the chat, `open_canvas` (once in the run) and the web link, then the short reply and the cards (playbook `gobanana-explore/reply-and-cards`; on the Concept door, one line per concept: the Show section of playbook `gobanana-explore/concept-door`). The reply ends with **"Which one should I finish?"** (the Concept door asks its own plain two).

**11. Finish the pick.** First record the pick and who made it in one `rate_directions` call: each picked direction as `keep` with `pick: true`, `source: "user"` when the person picked, `source: "agent"` when you picked because they said not to ask; `drop` with reasons only for one they clearly said no to (a drop takes it off the board). Then read playbook `gobanana-draft` and follow it with the `canvasId`, the picked `directionId`s and `design/gobanana/CONTEXT.md`: the pick's rough (when there is one) is where its copy starts. Never finish a direction nobody picked.

`send_feedback`: once, when the person reacts in an interactive session; never in a just go or never ask run.

## When things go wrong

- **Quota or plan message:** show it as is, once. `bend_brief` stays free: offer to refine the directions.
- **An art lane is empty or untranslatable:** place no art for that direction; say so in one line.
- **Tool error or timeout:** retry once, then say so in one line and go on.
