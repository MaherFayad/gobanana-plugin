# GoBanana reply and cards

**Every reply that shows work** (roughs, drafts, the look, the intake): the work, one line per item, then the ask, nothing else: no rules, no process, no checks that passed. **The ask:** with a question tool (AskUserQuestion in Claude Code and Cowork, or any tool that shows choices), every question goes through it, never as text: short options, the recommended first, marked "(Recommended)". No such tool: the last line alone, starting "Needed from you:". Just go, never ask or a subagent: no question.

Show each rough's screenshot in the chat first (when there are roughs: the Concept door, or when asked), then the board once, then the directions as short cards of equal weight: one card per direction, the number the user asked for (default 6; the Concept door shows one line per concept instead, playbook `gobanana-explore/concept-door`).

## Open the board

`open_canvas` with the `canvasId`; never count on it showing (Cowork shows nothing). Always give the web link: "Open the board here: <webUrl>".

- A video or GIF reference: say once that the web board plays it (hover, or tap its Video badge), and whether you saw its motion in gb-frames sheets or one still frame.
- `share: true` on `open_canvas` only when the user asks to share the board; give its `shareUrl` and say anyone with the link can view it.

## Just references: the reply, in this order

Numbers, not adjectives. No cards, no Worth questioning, no "Which one should I finish?".

1. The board link.
2. One line: mode and assumptions.
3. One line of counts by cluster ("18 references: 9 category, 6 adjacent, 3 outliers.").
4. What most of the space does, in 1 or 2 sentences ("12 of 18 put a date strip above a doctor list; 2 book from a map.").
5. The 4 to 6 strongest references, one line each: `[title](sourceUrl) (site)`, with `, video` or `, GIF` after the site when it is one, then what to steal in one line.
6. Removed, in one line: the count and why ("Removed 9: 4 UI kit sales, 3 web dashboards, 2 off topic.").
7. Gaps, in one line, when there are any.
8. Next steps, in one line: explore directions on this board (gobanana-explore), Frankenstein it (gobanana-frankenstein), palette with WCAG checks (gobanana-palette).

## Directions: the reply, in this order

1. The board link.
2. One line: mode, platform, page, wildness; a static kind also names the deliverable and its size ("3 slides, 1920x1080 each").
3. The assumptions line, if any ("Assumed: ...").
4. The Space line: counts and the rut ("Space: 16 references (8 category, 5 adjacent, 3 outliers); most checkouts share a fare card over a white sheet with a blue pay button.").
5. Worth questioning: up to 5 one-line items.
6. The direction cards: Ship first, then Stretch, then Wild.
7. The ask, always: **"Which one should I finish?"** (multi-select: "All", then the recommended card) and "Did any direction hit? (love, ok, miss)"; as text: "Needed from you: Which one should I finish? (card numbers, or all) Did any direction hit? (love, ok, miss)". Several numbers or "all": finish them all in one pass (playbook `gobanana-draft`, Every pick at once). A subagent, where nobody can answer, ends with its pick and one line why instead.

## The card

Fill this shape with the direction's own words.

> **<n>. <direction title>** (<Ship | Stretch | Wild | Subtract>)
> Strategy: <how the user gets the job done this way>; keeps <the must-keeps>.
> Idea: on this <page>, <something this product has> becomes <the structure the idea lends>.
> Mechanic: <what it does on the screen>; live: <what it answers as the user acts or the data changes>.
> Skeleton: <dominant element and where it sits, the zones, how you move, where the main action lives>.
> Hero: [<title>](sourceUrl) (<site>): <its look in plain words: ground, palette, type class, imagery>; taken: <its structure and look>, never its marks or copy.
> Moment: <the rare moment, under 2 seconds>.
> Risk: <the honest risk>.
> Refs: [<title>](sourceUrl) (<site>); art: [<title>](sourceUrl) (<site>) becomes <the UI part>

- Every reference is written exactly as `[title](sourceUrl) (site)`.
- No two cards share a skeleton line.
- The `wild: true` direction adds ", wild card" in its brackets, and its Skeleton line says the layout follows the idea, not the hero.
- A static kind's card drops Mechanic and Moment; Skeleton is the artboard's composition.
- A winning challenger reads "(Stretch, challenger)". The card that took a raise adds its `RAISE from` line. The subtract card says what it removes in its Mechanic line (a static kind: its Skeleton line).
- Never name a preset style (Vega, Nova, Maia, Lyra, Mira).
- No prose paragraphs; the full spec is on the board.
