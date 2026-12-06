# GoBanana: draft a direction

The draft is a mix the hero leads: the hero sets the base, at least 2 keeps each own a region (playbook `gobanana-draft/core`). Static kinds take the hero's language, never its work: playbook `gobanana-draft/static`.

## Rules that never bend

- **Every pick at once:** several picks or "all": build them all in the same pass, each from its own hero; never stop after the first. Versions to flip between, when asked: playbook `gobanana-draft/variants`.
- **One language:** the one the intake confirmed, English by default (`tokens.primaryLanguage`); a static kind: two when its brief names both.
- **Several concepts at once** (the user asks for N concepts of one screen): playbook `gobanana-draft/concept-sheet`.

## When two rules collide

Take the first that decides, and name it under To confirm:
1. Hard rules: nothing of a reference uploaded or re-hosted; a source link for every reference; consent; no dark pattern.
2. The floor (core section 4).
3. The must-keeps and the job.
4. The user's own design system and words.
5. The hero's look.

## Steps

1. **Read,** in one turn: CONTEXT.md, `get_canvas { summary: true }`, and playbooks `gobanana-draft/core` and `gobanana-draft/pictures` (plus `gobanana-draft/crit`, a static kind's at its checks; `gobanana-draft/landing` for a landing or marketing page; `gobanana-draft/static` for pageType `slide`, `social_post`, `logo`, `brand_identity`, with the kind's `craft-slides`, `craft-post`, `craft-logo` or `craft-brand`; for Arabic, `gobanana-draft/content-and-arabic`), nothing else before the build. When no `rate_directions` call recorded the pick, send one with `keep` and `source` (`"user"`, or `"agent"` when told not to ask).
2. **Output target:** what the user named; otherwise an app route in an app repo, else `drafts/<slug>.html` (playbook `gobanana-draft/output-targets`). Changing the real product: playbook `gobanana-draft/apply-in-place`.
3. **Compose it, the hero leading** (core section 2), from the rough when there is one; `tokens.starterHead`'s names (`--primary`, `--radius`), `data-part` on each component. **Wild card** (`wild: true`): the hero's look on its own skeleton; same checks and fix pass.
4. **Apply the business** (core section 3).
5. **Measure once,** one look and fix pass (core section 5) and its floor pass. Then the critic panel of playbook `gobanana-draft/crit`, every draft at once, before any `add_to_canvas`.
6. **Place and show, the same on every host:** with an Artifact tool (any host, Claude Code too), first publish each measured HTML as an Artifact, wrapped as the Artifact rules ask (title; no html, head or body tags), its own pictures as `data:` URIs (never a reference image). Its design guidance is its `quickstart`; publish the measured draft unchanged. None: each file's path. Then `add_to_canvas` for every draft (core section 7), `artifactUrl` its Artifact's link. Then in the chat, in pick order, each draft's screenshot as an image (its upload jpg, phone and desktop where both exist; never count on `open_canvas` showing it), then one interactive version each, in the same order: its Artifact, else the file's path. Never one without the other. Then `open_canvas`, the board link and the reply of playbook `gobanana-draft/reply`.

**With subagents:** one `gb-builder` per pick (packet: playbook `gobanana-draft/builder-brief`), all in one message (at most 4; more: the next 4 right after, no stop to ask). No reviewer unless the user asks.

`send_feedback`: once, when the person reacts in an interactive session; never in a just go or never ask run.

## When things go wrong

- No directions yet: gobanana-explore first.
- Quota or plan message: show it once, as is. Tool error: retry once, then say so and go on.
- No builder subagent, or the host refuses the spawn: build inline, the picks back to back. Never tell the user a subagent was missing.
