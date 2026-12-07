# Frankenstein: pick, look and cut

## Pick the canvas, the platform and the page

**Canvas.** Use the `canvasId` from this conversation. Otherwise call `get_canvas` with no `canvasId` to list recent boards and use the one the user means; ask only if two could fit. Then call `get_canvas` with the id and `summary: true` (ids, titles, roles, notes and directionIds only), and the full view only when you need source links, crops or skeletons. The full view returns sections, placed items (with `itemId`, source link and zone), tray references, the parts library by role, and any Frankenstein pages (stitches) with their skeletons. Reuse parts that are already there; do not cut the same thing twice.

If the board has fewer than about 6 usable UI references, say so and offer the gobanana-explore flow first. Do not create a new canvas to Frankenstein.

**Platform.** `mobile`, `tablet`, `website` or `webapp`, from the user's words or the board's platform. If it is still unclear, ask one question. With "just go", take the board's platform and say so.

**Page.** One page type per run: "landing page", "pricing", "dashboard home", "onboarding screen". Default for a website is the landing page, for a web app the dashboard home, for mobile the home screen.

## Look at the references

You need to know where things sit on each image to cut it well.

- **Look at the returned thumbnails before rating or noting.** `get_canvas` and `get_snapshot` (with a `sectionId`) carry a small image after each reference's line; after `frankenstein_page`, call `get_snapshot` with the `stitchId` and check each part's band against its crop.
- **If you can see the images** (the thumbnails above, the user attached screenshots, or your client shows you the image from its URL without saving it), look at each one.
- **To see the real composite** after `frankenstein_page`, in Claude Code with a browser the user is signed in to (Claude in Chrome, Playwright MCP), open the board link and screenshot the Frankenstein page. Crop numbers in text are not a picture; the screenshot is. Keep it inline, or in the system temp folder deleted right after; never in the project.
- **If the user described them** ("nav is the top strip, the pricing cards sit in the middle"), use their words.
- **If you cannot see them** (no thumbnails came back, or your client does not show tool images), say it once, plainly: "I can't see the images here, so I'm cutting by role and the server guesses each band (nav at the top, the pay button low and narrow, footer at the bottom; a phone presentation shot is cut from its middle phone). The crops are marked as guesses; adjust any of them in the canvas crop editor (Edit crop on a part), or tell me where things sit." Then cut with role only (no `crop`), set `theme` to `unknown`, and start each note with `guessed:` and what the title suggests. Keep the guessed crops: do not download or fetch the images to check them, and never pretend you saw them.

## Pick the strongest parts and cut them

Work like a designer with a swipe file. For each reference, find the one or two parts worth stealing. For each part decide:

- **role**: one of `nav`, `hero`, `logos`, `features`, `cards`, `gallery`, `stats`, `testimonial`, `pricing`, `cta`, `form`, `faq`, `content`, `footer` (web); `sidebar`, `toolbar`, `table`, `chart`, `filters` (web app); `status-header`, `tabbar`, `list`, `detail`, `sheet`, `empty` (mobile); `other`.
- **crop**: a tight rectangle as fractions of the image, `{ "x": 0, "y": 0.04, "w": 1, "h": 0.18 }` (x and y from the top left, all 0 to 1). Tight means the part and its own padding, not half of the next section. Full page shots are tall, so bands are thin: a nav is often under 4% of the height.
- **theme**: `light` or `dark`, as you saw it; `unknown` if you did not.
- **note**: one line, up to 280 characters, starting with `steal:` and naming the move, not the look: `steal: the split nav with the search pill in the middle`, `steal: pricing cards where the middle plan breaks the grid`.

Aim for **2 to 4 candidates per role** in the recipe (the page outline you stitch next), drawn from **at least 4 different idea sources** (sites or studios), so the variants differ in structure and moves. Their looks do not need to match: the draft restyles every region in one system. Skip a role rather than cut a weak part for it.

Call `cut_parts` with `canvasId` and `cuts` (1 to 24 per call): `{ "itemId": "it_201", "role": "nav", "crop": {...}, "theme": "dark", "note": "steal: ..." }`. Use `itemId` for a placed board item, `referenceId` for a tray reference. The library holds 80 parts; if it is near full, reuse parts instead of cutting more. Parts the server cropped by guess come back with `guessedCrop`; keep that flag in mind when you present them.

## Rules for parts

- **Source link for every part you mention**, like `[Fintech pricing page](sourceUrl) (dribbble.com)`. No link, no mention. The board and every export keep the links too.
- **Never download, save, crop or copy reference images:** never fetch an image to disk, cut it with a tool or write it into the repo, not even "just to look". Asked for the cut images as files: the answer in playbook `gobanana-frankenstein`.
- **Trust write results.** The `cut_parts`, `frankenstein_page`, `update_frankenstein` and `remix_frankenstein` answers are the record; read the board once at the start, never after each write.
- **Do not describe pixels you did not see.** Say what you saw, what the user told you, or what the title says, and say which.
- **Right platform.** Mobile pages take mobile parts, websites take website parts, web apps take web app parts. Skip references for another platform.
- **UI zone only.** Cut from UI references (placed board items or tray references in zone `ui`). Art references are not page parts: their `becomes` line names the part they inform, so use it to pick and note the UI part for that role, never cut the art itself. Never cut a reference rated `bad`.
- **Mobbin screens are parts too, as accents.** Mobbin screens on the board (source chip mobbin.com, placed from the user's Mobbin connector) are UI items: cut them by `itemId` like any other. Use one when it is wild or fits the direction, for example a real pay bar or tab bar under a wild hero, so the page keeps a pattern users know. Never build the whole page from Mobbin parts, and give each one its `[App, screen](mobbin link) (mobbin.com)` link like any part. Their crops are guessed as one screen, not a phone presentation.
- Plain words, short sentences, no em dashes.
