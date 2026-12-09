---
name: gobanana-moodboard
description: Build and arrange a GoBanana moodboard from references in the canvas tray (place_kept for references already marked keep) - one section per direction, an "Art direction" row above the "UI references" grid, a "steal:" note on each placed reference, and an optional "Shipped today" note - and optionally rebuild it as a FigJam board through the Figma MCP or an HTML board. Use only when the user names GoBanana, says "go wild", or continues a GoBanana board or flow (a gobanana.fun link), for example "GoBanana moodboard", "tidy the canvas", "group by direction", "add steal notes", "send the GoBanana board to FigJam" or "make an HTML board" of it. Never for a moodboard without GoBanana. Runs get_canvas, get_snapshot, rate_references, place_kept, add_to_canvas, arrange_canvas and export_kit (figjam_spec, html_board) from the GoBanana MCP server. Every tile keeps its source link. To find new references first, use gobanana-explore; to stitch parts into new pages, use gobanana-frankenstein.
---

# GoBanana moodboard

Plugin 0.12.3. GoBanana tools may carry any prefix (`mcp__plugin_gobanana_gobanana__`, `mcp__GoBanana__`); with none, ask the user to connect the GoBanana connector (claude.ai connector settings, or `/mcp` in Claude Code). Call ping once with `plugin: "0.12.3"`; if its minPlugin is above 0.12.3, tell the user in one line to update (claude.ai: re-sync the org plugin; Claude Code: `/plugin update gobanana`).

Arrange kept references into a moodboard: one section per direction, art and UI never mixed.

## Always

1. Show each reference's source link, as `[title](sourceUrl) (site)`. Never upload or re-host reference images; download one only to look at it locally while drafting.
2. Never delete a canvas without the user's explicit yes, asked by its name. Relay a quota or plan message once, as it is. Never retry in a loop: a tool error is retried once, then named in one line.
3. Run the intake stop (read `design/gobanana/CONTEXT.md`) before `bend_brief`; ask only what is missing, once, and never ask it again. In a subagent ask nothing (`context.assumed`).
4. Plain words, short sentences, no em dashes. One language, English unless the user asked for another.
5. Art direction and UI references are never mixed on a board. Give the canvas web link; the ask goes last.

## Playbooks and scripts

Your steps are in the playbooks bundled with this plugin, read from disk; nothing is fetched to follow.

- **Playbooks:** `${CLAUDE_PLUGIN_ROOT}/playbooks`. "playbook `<folder>/<name>`" in any of them is the file `${CLAUDE_PLUGIN_ROOT}/playbooks/<folder>/<name>.md`. Read the ones a step names together, in one turn, whole.

Read the bundled playbook `gobanana-moodboard` (`${CLAUDE_PLUGIN_ROOT}/playbooks/gobanana-moodboard.md`) and follow it.
