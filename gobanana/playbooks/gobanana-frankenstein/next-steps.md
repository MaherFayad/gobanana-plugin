# Frankenstein: next steps and trouble

## Offer next steps

- **Reconcile first:** when the page serves a direction, call `reconcile_direction` with its `directionId`. It measures the main colors inside each part's crop (in memory, nothing saved but hex values) and the direction's palette, so the export can describe each part. Tell the user about any conflicts it lists.
- **Export:** `export_kit` with `formats: ["stitch_md"]` (Free) writes FRANKENSTEIN.md: a page skeleton per Frankenstein page with roles, source links and notes, and per part its role, main colors (hex), type scale, density, whether it mirrors in Arabic RTL, and the hotlinked source image with its crop rectangle, plus build guidance (take the structure, not the pixels; unify to one theme). `wireframe_html` (Pro) writes frankenstein-wireframe.html, a standalone grey box wireframe with role labels and no reference images. Write each file at its returned `path`; never add reference images to the repo.
- **Hand off:** turn a Frankenstein page into a build prompt for Claude Code, Cursor, v0 or Lovable (gobanana-handoff; BUILD-PROMPT.md opens with looking at each Frankenstein page before any code, and describes every part).
- **Draft it:** build the page as one coherent, checked screen in the look of the direction's hero (gobanana-build for this page, gobanana-draft for the direction). Never row by row, and never as a static canvas artboard: the live code is the draft.
- **Critique after building:** screenshot the built page and grade it (gobanana-critique).
- **More variants:** remix one with a lock, or a different page type from the same parts.

## When things go wrong

- **Quota or plan message** (for example `wireframe_html` on Free): show it as is, with its link, once. Do not retry or loop. Offer what still works: FRANKENSTEIN.md and the board link.
- **Parts library full** (80 parts) or the plan's item cap: relay the message, reuse existing parts, and stop cutting.
- **Too few references for a role:** leave the role out of the recipe and say so in one line, or offer gobanana-explore to find more.
- **Tool error or timeout:** retry once at most, then tell the user in one line and continue with what you have.
