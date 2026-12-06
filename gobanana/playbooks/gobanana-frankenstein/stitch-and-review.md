# Frankenstein: recipes, stitching and review

## Write the recipe and stitch the pages

A recipe is the list of roles, top to bottom. Start from the page type and drop roles you have no good parts for:

| Platform and page | Recipe |
| --- | --- |
| website, landing | `nav, hero, content, gallery, stats, cta, footer` (`logos`, `testimonial` only for the brief's real proof) |
| website, pricing | `nav, hero, pricing, faq, cta, footer` |
| webapp, dashboard | `sidebar` beside a `toolbar` row, then `stats, chart, table` |
| mobile, home | `status-header, hero` (or `detail`), `list, cards, tabbar` |
| tablet | the mobile recipe for app screens, the website recipe for sites |

**From the library:** call `frankenstein_page` with `canvasId`, `platform`, a short `title`, `mode: "collage"`, the `recipe` and `variants: 3` or `4`. The server fills each role from the library, so each variant mixes at least 3 sources when it can, and places the frames side by side in a section on the board. A web app sidebar sits in the same row as the content; if the server's recipe cannot express that, pass explicit `rows` instead (next point).

**The user dictated parts** ("nav from the dev tool page, hero from the coffee site"): cut those parts first, then call `frankenstein_page` with explicit `rows` and no recipe: one row per band, each `{ "slots": [{ "partId": "pt-...", "note": "steal: ..." }], "widths": [1, 3] }`. A row holds 1 slot (full width) or 2 to 3 side by side (sidebar and content, a card row). If a part they named is not on the board, say so and offer to search for it.

Pass `directionId` when the page serves one kept direction on the board, and a one line `note` with the idea.

## Review each variant like a designer

Read each variant from the `frankenstein_page` answer: its rows, slots, parts and sources. Then judge it:

- **Rhythm:** dense and airy bands alternate; no three busy bands in a row.
- **Hierarchy:** one clear hero; no second hero fighting it from a `features` band.
- **Contrast jumps:** light next to dark is fine for ideas. A thin dark sliver between two light bands usually reads as a bug; swap it or try mode `even`.
- **Flow:** each region hands the user to the next one (see, compare, decide, act); no region repeats another's job.
- **Idea sources:** the variant's moves come from at least 3 sources, and no two neighbouring regions steal the same move. This is about ideas only: different visual styles side by side are expected here and are unified in the draft.
- **One page:** it reads as one product, and you can say its idea in one line.

Fix what fails with `update_frankenstein` (`canvasId`, `stitchId`, `ops`), for example:

- `{ "op": "swap", "slotId": "sl-...", "partId": "pt-..." }` to try another part in a slot (the slot's note goes with the old part and the new part's note shows; a note the user wrote in the canvas stays; set a new one with `note`)
- `{ "op": "crop", "slotId": "sl-...", "crop": {...} }` to tighten a slot without a new part (only when you saw the image)
- `{ "op": "widths", "rowId": "rw-...", "widths": [1, 4] }`, `{ "op": "moveRow", "rowId": "rw-...", "index": 2 }`, `{ "op": "remove", "slotId": "sl-..." }`
- `{ "op": "note", "note": "Editorial nav over a dashboard hero" }` for the variant's one line idea, and `{ "op": "note", "slotId": "sl-...", "note": "steal: ..." }` for a slot

When one variant has rows you love, call `remix_frankenstein` with `stitchId`, `count` 2 to 4, `lock` set to those slot ids or roles (`["nav", "hero"]`), and `vary` for the roles to swap. It is seeded, so the same call gives the same result. A slot that gets a new part drops the note written for the old one, so read the new labels from the reply.

Pages open in the `collage` view (the parts as they are); do not set a mode. The user can switch to `even` (dark parts inverted, one theme) or `wireframe` (grey with role labels) on the board; set one with `{ "op": "mode", "mode": "wireframe" }` only when the user asks.

Stop after two rounds of fixes. Ideas, not polish.
