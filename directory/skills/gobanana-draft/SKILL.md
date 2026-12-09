---
name: gobanana-draft
description: Finish a picked GoBanana direction into one page or screen of any type (landing, app, dashboard, checkout, email) in two steps, a mix of its references (the hero's palette, type and mood; each keep lends one part in the hero's treatment; never a near copy), then the business (the product's content, must-keeps, idea, own wordmark and pictures); slides, posts, logos and brand sheets never copy a mark. One language (English unless asked), measured once, every pick built at once, placed on the board and shown in the chat. Use only when the user names GoBanana, says "go wild", or continues a GoBanana board or flow (a gobanana.fun link), for example "finish the pick", "draft 2 and 5" after GoBanana directions, an answer to "Which one should I finish?", "apply this direction to our checkout" or "show me versions" of a GoBanana draft. Never for a plain mockup or design ask without GoBanana. Runs get_canvas, reconcile_direction, get_snapshot and add_to_canvas. Use gobanana-explore when there are no directions yet.
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-shoot.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-measure.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-fidelity.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-lint.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-probe.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-motion.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-frames.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-canvas.mjs" *)
---

# GoBanana draft

Plugin 0.12.3. GoBanana tools may carry any prefix (`mcp__plugin_gobanana_gobanana__`, `mcp__GoBanana__`); with none, ask the user to connect the GoBanana connector (claude.ai connector settings, or `/mcp` in Claude Code). Call ping once with `plugin: "0.12.3"`; if its minPlugin is above 0.12.3, tell the user in one line to update (claude.ai: re-sync the org plugin; Claude Code: `/plugin update gobanana`).

## Always

1. Show each reference's source link, as `[title](sourceUrl) (site)`. Never upload or re-host reference images; download one only to look at it locally while drafting.
2. Never delete a canvas without the user's explicit yes, asked by its name. Relay a quota or plan message once, as is. Never retry in a loop: retry a tool error once, then name it.
3. Run the intake stop (read `design/gobanana/CONTEXT.md`) before `bend_brief`; ask only what is missing, once; never ask them again. In a subagent ask nothing (`context.assumed`).
4. Plain words, no em dashes. One language, English unless the user asked for another.
5. Hero craft; keeps lend a part each, never a near copy; no reference's wordmark, logo, copy, illustrations, photos or brand marks. Floor: WCAG 2.2 AA, body 16px or more; measure once before showing, with one look and fix pass.
6. Must-keeps stay; taste only as given or confirmed; nothing invented. The user's named output wins.
7. Build every pick in the same pass; a logo stops at 3 finalists to ask which to finish. Place each (`add_to_canvas { type: "build" }` with measure, fidelity and refsUsed: hero and every keep), show each screenshot in the chat; drafts: ONE Claude Design canvas; then the canvas web link (no `open_canvas`), one question.

## Playbooks and scripts

Your steps are in the playbooks bundled with this plugin, read from disk.

- **Playbooks:** `${CLAUDE_PLUGIN_ROOT}/playbooks`. "playbook `<folder>/<name>`" in any of them is the file `${CLAUDE_PLUGIN_ROOT}/playbooks/<folder>/<name>.md`. Read each named one whole.
- **Scripts:** `<T>` in the playbooks is `${CLAUDE_PLUGIN_ROOT}/tools` and `<O>` is `design/gobanana/.checks`. Run each as ONE literal command with its path written out, the form this skill pre-approves: `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-shoot.mjs"`, `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-measure.mjs"`, `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-fidelity.mjs"`, `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-probe.mjs"`, `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-motion.mjs"`, `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-frames.mjs"`, `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-canvas.mjs"`. They use the project's Playwright and install nothing. Missing: ask the user to install it there (`npm i -D playwright`); never install it yourself. No shell or browser: `check_draft`.
- **Upload:** one literal command per shot: `curl -fsS -T '<file>' -H "content-type: <contentType>" "<uploadUrl>"`.
- **Subagents:** every GoBanana subagent packet starts with the line `Plugin folder: ${CLAUDE_PLUGIN_ROOT}`, written out.

Read the bundled playbook `gobanana-draft` (`${CLAUDE_PLUGIN_ROOT}/playbooks/gobanana-draft.md`) and follow it.
