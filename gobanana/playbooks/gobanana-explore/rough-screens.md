# GoBanana rough screens

Explore ends with a rough first screen of EVERY kept direction (the Spark door: only when asked), side by side on the board, to pick from. A rough is the draft's two steps done quickly, first screen only: compose it with the hero leading, apply the business. No checks, no fixes.

## 1. Tokens, all directions in one message

One `reconcile_direction { canvasId, directionId, page, platform }` per direction, all sent together. Write each `tokensFile` to `design/gobanana/<slug>/tokens.json` with one Write, verbatim (never trimmed) and keep its `builderBrief`. A reply that the hero is not in the tier: rate another `heroes: true` candidate for that direction (`hero: true`) and reconcile it again.

## 2. Build

- **Parallel subagents only when the host can spawn them:** one `gb-builder` per direction, sent in one message, at most 4 at a time, each with the packet of playbook `gobanana-draft/builder-brief` and the assignment "Rough screen: <screen name>".
- **Otherwise inline,** the normal path: the heroes in `get_snapshot` calls of up to 8 with `detail: true`, sent together, then every rough written in one turn (one Write each).

Each rough, `design/gobanana/roughs/<slug>.html`: `tokens.starterHead` first, then one first screen at the viewport width (390 or 1440) with the hero's base and one keep region at most, laid out for the product (playbook `gobanana-draft/core`, section 2, one pass), never a near copy of the hero, without its source chrome (a "curated by Mobbin" credit bar, a frame or bezel), then the product's words, the must-keeps and the direction's idea put in place of the hero's (core section 3), in the one language. **The wild card** (`wild: true`): the hero's look on the direction's own skeleton. On the phone, 16px side margins left and right (only a full-bleed background or photo touches the edge); a status bar row (time, signal, battery) when the hero has one. Pictures: plain fields in the hero's tones; nothing of the hero's logo, copy, photos or illustrations stays. **A static kind** (`slide`, `social_post`, `logo`, `brand_identity`): the rough is its first artboard at the size in playbook `gobanana-draft/static` (load it with core), the hero's language on the product's own work; gb-shoot takes `--viewport` at that size. A `logo` gets no rough: its draft's `1-ideas` board does that job.

## 3. Screenshot every rough in one run

One gb-shoot run takes every rough, so one approval covers them, every path written out (`$T` resolved, no variables or loop):

```bash
node "<T>/gb-shoot.mjs" /abs/path/design/gobanana/roughs/<slug-1>.html /abs/path/design/gobanana/roughs/<slug-2>.html --out <O>/roughs --no-worst <--viewport 390x844 when tokens.viewports holds one size>
```

Each lands in `$R/<slug>/` (`$R`: `--out`). `<T>` and `<O>`: core section 5. Refused: playbook `gobanana-draft/render-loop`, Blocked or no browser (host shots keep their names; add `"shot": "host-tool"`).

## 4. Place them

With the Design type: ONE Design canvas of every rough first (playbook `gobanana-draft/output-targets`, One Design canvas). Upload each `$R/<slug>/upload-<lang>-<width>.jpg` (primary viewport, 1440 for a landing rough) with `get_upload_link` (all in one turn, then core section 7's upload command per shot), then ONE `add_to_canvas` with every rough, in direction order, as `{ "type": "build", "imageUrl": "<imageUrl>", "directionId": "<id>", "title": "Rough: <direction title>", "measure": { "rough": true } }`, plus `artifactUrl`: the canvas link. Then stage 10 of playbook `gobanana-explore`.

## No shell or browser

With `check_draft` in your tool list: one call per rough (`canvasId`, `html`, `viewport`: `phone` for 390, `desktop` for 1440, as `tokens.viewports` says), all in one turn; its screenshot link is the rough's `imageUrl` in step 4, its checks ignored. Else the Design canvas (none: one HTML Artifact per rough), said to be not placed; no Artifact tool: skip the roughs, say so in one line.
