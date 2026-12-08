---
name: gobanana-agents-md
description: Add a scoped GoBanana section to the project's AGENTS.md (and optionally CLAUDE.md) that tells coding agents how to build one wild page or two from a kept direction - which routes it covers, where its DIRECTION.md and DESIGN.md live, ship vs explore colors, and never copying reference images - without touching the project's global rules. Use only when the user names GoBanana, says "go wild", or continues a GoBanana board or flow (a gobanana.fun link), for example "GoBanana section in AGENTS.md", "tell Codex or Claude Code how to build this GoBanana page" or "make my agents follow this direction" after a GoBanana flow. Never for other AGENTS.md or CLAUDE.md work. Runs export_kit (agents_md, claude_md) from the GoBanana MCP server. For every coding tool at once (Cursor rules, Copilot, build prompt) use gobanana-handoff.
---

# GoBanana AGENTS.md

Plugin 0.12.1. GoBanana tools may carry any prefix (`mcp__plugin_gobanana_gobanana__`, `mcp__GoBanana__`); with none, ask the user to connect the GoBanana connector (claude.ai connector settings, or `/mcp` in Claude Code). Call ping once with `plugin: "0.12.1"`; if its minPlugin is above 0.12.1, tell the user in one line to update (claude.ai: re-sync the org plugin; Claude Code: `/plugin update gobanana`).

A scoped section for `AGENTS.md` (and `CLAUDE.md` when the project has one) that tells coding agents how to build the direction's pages. The user asked for it; nothing else in those files changes.

## Always

1. Show each reference's source link, as `[title](sourceUrl) (site)`. Never upload or re-host reference images; download one only to look at it locally while drafting.
2. Never delete a canvas without the user's explicit yes, asked by its name. Relay a quota or plan message once, as it is. Never retry in a loop: a tool error is retried once, then named in one line.
3. Run the intake stop (read `design/gobanana/CONTEXT.md`) before `bend_brief`; ask only what is missing, once, and never ask it again. In a subagent ask nothing (`context.assumed`).
4. Plain words, short sentences, no em dashes. One language, English unless the user asked for another.
5. Only when the user asked for it: show the exact block and its path first, then merge one marked section; never overwrite the file.

## Playbooks and scripts

Your steps are in the playbooks bundled with this plugin, read from disk; nothing is fetched to follow.

- **Playbooks:** `${CLAUDE_PLUGIN_ROOT}/playbooks`. "playbook `<folder>/<name>`" in any of them is the file `${CLAUDE_PLUGIN_ROOT}/playbooks/<folder>/<name>.md`. Read the ones a step names together, in one turn, whole.

Read the bundled playbook `gobanana-agents-md` (`${CLAUDE_PLUGIN_ROOT}/playbooks/gobanana-agents-md.md`) and follow it.
