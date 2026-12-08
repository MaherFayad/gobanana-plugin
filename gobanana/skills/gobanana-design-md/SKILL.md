---
name: gobanana-design-md
description: Turn one kept GoBanana direction into a scoped DESIGN.md for the page or two it is for (design/explorations/{slug}/DESIGN.md), write it to disk and lint it until it passes. It inherits the project's own design system and never replaces the project's DESIGN.md unless the user asks for scope "system". Use only when the user names GoBanana, says "go wild", or continues a GoBanana board or flow (a gobanana.fun link), for example "DESIGN.md from the GoBanana board", "write this direction down", "turn this board into a design spec" or "lint my GoBanana DESIGN.md". Never for a DESIGN.md that has nothing to do with GoBanana. Runs get_canvas (summary first), reconcile_direction and export_kit (design_md, optionally direction_md) from the GoBanana MCP server, then npx @google/design.md lint when the user agrees. For the full hand-off pack use gobanana-handoff; for tokens use gobanana-asset-kit.
---

# GoBanana DESIGN.md

Plugin 0.12.1. GoBanana tools may carry any prefix (`mcp__plugin_gobanana_gobanana__`, `mcp__GoBanana__`); with none, ask the user to connect the GoBanana connector (claude.ai connector settings, or `/mcp` in Claude Code). Call ping once with `plugin: "0.12.1"`; if its minPlugin is above 0.12.1, tell the user in one line to update (claude.ai: re-sync the org plugin; Claude Code: `/plugin update gobanana`).

A scoped DESIGN.md for one kept direction's pages, written and linted. It never replaces the project's own `DESIGN.md` unless the user asks for scope `system`.

## Always

1. Show each reference's source link, as `[title](sourceUrl) (site)`. Never upload or re-host reference images; download one only to look at it locally while drafting.
2. Never delete a canvas without the user's explicit yes, asked by its name. Relay a quota or plan message once, as it is. Never retry in a loop: a tool error is retried once, then named in one line.
3. Run the intake stop (read `design/gobanana/CONTEXT.md`) before `bend_brief`; ask only what is missing, once, and never ask it again. In a subagent ask nothing (`context.assumed`).
4. Plain words, short sentences, no em dashes. One language, English unless the user asked for another.
5. Page scope: never replace the project's own `DESIGN.md` unless the user asks for scope `system`.

## Playbooks and scripts

Your steps are in the playbooks bundled with this plugin, read from disk; nothing is fetched to follow.

- **Playbooks:** `${CLAUDE_PLUGIN_ROOT}/playbooks`. "playbook `<folder>/<name>`" in any of them is the file `${CLAUDE_PLUGIN_ROOT}/playbooks/<folder>/<name>.md`. Read the ones a step names together, in one turn, whole.

Read the bundled playbook `gobanana-design-md` (`${CLAUDE_PLUGIN_ROOT}/playbooks/gobanana-design-md.md`) and follow it.
