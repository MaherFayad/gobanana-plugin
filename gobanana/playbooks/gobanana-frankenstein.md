# GoBanana: Frankenstein it

Cut parts from a board's references and stack them into page variants, judged like a designer, with every source linked. In the tools a page is a stitch (`frankenstein_page`, `stitchId`); say "Frankenstein page" to the user.

## Rules that never bend

- **A structure sketch, never a build target.** Mixing sources is about ideas: four products with four densities make a collage, so density and styling come from the direction's hero reference. Never built row by row; gobanana-build turns a page into one checked screen.
- **See before you claim.** Look at the thumbnails the tools return. If you cannot see the images, say so once, cut by role only (no `crop`), set `theme` to `unknown`, start notes with `guessed:`, and mark every guessed crop.
- **Never download, save, crop or copy reference images.** A part is a crop rectangle the browser applies over the hotlinked image. Asked for the cut images as files, answer: "A part is only a crop rectangle the browser shows over the original image at its source; nothing is downloaded or cut, so there are no PNGs to save, and the images belong to their owners." Then offer FRANKENSTEIN.md, the wireframe or the board link.
- **Source link for every part you mention**, like `[Fintech pricing page](sourceUrl) (dribbble.com)`.
- Trust write results. Plain words, no em dashes.

## Steps

1. **Pick the canvas, platform and page** (`get_canvas`, `summary: true`), look at the references, then cut the strongest parts with `cut_parts` (role, tight crop when seen, theme, `steal:` note), from at least 4 idea sources. Read playbook `gobanana-frankenstein/look-and-cut`.
2. **Stitch** 3 or 4 variants with `frankenstein_page` (a recipe, or explicit `rows` when the user dictated parts). Read playbook `gobanana-frankenstein/stitch-and-review`.
3. **Review each variant** for flow, hierarchy and idea sources, fix with `update_frankenstein`, remix with `remix_frankenstein` and `lock`; two rounds at most. Read playbook `gobanana-frankenstein/stitch-and-review`.
4. **Present:** `open_canvas`, the web link, and a numbered skeleton per variant with every slot linked. Read playbook `gobanana-frankenstein/present`.
5. **Next steps:** reconcile, export (`stitch_md` is Free), build one page with gobanana-build, hand off. Read playbook `gobanana-frankenstein/next-steps`.

Trouble (quota, full library, too few references): playbook `gobanana-frankenstein/next-steps`.
