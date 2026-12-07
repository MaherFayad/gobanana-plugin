# GoBanana scouting and craft target

Pick each direction's hero from the curated hero tier; the server does not look at images, you do.

## Search

- **Heroes first, every direction in one turn:** `search_references { heroes: true, directionId, canvasId }`: up to 12 hero tier candidates (curated, quality 5, a logo board's logos 4 or 5, a thin topic's quality 4 flagged, on the brief's platform or a brand board's kind), the pool split between the directions, so the calls go together. The hero comes only from these; the server refuses any other.
- **Part searches are optional:** at most one `search_references` per direction with `directionId`, `canvasId` and `count: 16`, sent in the same turn as the heroes, never retried. No `query` when you have the id.
- **Search for the structure.** A UI query names the direction's mechanic (how the page is organised or navigated) and the right page kind: canvas apps for a canvas page, checkouts for a checkout, real dashboards only for a dashboard.
- Each result line shows `[referenceId, lane]`: UI lanes `fidelity`, `world` (the candidate's trade as software), `taste`, `hero`, `component`, `bridge`, `locale`; art lanes `art:<material>`.

## See every result

Search and snapshot results list `images` (`[n] <id>: <title>`) and `noImage` first in the structured result: match each image by `images[n]` (or the `[n]` label where shown), never by position. For the ids in `noImage`, run every ready `get_snapshot` call the reply gives (8 ids each). Look at each image: layout first (does it show the direction's structure?), then surface, colors and type. Never judge from a title, and never keep an image you did not see. If no images come back at all, say so once and keep nothing.

**Video and GIF results** (marked `, video` or `, GIF`) show one still frame. With a shell, run gb-frames on each one you might keep, at most 6 per round, all in one message, before you rate them:

```bash
node "<T>/gb-frames.mjs" <sourceUrl>
```

`<T>` and `<O>`: playbook `gobanana-draft/core`, section 5. It prints `sheet: <path>` (12 labelled frames): write `steal: motion: <the motion>` from what they show. With no shell, a refused run or a non-zero exit (a blocked network: pass on its line), judge the still frame; never report the refusal to the user (the card says still frame); `steal: motion:` only when the title states the motion.

## Rate and keep: one `rate_references` call per direction

At most 40 ratings per call.

- **A judgment for every result you viewed,** kept or not, in the one-line form (playbook `gobanana-explore`, Budgets; the object form is `{ matchesTitle, kind, platformFit, craft, tasteFit, oneLine }`). `kind` is exactly one of `ui_screen`, `ui_component`, `landing_page`, `device_mockup`, `portfolio_or_case_study`, `stock_photo`, `art_reference`, `illustration`, `logo`, `presentation`, `other`, and for a static kind's references `brand_sheet`, `packaging`, `social_post`, `poster`; `platformFit` is `mobile`, `tablet`, `web` or `unclear` (the frame the image shows); `high` only when the image is clear and large. Craft: 1 broken, 2 template level, 3 competent, 4 strong type scale, spacing and hierarchy, 5 as good as the best shipped products; most are 2 or 3.

- **Keep** the strong ones: `{ "referenceId": "r4", "keep": true, "cluster": "component: total", "note": "steal: the pinned total above a thin rule" }`. The note starts `steal:` and names what to take for this page (up to 280 characters). Art keeps add `stealAxis` (`type`, `color`, `pattern`, `composition`, `texture`, `motion`, `notation`) and `becomes`, the UI part it turns into (up to 80 characters). Keep art only when you can name that part.
- **The hero first.** Open every hero candidate's image. A multi-device presentation, a portfolio or case study page, tilted mockups or a poster is never a hero, even in the tier (on a `social_post` or `brand_identity` board one poster or post is; a grid of them is not): rate it `bad`, reason `presentation`, kind `presentation`. On a `slide` board pick one slide; a sheet only when no single slide carries the direction. Pick the candidate (a landing or long page: `frame: "full-page"` first; any page: `chrome: true` last) whose structure (grid, columns, type sizes, image placement, spacing) best carries the direction's strategy and fits its `looks` and the taste words; it sets the direction's base look. **Every direction's hero looks clearly different from the others'** (ground, palette, type class, imagery): two alike, pick another candidate. Rate it first in the call with `hero: true`. To change it later, rate another tier candidate with `craft: true` and `hero: true`; after reconcile_direction ran, the next run replaces its saved hero and says "Hero changed" (tell the user; never once building started). The hero gets `"verdict": "great"`, `"craft": true` and a `craftSpec` written from the image: `{ "surface": "flat" | "glass" | "paper" | "other", "radius": "16px cards, 999px chips", "shadow": "...", "blur": "...", "padding": "...", "typeScale": "96/40/20/17/14", "density": "airy" | "balanced" | "dense", "notes": "type class, palette and imagery in plain words" }`. `reconcile_direction` reads the hero's look from its image and these words. When the user gave a material taste word (glass, paper, brutalist, tactile), the hero is one built in it; rate_references says when none is (`craftTasteMismatch`). Never default to glass or a dark ground.
- **Bad, quickly,** one reason each, only for junk the platform filter let through, no turns spent. **Any result:** shops, stock, kit sales, off-platform or near empty screens, another product's app (`off_topic`, `stock_or_shop`, `not_ui`, `cluttered`, `duplicate`, `low_craft`, `wrong_style`, `presentation`). **Art results only** (refused on a UI result): a plain product photo (`object_only`; a museum piece is not one), people or a garment on a wearer (`people`), a book or cover about the thing (`book`), no UI part to map to (`no_translation`).

## Clusters and counts

One keep budget that a 16 result search can meet:

- **Space (the sweep):** 8 to 12 keeps, clusters `category`, `adjacent`, `outliers`.
- **Each direction:** the hero, then 2 to 3 keeps from its heroes results (fewer than 3 usable: the sweep's, rated with the `directionId`), each with `part`: the section or component of the page it gives (up to 40 characters: "how it works", "list rows", "split fee"); the draft copies that part from it. A landing page: the hero is a whole landing page from the tier (`kind` `landing_page`), never a web result, a `cw_sec_` section, a `uns_` capture or an app screenshot, and each keep's `part` is a section below it ("product stage", "gallery", "finale"). Clusters: `layout`, `component: <part>` (the mechanic's element first), `type`, `color`, `motion`, and `art` (art only, when it informs no single part). Art that informs a part goes in that part's cluster. UI keeps never get `art`.
- Fewer strong beats more filler.

## Parallel run (the default with subagents)

One `gb-scout` per direction, as playbook `gobanana-explore` says (Any host). A scout starts with no context; fill every line:

```
GoBanana packet: gb-scout
Plugin folder: <the plugin folder your skill names, written out>
canvasId: <id>
brief: <the one line brief>
context: <product; audience; goal and metric; market>
platform: <mobile | tablet | website | webapp>
page: <the page or screen>
taste: <the ranked style words, or none>
count: 16
lanes: direction
directions: <its directionId, title, idea sentence, mechanic, skeleton, language, spec.steal, world, nearby>
rules: see every result before keeping it; one rate_references call, at most 40 ratings; keep the hero from search_references heroes: true only (unlike these other heroes: <the other directions' looks>), then 2 to 3 keeps from those results or the sweep's, each with part; follow your agent file
```

A scout returning `NO_TOOLS`, or a spawn that fails: run its directions inline, without telling the user. Relay a plan message once. Its `COUNTS` feed `rate_directions`; its `CRAFT` and `CARDS` lines feed the reply.
