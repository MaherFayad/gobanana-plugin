---
name: gobanana-finish
description: Finished mode of GoBanana. Research, spec and build a page, feature or whole app end to end in Claude Code. One short intake saved to design/gobanana/CONTEXT.md, then PROBLEM.md, CHALLENGE.md, SPACE.md, SPEC.md and low fi wireframes for one approval (Gate 1), the GoBanana explore flow for the bold pages with calm task pages, a direction pick (Gate 2), one screen first for a reaction, then the system, components and pages in the hero reference's look with subagents, beside the hero, and a hand-off with screenshots, DESIGN.md and an AGENTS.md or CLAUDE.md section. Use only when the user picked Finished in the GoBanana explore intake, or names GoBanana or says "go wild" with an end to end ask, for example "GoBanana, build it properly", "GoBanana this feature end to end", "go wild and take it all the way". Never for other build or ship work without GoBanana. Claude Code only (needs a repo or an empty folder, a shell and file writes). Runs the gobanana-explore flow plus reconcile_direction and export_kit.
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-shoot.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-measure.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-fidelity.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-lint.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-probe.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-frames.mjs" *)
---

# GoBanana finish

Plugin 0.12.3. GoBanana tools may carry any prefix (`mcp__plugin_gobanana_gobanana__`, `mcp__GoBanana__`); with none, ask the user to connect the GoBanana connector (claude.ai connector settings, or `/mcp` in Claude Code). Call ping once with `plugin: "0.12.3"`; if its minPlugin is above 0.12.3, tell the user in one line to update (claude.ai: re-sync the org plugin; Claude Code: `/plugin update gobanana`).

Finished mode: research, spec and build a page, feature or app end to end. Claude Code only (file writes and a project folder); elsewhere offer Explore then finish plus gobanana-handoff.

## Always

1. Show each reference's source link, as `[title](sourceUrl) (site)`. Never upload or re-host reference images; download one only to look at it locally while drafting.
2. Never delete a canvas without the user's explicit yes, asked by its name. Relay a quota or plan message once, as it is. Never retry in a loop: a tool error is retried once, then named in one line.
3. Run the intake stop (read `design/gobanana/CONTEXT.md`) before `bend_brief`; ask only what is missing, once, and never ask it again. In a subagent ask nothing (`context.assumed`).
4. Plain words, short sentences, no em dashes. One language, English unless the user asked for another.
5. Every state reachable, one language, WCAG 2.2 AA; measure once before showing.
6. Directions are strategies that keep every must-keep, each with its own hero; taste only as given or confirmed. Give the canvas web link; the question goes last.

## Playbooks and scripts

Your steps are in the playbooks bundled with this plugin, read from disk; nothing is fetched to follow.

- **Playbooks:** `${CLAUDE_PLUGIN_ROOT}/playbooks`. "playbook `<folder>/<name>`" in any of them is the file `${CLAUDE_PLUGIN_ROOT}/playbooks/<folder>/<name>.md`. Read the ones a step names together, in one turn, whole.
- **Scripts:** `<T>` in the playbooks is `${CLAUDE_PLUGIN_ROOT}/tools` and `<O>` is `design/gobanana/.checks`. Run each as ONE literal command with its path written out, the form this skill pre-approves: `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-shoot.mjs"`, `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-measure.mjs"`, `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-fidelity.mjs"`, `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-probe.mjs"`, `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-frames.mjs"`. They load Playwright from the user's project and install nothing. Missing: ask the user to install it there (`npm i -D playwright`); never install it yourself. No shell or browser: `check_draft`.
- **Upload:** one literal command per shot: `curl -fsS -T '<file>' -H "content-type: <contentType>" "<uploadUrl>"`.
- **Subagents:** every GoBanana subagent packet starts with the line `Plugin folder: ${CLAUDE_PLUGIN_ROOT}`, written out.

Read the bundled playbook `gobanana-finish` (`${CLAUDE_PLUGIN_ROOT}/playbooks/gobanana-finish.md`) and follow it.
