# GoBanana sweep and rut naming

Map what the space already does before any direction, so no direction lands in the rut.

## The brief

- **One line** (max 500 characters): the page or feature, the audience and goal from the intake, the default to escape if named, the must keeps.
- **Platform:** `mobile` (iPhone, Android, app screen, paywall), `tablet` (iPad), `website` (landing, launch, marketing, homepage, campaign), `webapp` (dashboard, admin, SaaS, CRM) or `any`.
- **Pages:** 1 to 3, up to 60 characters each ("checkout", "first run onboarding").
- **Problem summary,** for yourself: Job (the one thing the page's user must get done), Who, Goal and metric (from CONTEXT.md), Must keep (the intake's must-keeps first, then brand, legal parts, the one primary action; "type-aware items" when the page holds several kinds of work), 3 to 5 edge cases. Write "unknown" for what you do not know; never invent numbers. With file writes, write it into CONTEXT.md under `## Problem` in every mode, with the user's real kinds of work and rough volume; a later draft reads it there.
- **Worth questioning,** up to 5, one line each: complexity from business decisions, not user needs (an extra pricing tier, sign up before value, a field nobody uses, a confirmation for a reversible action). Say what to cut, merge, default or defer, and why. Never challenge legal or accessibility needs (PDPL consent, ZATCA invoice fields, WCAG); never hide the total, fees or cancellation terms.

## Job words and other worlds

- **Job words:** the screen's job in 2 to 5 plain UI nouns with the page noun in it ("agent run review inbox"). Never "AI", "NFT", "web3" or "LLM": they pull the category's cliché.
- **Other worlds:** 3 to 5 mature trades that do the same job with software of their own: who else does it at scale, under time pressure, or with money or safety at stake? Fresh for this brief, never a playbook's list or last time's set. They become each candidate's `world`, never the candidates themselves.
- **When a trade is thin,** give up to 3 neighbours with software, in order, stopping at the first that holds: its own app, the same job in another trade, its parent sector, its data form. Avoid names a product owns.

## Own world

Before any candidate, list for yourself 8 to 12 things that belong to this product and to no competitor, from the intake, CONTEXT.md, the repo and the brief. Never invent them: skip a line you cannot fill.

- **Its name,** only when the name means something real to its users.
- **Its place:** where it lives or is used, when the place shapes the job (not as a source of motifs).
- **Its numbers:** the real ones (seats, minutes, the fare, the year, the queue length).
- **Its constraint:** what it lives with (a schedule, a cap, a legal step, a season).
- **Its output:** what a user takes away when the job is done.
- **Its ritual and hours:** the sequence its users go through, in their words.
- **Its artefacts:** the printed or physical things its own users handle, named from the repo, the brief or the user, never guessed.
- **Its opposite:** the other category that owns the feeling this one lacks.

With file writes, write the list into CONTEXT.md under `## Own world` in every mode; drafts, builders and scouts read it.

## The sweep

One `search_references` with:

- `sweep: true`, the `canvasId`, `count: 40`
- `query`: the page as people name it on its platform ("flight checkout iPhone app")
- `components`: 2 working parts, as nouns ("fare summary", "payment sheet")
- `adjacent`: up to 3 concrete phrases for the same job elsewhere, or the trades above
- `taste`, and `sources` only when the user picked sites

The `query` names the page kind as it is (a canvas page searches canvas apps; "dashboard" only for a dashboard). Never pass `directionId` or `lane` with it. It counts as one search; later searches skip what it found. It is not retried.

See, rate and keep it as the scouting-and-craft-target playbook says, with the clusters `category`, `adjacent` and `outliers` and its keep budget (8 to 12).

## Name the rut

From what you saw, write for yourself:

- **Category:** what most results share (layout, usual components, default palette and type). This is the rut.
- **Its predictable opposite:** the obvious "different" look.
- **Adjacent:** what other industries do for the same job that this one does not.
- **Outliers:** 2 to 5 results that break the pattern and still work.

Candidates may borrow from the adjacent worlds and the outliers. The reply's Space line names the rut: "Space: 16 references (8 category, 5 adjacent, 3 outliers); most checkouts share a fare card over a white sheet with a blue pay button."
