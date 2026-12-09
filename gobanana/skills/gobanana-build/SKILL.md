---
name: gobanana-build
description: Build one GoBanana Frankenstein page into a beautiful, checked screen. Rows become a region plan (what each region does, its source link), never a row by row collage; the hero reference's look is rebuilt, seen first-hand (never its wordmark, logo, copy, illustrations, photos or brand marks); the page's parts set what goes where, never their colours, type or pixels. Mechanic first, the whole screen crafted, rendered at the brief's sizes (tokens.viewports) in one language, measured once, shown, then a reaction asked for. Use only when the user names GoBanana, says "go wild", or continues a GoBanana board or flow (a gobanana.fun link), for example "build this Frankenstein page", "build the page from the GoBanana board", "turn the stitch into a screen", "build st_..." or "make the Frankenstein page real". Never for other build work. Runs get_canvas, reconcile_direction, get_snapshot and add_to_canvas. Use gobanana-frankenstein first when there is no page yet.
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-shoot.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-measure.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-fidelity.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-lint.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-probe.mjs" *)
---

# GoBanana build

Plugin 0.12.2. GoBanana tools may carry any prefix (`mcp__plugin_gobanana_gobanana__`, `mcp__GoBanana__`); with none, ask the user to connect the GoBanana connector (claude.ai connector settings, or `/mcp` in Claude Code). Call ping once with `plugin: "0.12.2"`; if its minPlugin is above 0.12.2, tell the user in one line to update (claude.ai: re-sync the org plugin; Claude Code: `/plugin update gobanana`).

A Frankenstein page is a structure sketch. Read its rows as a region plan and build ONE composed screen in the look of the direction's hero; never a row by row collage.

## Always

1. Show each reference's source link, as `[title](sourceUrl) (site)`. Never upload or re-host reference images; download one only to look at it locally while drafting.
2. Never delete a canvas without the user's explicit yes, asked by its name. Relay a quota or plan message once, as it is. Never retry in a loop: a tool error is retried once, then named in one line.
3. Run the intake stop (read `design/gobanana/CONTEXT.md`) before `bend_brief`; ask only what is missing, once, and never ask it again. In a subagent ask nothing (`context.assumed`).
4. Plain words, short sentences, no em dashes. One language, English unless the user asked for another.
5. The hero's look, one language, WCAG 2.2 AA; measure once before showing.
6. Place the build on the board (`add_to_canvas { type: "build" }` with gb-measure's measure) when you can screenshot. Give the canvas web link; ask for a reaction last.

## Playbooks and scripts

Your steps are in the playbooks bundled with this plugin, read from disk; nothing is fetched to follow.

- **Playbooks:** `${CLAUDE_PLUGIN_ROOT}/playbooks`. "playbook `<folder>/<name>`" in any of them is the file `${CLAUDE_PLUGIN_ROOT}/playbooks/<folder>/<name>.md`. Read the ones a step names together, in one turn, whole.
- **Scripts:** `<T>` in the playbooks is `${CLAUDE_PLUGIN_ROOT}/tools` and `<O>` is `design/gobanana/.checks`. Run each as ONE literal command with its path written out, the form this skill pre-approves: `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-shoot.mjs"`, `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-measure.mjs"`, `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-fidelity.mjs"`, `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-probe.mjs"`. They load Playwright from the user's project and install nothing. Missing: ask the user to install it there (`npm i -D playwright`); never install it yourself. No shell or browser: `check_draft`.
- **Upload:** one literal command per shot: `curl -fsS -T '<file>' -H "content-type: <contentType>" "<uploadUrl>"`.
- **Subagents:** every GoBanana subagent packet starts with the line `Plugin folder: ${CLAUDE_PLUGIN_ROOT}`, written out.

Read the bundled playbook `gobanana-build` (`${CLAUDE_PLUGIN_ROOT}/playbooks/gobanana-build.md`) and follow it.
