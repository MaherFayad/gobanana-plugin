---
name: gobanana-frankenstein
description: Frankenstein it - cut the best parts out of the references on a GoBanana board (a nav here, a hero there, cards from a third) and stack them into several Frankenstein page variants, each part a crop rectangle with a role, theme, "steal:" note and source link. A structure sketch for ideas; the look comes later from the direction's hero reference. Use only when the user names GoBanana, says "go wild", or continues a GoBanana board or flow (a gobanana.fun link), for example "frankenstein it", "frankenstein page", "nav from this, hero from that" on the board, "make new layouts from my GoBanana board" or "remix this Frankenstein page". Never for other layout or wireframe work. Runs get_canvas, cut_parts, frankenstein_page, update_frankenstein, remix_frankenstein, open_canvas, reconcile_direction and export_kit (stitch_md, wireframe_html). Use gobanana-explore when the board is empty and gobanana-build to turn a page into a checked screen.
---

# GoBanana Frankenstein it

Plugin 0.12.1. GoBanana tools may carry any prefix (`mcp__plugin_gobanana_gobanana__`, `mcp__GoBanana__`); with none, ask the user to connect the GoBanana connector (claude.ai connector settings, or `/mcp` in Claude Code). Call ping once with `plugin: "0.12.1"`; if its minPlugin is above 0.12.1, tell the user in one line to update (claude.ai: re-sync the org plugin; Claude Code: `/plugin update gobanana`).

Cut the best parts out of a board's references and stack them into Frankenstein page variants. A structure sketch for ideas; the look comes later from the direction's hero.

## Always

1. Show each reference's source link, as `[title](sourceUrl) (site)`. Never upload or re-host reference images; download one only to look at it locally while drafting.
2. Never delete a canvas without the user's explicit yes, asked by its name. Relay a quota or plan message once, as it is. Never retry in a loop: a tool error is retried once, then named in one line.
3. Run the intake stop (read `design/gobanana/CONTEXT.md`) before `bend_brief`; ask only what is missing, once, and never ask it again. In a subagent ask nothing (`context.assumed`).
4. Plain words, short sentences, no em dashes. One language, English unless the user asked for another.
5. Give the canvas web link; the ask goes last.

## Playbooks and scripts

Your steps are in the playbooks bundled with this plugin, read from disk; nothing is fetched to follow.

- **Playbooks:** `${CLAUDE_PLUGIN_ROOT}/playbooks`. "playbook `<folder>/<name>`" in any of them is the file `${CLAUDE_PLUGIN_ROOT}/playbooks/<folder>/<name>.md`. Read the ones a step names together, in one turn, whole.

Read the bundled playbook `gobanana-frankenstein` (`${CLAUDE_PLUGIN_ROOT}/playbooks/gobanana-frankenstein.md`) and follow it.
