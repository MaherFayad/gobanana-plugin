# GoBanana handoff

Turn one kept direction into the files a coding tool needs to build its page or two, and nothing more. The pack is scoped: it applies only to the named pages, inherits the project's design system, and does not change it.

## Ground rules

- **Page scope** (`scope: "page"`), unless the user asks in so many words for the direction to become the product's system (`scope: "system"`). The `system` format follows `context.hasSystem` on its own: true, page overrides; false (no system of its own), the product's full system.
- **Write each file at its returned `path`.** Create folders as needed.
- **Agent instruction files only on the user's ask.** An `AGENTS.md` or `CLAUDE.md` section, a Cursor rule or Copilot instructions are written only when the user asked for them in this conversation; show the exact block and its path first, then write it. Never write `.claude/settings` or any settings file.
- **Never overwrite `AGENTS.md` or `CLAUDE.md`.** Merge one section between `<!-- gobanana:<slug> -->` and `<!-- /gobanana:<slug> -->` markers. Text outside the markers stays byte for byte. Never touch `.github/copilot-instructions.md`, global Cursor rules, the project's own `DESIGN.md`, tokens or theme.
- **Files that GoBanana owns** (`design/explorations/<slug>/*`, `.cursor/rules/gobanana-<slug>.mdc`, `.github/instructions/gobanana-<slug>.instructions.md`): if one already exists from an earlier export, show what changes and ask before replacing it.
- **No reference images in the repo.** The files link to sources; never download or save images.
- **Arabic copy rules,** when the pages have Arabic: noun-form labels (الدفع, ملخص الرحلة), no diacritics, Western digits (0 to 9), Latin IATA codes (RUH, DXB). Put them in BUILD-PROMPT.md if the export does not already say so.
- Plain words, no em dashes.

## Steps

### 1. Pick the direction and pages

Use the `canvasId` from this conversation, or ask. Call `get_canvas` with `summary: true` first (ids, titles, roles, notes and directionIds only); read the full view only for the items you need. Pick the kept direction (`directionId`); if several are kept and the user did not say, ask which one. Without a `directionId`, several kept directions export one folder each, never merged: hand off and build one direction at a time. Pages: the direction's `pages`, or the routes the user names. Map them to the project's real routes or globs when you can see the code (`app/pricing/page.tsx`, `src/pages/onboarding/**`). Ask one question only if you cannot tell.

### 2. Detect the coding tools

Look in the repo, then confirm in one line ("I see Cursor and Claude Code; set up a rule for each?"). The agent instruction formats (`claude_md`, `cursor_rules`, `copilot`, `agents_md`) go in only on a yes or when the user named them.

| Sign in the repo | Tool | Formats |
| --- | --- | --- |
| `CLAUDE.md`, `.claude/` | Claude Code | `claude_md` |
| `.cursor/`, `.cursorrules` | Cursor | `cursor_rules` |
| `.github/copilot-instructions.md`, `.github/instructions/` | GitHub Copilot | `copilot` |
| `AGENTS.md` | Codex and other AGENTS.md readers | `agents_md` |
| `lovable-tagger` in package.json, a Lovable remote, or the user says Lovable | Lovable | `build_prompt` (paste it) |
| the user says v0, or a v0 link | v0 | `build_prompt` (paste it) |

Always include `system` (one install command for the theme, fonts and the pack files: never re-derive tokens by hand), `direction_md` and `build_prompt`; add `heroui_theme` when `package.json` has `@heroui/react`, `daisyui_theme` when it has `daisyui`, and `review` only when the user wants a checklist (Pro). Add `design_md` when the user wants a DESIGN.md too. When the canvas has Frankenstein pages (stitches in `get_canvas`) and the user wants to build one, add `stitch_md` (FRANKENSTEIN.md, Free) and, on Pro, `wireframe_html` (frankenstein-wireframe.html); with no kept direction, export only those two plus `build_prompt` and leave out `directionId`.

### 3. Reconcile, then export

Call `reconcile_direction` with `canvasId` and `directionId` first. It reads the colors of the direction's placed images (great ratings count more), saves the palette with WCAG checks (ship at 4.5:1 for text, 3:1 for UI parts) and rewrites the spec's color line, so the pack matches the board. Tell the user about every conflict it lists. (`export_kit` also reconciles a direction that changed since its last run.) Already run in this conversation for this direction (the draft step ran it) and nothing on the board changed since (no rating, placement, keep or hero change): that run counts; skip the call and name its conflicts from it.

Call `export_kit` with `canvasId`, `directionId`, `pages`, `scope: "page"` and the `formats` from step 2. Every file comes back with `name`, `path` and `content`. Small files come inline; a larger one comes with a `url` and a ready curl line in the summary (step 4). Files past the 20k inline cap without a link come in the calls it names: make each with the same arguments and that call's `file` list. DESIGN.md names the direction's type pair for the page's one language: the hero class's pair, or another distinctive pair in that class that the page loads; keep it, never swap in Inter, Roboto or Arial.

| Format | File and path | Plan |
| --- | --- | --- |
| `system` | the install command, `npx shadcn@4.23.0 add https://gobanana.fun/r/<token>/system.json` (run `npx shadcn@4.23.0 init` first in a project with no `components.json`) | Free |
| `heroui_theme`, `daisyui_theme` | the same values as a HeroUI or daisyUI theme file, at its `path` | Free |
| `direction_md` | `design/explorations/<slug>/DIRECTION.md`: the full visual spec | Free |
| `build_prompt` | `design/explorations/<slug>/BUILD-PROMPT.md`: paste into Claude Code, Cursor, v0 or Lovable | Free |
| `design_md` | `design/explorations/<slug>/DESIGN.md`: scoped tokens as overrides | Free |
| `review` | `design/explorations/<slug>/REVIEW.md`: checklist for build then critique | Pro |
| `cursor_rules` | `.cursor/rules/gobanana-<slug>.mdc`, with `globs` for the pages | Pro |
| `copilot` | `.github/instructions/gobanana-<slug>.instructions.md`, with `applyTo` for the pages | Pro |
| `agents_md` | a section for `AGENTS.md` | Pro |
| `claude_md` | a section for `CLAUDE.md` | Pro |
| `stitch_md` | `design/explorations/<slug>/FRANKENSTEIN.md`: a skeleton per Frankenstein page with source links | Free |
| `wireframe_html` | `design/explorations/<slug>/frankenstein-wireframe.html`: grey boxes, no reference images | Pro |

### 4. Write the files

- Inline files: write each at its `path`. Files with a `url`: run the summary's curl line for each from the project root (it creates the folders); never re-type a file. AGENTS.md and CLAUDE.md always come inline: merge them by their markers.
- `agents_md` and `claude_md`: if the file exists, merge the section inside its markers (replace only the text between markers for the same slug). If it does not exist, create it with just the section. Show the user the diff for any file that existed before.
- If DESIGN.md or DIRECTION.md sits elsewhere, fix the pointers in the other files.

### 5. Report

The install command first, ready to paste (run it yourself only when the user asks), then a short list of written files with paths, then one line on scope: "These apply only to /pricing and /launch. They inherit your design system and do not change it." Then how to use them:

- **Claude Code, Codex:** they read the AGENTS.md or CLAUDE.md section on their own; or paste BUILD-PROMPT.md.
- **Cursor:** the rule attaches when you edit files matching the globs.
- **Copilot:** the instructions apply to files matching `applyTo`.
- **v0, Lovable:** paste BUILD-PROMPT.md into a new chat.

BUILD-PROMPT.md starts with the steps before any code: look at each Frankenstein page (get_snapshot) and the part notes first. Offer next: build the page now, then grade it (gobanana-critique). When you, the same agent, build it now: read playbook `gobanana-draft` and follow it; to change the real page rather than build beside it, also read playbook `gobanana-draft/apply-in-place`.

## On the Free plan

`review`, `cursor_rules`, `copilot`, `agents_md` and `claude_md` are Pro. The export returns the free files and a plan message for the rest. Write `DIRECTION.md` and `BUILD-PROMPT.md` (and `DESIGN.md` if asked), relay the plan message once with its link, and say that BUILD-PROMPT.md works in any tool by pasting it. Do not retry. If the user asks, add a two-line pointer by hand to their AGENTS.md or CLAUDE.md, inside the markers: which pages, and "read design/explorations/<slug>/DIRECTION.md first".

## When things go wrong

- **No kept direction on the canvas:** run gobanana-explore first, or ask the user to keep one.
- **Quota or plan message:** show it as is, with its link, once. Do not retry or loop.
- **Tool error or timeout:** retry once at most, then tell the user in one line.

Read playbook `gobanana-handoff/harness` for what each file holds and how each tool picks it up.
