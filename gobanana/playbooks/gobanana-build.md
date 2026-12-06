# GoBanana: build a Frankenstein page

A Frankenstein page is a structure sketch: rows from other products, each with its own density and styling. Built row by row it is a collage. Read it as a region plan and build one screen in the look of the direction's hero reference.

## Rules that never bend

- **The parts set the region plan:** what goes where, at what size, plus one part's `steal:` move for the whole screen at most; never their colors, type, spacing, density or pixels. The build is one composed screen, not a stack of rows.
- **See the references:** look at the hero, the page and its parts yourself before any code; say what you could not see (crops are often guessed).
- **Core first:** playbook `gobanana-draft/core` holds the method and the floor (accessibility and honesty); the floor wins over every part and reference. The look is the direction hero's (its tokens); the parts give the structure.
- **Calibrate:** show this one screen and get a reaction before building others.
- **Live code** is the deliverable. Never upload or re-host reference images; download the hero only to look at it locally (core section 2). Link every part you name. No em dashes.

## Inputs

`stitchId`, its `directionId` (ask once if missing), `canvasId`, and `design/gobanana/CONTEXT.md` (read first).

## Steps

1. **Output target and tokens:** read playbook `gobanana-draft` and follow its steps 2 and 3 (`reconcile_direction`, save `design/gobanana/<slug>/tokens.json`). Start from `tokens.starterHead`; its kept list and room replace get_canvas, and `get_snapshot` with the `stitchId` gives the parts.
2. **Look:** `get_snapshot` with the hero (`detail: true`), then the page (a board screenshot in a signed-in browser, or `get_snapshot` with the `stitchId`).
3. **Region plan:** what each region does, in order, with the mechanic's region in the first viewport. Read playbook `gobanana-build/region-plan`.
4. **Build, check, show:** with playbook `gobanana-draft/core` read whole: the region plan in the hero's look with the product's content (core sections 3 and 4), real content in the one language, measured once with its fix passes (core section 5), then the critic panel of playbook `gobanana-draft/crit` before you show it, then the short report with the open FAILs.
5. **Place it next to the page** when it runs at an https address. Read playbook `gobanana-build/place-build`.
6. **Ask for a reaction** before building any other screen; on "not quite" offer variants (playbook `gobanana-draft/variants`).

## When things go wrong

Page not found: read ids with `get_canvas` and ask. No images: build from the craft spec and notes, and say so. Looks like a collage: keep the moves, redo the look from the hero and its tokens. Tool error: retry once, then say so.
