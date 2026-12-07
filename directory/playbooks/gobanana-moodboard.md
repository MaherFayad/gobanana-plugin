# GoBanana moodboard

Turn the tray into a board people can read: one section per direction, the wild idea as images in the art row, real UI in the grid below, and a short note on each tile saying what to steal. Optionally rebuild it in FigJam.

## Ground rules

- **Every tile keeps its source link**, on the GoBanana canvas, in FigJam and in any HTML board.
- **Never download, save or copy reference images** to the repo or to disk. Boards point at the source URLs.
- **Two zones, never mixed.** Tray references carry a `zone`: `art` (graphic systems the idea borrows: identity, signage, posters, patterns, type, notation) or `ui` (screens and components). Art goes in the section's "Art direction" row (or, with clusters, in the cluster of the part it informs); UI goes in the "UI references" grid. Never move an art item into the UI grid to fill it.
- **Art must become something.** Every art item you place carries `stealAxis` and `becomes` (the UI part it turns into); the server refuses an art item without them. If you cannot name the UI part an art reference becomes, leave it in the tray.
- **The server only returns text.** When a file is needed (HTML board), you write it.
- **Trust write results.** The `add_to_canvas` and `arrange_canvas` answers are the record. Read the board once in step 1; do not call `get_canvas` again to check each write.
- Plain words, no em dashes.

## Steps

### 1. Find the canvas

Use the `canvasId` from this conversation. If there is none, call `get_canvas` with no `canvasId` to list recent canvases and use the one the user means (ask only if two could fit). Then call `get_canvas` with the id to see directions (with their spec when saved), sections, tray references with their zone, notes and palettes.

If the tray is empty, run the gobanana-explore flow first.

### 2. Place items

**Kept items first.** When the tray holds references already marked keep (a gobanana-explore run marks them with `rate_references` `keep: true`, a cluster and a steal note), call `place_kept` with the `canvasId` (and `directionIds` to limit it): it places them all in their sections with their clusters and notes and arranges by cluster. Never re-type them with `add_to_canvas`. To keep more from the tray, look at them first with `get_snapshot` `{ canvasId, tray: true, directionId, offset }` (page on until none remain), mark the ones you want with `rate_references` `keep: true` plus `cluster` and a `steal:` `note` (art also `stealAxis` and `becomes`), then `place_kept`. Use `add_to_canvas` below for sections, notes, swatches, Mobbin screens and single picks.

Call `add_to_canvas` with `canvasId`, the direction's `sectionId` and `items`:

1. One `{ "type": "section", "title": "<direction title>" }` per kept direction, unless sections exist. Skip dropped directions.
2. **Art row: at most 2** art references, best first: `{ "type": "reference", "referenceId": "...", "stealAxis": "pattern", "becomes": "<the UI part, and what it does there>", "note": "steal: <what to take>" }`. `stealAxis` is one of `type`, `color`, `pattern`, `composition`, `texture`, `motion`, `notation`; `becomes` is the UI part of the page, 1 to 80 characters. The server puts art items in the "Art direction" row above the UI grid.
3. **UI grid:** UI references, best first, so the section holds 5 to 8 keeps in all (playbook `gobanana-explore/scouting-and-craft-target`), each with a `steal:` note the same way.
4. One idea note per section, in the explore format (playbook `gobanana-explore/placement`; a static kind drops MECHANIC, LIVE and MOMENT): `{ "type": "note", "text": "<SHIP|STRETCH|WILD|SUBTRACT>. IDEA: On this page <X> becomes <Y>. MECHANIC: <what it does>; LIVE: <what it answers>. SKELETON: <the composition>. LOOK: <style words, ground, type>. SIGNATURE: <where it shows most>. MOMENT: <the rare moment>. CRAFT: <surface, radius, type scale>. RISK: <its risk>.", "directionId": "<id>" }`, from the direction's spec when you have it. Always pass the note's own `directionId`, never rely on its order: `reconcile_direction` reads LOOK and MECHANIC only from a note that names its direction.
5. If a palette exists, swatches as `{ "type": "swatch", "hex": "...", "role": "..." }`.
6. Check for a Mobbin connector first. If there is one, place 1 or 2 Mobbin screens per direction in its UI grid when they fit (its BUILD ON anchors, or a shipped screen that is already wild in its way), each as `{ "type": "screen", "imageUrl": "<image_url>", "sourceUrl": "<mobbin_url>", "app": "...", "platform": "ios", "note": "steal: ..." }` with the URLs exactly as the Mobbin tool returned them; they count toward the 5 to 8 keeps. Add one board note `Shipped today: [App, screen](mobbin link), ...` and a `BUILD ON: [App, screen](mobbin link)` line in each direction's idea note (as the gobanana-explore playbook does). Never download them or pass them to `search_references`. With no Mobbin connector, skip this and do not mention Mobbin.

**Steal notes:** up to 280 characters, start with `steal:`, name one concrete thing for the page: `steal: the date as a section divider`, `steal: the tab bar that hides on scroll`. Draw them from the direction's `spec.steal` and from what the title says. Look at each reference before you note it: `get_snapshot` with `tray: true` shows tray items as images (`add_to_canvas` does not repeat thumbnails for items already seen in the tray), so write the note from what you see. Never note an image you have not seen. Links in notes are clickable on the board.

**Clusters:** a reference or screen can also carry a `cluster` (1 to 40 characters) that says what to take from it. Use the gobanana-explore labels: `layout`, `component: <part>`, `type`, `color`, `motion` and `art` (art zone only) in direction sections; an art item without a cluster is filed by its `stealAxis` (type, color and motion keep their name; composition goes to `layout`; pattern, texture and notation go to `art`), and `component: <part>` puts it next to the part it becomes; `category`, `adjacent` and `outliers` in the Space section. Keep the labels when the board already uses them.

If the user picked specific references, add only those. If the plan's item cap is hit, relay the message and stop adding.

### 3. Arrange (always)

Every run that places items ends arranged: right after the last `add_to_canvas`, one `arrange_canvas` call with a `layout`, no board read in between (`place_kept` arranges by cluster itself):

| Layout | Use when |
| --- | --- |
| `by_cluster` | The items carry clusters (a gobanana-explore board). One labeled row per cluster inside each section: layout, components, type, color, motion, art, others, then Other |
| `by_direction` | More than one section and no clusters. Default otherwise. Keeps the art row above the UI grid |
| `masonry` | One mixed pile, keep aspect ratios |
| `grid` | Comparing like with like, equal cells |
| `hero` | One standout reference leads, others around it |

Pass `sectionId` to arrange one section only.

**Making one reference the hero:** with `hero`, the first item placed in a section leads. So when the user names a reference for the hero: if it is still in the tray, place it first in its direction's section with `add_to_canvas` (create the section first if needed); then call `arrange_canvas` with `layout: "hero"` and that `sectionId`. If it is already placed, call `arrange_canvas` with `layout: "hero"` straight away. Say which reference leads.

### 4. Show it

Say the board is ready. If the client shows the canvas inline, point to it. **Always** give the web link (`webUrl`) too. End with 2 to 3 highlights per direction on the board, each written exactly as `[title](sourceUrl) (site)`, with its steal note in a few words.

### 5. Offer next steps

- **Frankenstein it:** stitch new page variants from parts of the UI references (gobanana-frankenstein).
- **FigJam or HTML board:** see below.
- **Hand off** a kept direction to a coding tool (gobanana-handoff).

## FigJam board (optional)

1. Call `export_kit` with `canvasId` and `formats: ["figjam_spec"]`. The spec is JSON: `{ sections: [{ title, x, y, w, h, items: [{ type, x, y, w, h, imageUrl?, text?, hex?, sourceUrl, zone?, note? }] }] }`.
2. Check the Figma MCP is connected (tools such as `use_figma`, `create_new_file`). If not, tell the user to connect it, and give the GoBanana web link meanwhile.
3. Follow the Figma MCP's own skill instructions (load `figma-use-figjam` or `figma-use` before calling `use_figma`).
4. Build from the spec, keeping positions and sizes:
   - each section becomes a FigJam section; inside it, a labelled "Art direction" row above a "UI references" grid, as in the spec;
   - `image` items: place the image from its `imageUrl`, with a small label under it: site name linked to `sourceUrl`, then the steal note. If Figma cannot load the image, make a link card (title, site, link). Never save the image to disk;
   - `note` items become stickies, `swatch` items become color rectangles labelled with hex and role;
   - a final **Sources** section lists every `sourceUrl`.
5. Share the FigJam link. Reference images belong to their owners, so the board is for private reference.

## HTML board (optional)

Call `export_kit` with `formats: ["html_board"]` and write the returned `content` to its `path` (or `name`) in the folder the user picks. The page hotlinks images from their sources and lists sources at the bottom. Do not inline or download the images.

## When things go wrong

- **Quota, item cap or plan message** (`figjam_spec` and `html_board` are Pro): show it as is, with its upgrade link, once. Do not retry or loop. Offer what still works: the arranged canvas and its web link.
- **Canvas limit:** offer to add to an existing board, or to delete an old one: list boards with `get_canvas`, ask which, confirm by name ("Delete 'Frosted checkout' for good?"), and call `delete_canvas` with `confirm: true` only after an explicit yes.
- **Tool error or timeout:** retry once at most, then tell the user in one line.
