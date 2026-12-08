---
name: gobanana-critique
description: Build then critique - grade a built page by the GoBanana taste rubric (good design and the AI look list, never likeness to a reference) and its direction's job and must-keeps, then the checklist. Takes the page as a URL, a local dev server or a screenshot, gets the REVIEW.md checklist from the direction, screenshots the page at the brief's sizes (phone app 390x844, desktop app or wall screen 1440x900, landing page both) with any browser tool (Playwright MCP, Chrome tools, npx playwright), grades each item pass or fix with evidence, lists the top 3 fixes, and offers to apply them inside the page scope only. Use only when the user names GoBanana, says "go wild", or continues a GoBanana board or flow (a gobanana.fun link), for example "critique this against the GoBanana direction", "GoBanana, grade my page", "does this match the direction" or "check the launch page against the board" after a GoBanana flow. Never for a plain design review without GoBanana. Runs get_canvas and export_kit (review).
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-shoot.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-measure.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-fidelity.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-lint.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-probe.mjs" *)
---

# GoBanana critique

Plugin 0.12.1. GoBanana tools may carry any prefix (`mcp__plugin_gobanana_gobanana__`, `mcp__GoBanana__`); with none, ask the user to connect the GoBanana connector (claude.ai connector settings, or `/mcp` in Claude Code). Call ping once with `plugin: "0.12.1"`; if its minPlugin is above 0.12.1, tell the user in one line to update (claude.ai: re-sync the org plugin; Claude Code: `/plugin update gobanana`).

Grade a built page against its direction, with evidence, then fix what matters inside the page only.

## Always

1. Show each reference's source link, as `[title](sourceUrl) (site)`. Never upload or re-host reference images; download one only to look at it locally while drafting.
2. Never delete a canvas without the user's explicit yes, asked by its name. Relay a quota or plan message once, as it is. Never retry in a loop: a tool error is retried once, then named in one line.
3. Run the intake stop (read `design/gobanana/CONTEXT.md`) before `bend_brief`; ask only what is missing, once, and never ask it again. In a subagent ask nothing (`context.assumed`).
4. Plain words, short sentences, no em dashes. One language, English unless the user asked for another.
5. Grade by the taste rubric, never by likeness to the hero, each item with evidence. Fixes stay inside the page scope, applied only after a yes. Give the canvas web link; one question goes last.

## Playbooks and scripts

Your steps are in the playbooks bundled with this plugin, read from disk; nothing is fetched to follow.

- **Playbooks:** `${CLAUDE_PLUGIN_ROOT}/playbooks`. "playbook `<folder>/<name>`" in any of them is the file `${CLAUDE_PLUGIN_ROOT}/playbooks/<folder>/<name>.md`. Read the ones a step names together, in one turn, whole.
- **Scripts:** `<T>` in the playbooks is `${CLAUDE_PLUGIN_ROOT}/tools` and `<O>` is `design/gobanana/.checks`. Run each as ONE literal command with its path written out, the form this skill pre-approves: `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-shoot.mjs"`, `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-measure.mjs"`, `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-fidelity.mjs"`, `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-probe.mjs"`. They load Playwright from the user's project and install nothing. Missing: ask the user to install it there (`npm i -D playwright`); never install it yourself. No shell or browser: `check_draft`.
- **Upload:** one literal command per shot: `curl -fsS -T '<file>' -H "content-type: <contentType>" "<uploadUrl>"`.

Read the bundled playbook `gobanana-critique` (`${CLAUDE_PLUGIN_ROOT}/playbooks/gobanana-critique.md`) and follow it.
