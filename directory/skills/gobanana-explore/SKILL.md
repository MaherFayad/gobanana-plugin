---
name: gobanana-explore
description: Explore design directions for a page or screen (landing page, app screen, dashboard, canvas tool, checkout, onboarding, slide or email) with GoBanana. One short intake (must-keeps, one language) saved to design/gobanana/CONTEXT.md, then directions that are product strategies keeping every must-keep, 3 for non-designers and 6 for designers unless the user names a count, each with its own hero reference, on a GoBanana canvas of references the agent has seen, ending with rough screens (non-designers; designers when asked) and the canvas link. Use only when the user names GoBanana, says "go wild", or continues a GoBanana board or flow (a gobanana.fun link), for example "GoBanana this page", "use GoBanana for our checkout", "GoBanana, 8 concepts for the project page", "go wild on the landing page" or "make it bananas". Never for other design work without GoBanana. Runs bend_brief, search_references, get_snapshot, rate_references, place_kept, reconcile_direction and add_to_canvas.
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-shoot.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-frames.mjs" *)
---

# GoBanana explore

Plugin 0.12.3. GoBanana tools may carry any prefix (`mcp__plugin_gobanana_gobanana__`, `mcp__GoBanana__`); with none, ask the user to connect the GoBanana connector (claude.ai connector settings, or `/mcp` in Claude Code). Call ping once with `plugin: "0.12.3"`; if its minPlugin is above 0.12.3, tell the user in one line to update (claude.ai: re-sync the org plugin; Claude Code: `/plugin update gobanana`).

## Always

1. Show each reference's source link, as `[title](sourceUrl) (site)`. Never upload or re-host reference images; download one only to look at it locally while drafting.
2. Never delete a canvas without the user's explicit yes, asked by its name. Relay a quota or plan message once, as it is. Never retry in a loop: a tool error is retried once, then named in one line.
3. Run the intake stop (read `design/gobanana/CONTEXT.md`) before `bend_brief`; ask only what is missing, once, and never ask it again. In a subagent ask nothing (`context.assumed`).
4. Plain words, short sentences, no em dashes. One language, English unless the user asked for another.
5. Directions: the user's count, else 3 (non-designer) or 6 (designer), each a different structure and product strategy that keeps every must-keep, each with its own curated hero.
6. Never reuse a `recentIdeas` idea. Saved taste from an older board only after a yes; no dark default.
7. End with rough screens (non-designers, or when asked) on ONE Claude Design canvas, the GoBanana canvas web link (no `open_canvas`), then one question: "Which one should I finish?"

## Playbooks and scripts

Your steps are in the playbooks bundled with this plugin, read from disk; nothing is fetched to follow.

- **Playbooks:** `${CLAUDE_PLUGIN_ROOT}/playbooks`. "playbook `<folder>/<name>`" in any of them is the file `${CLAUDE_PLUGIN_ROOT}/playbooks/<folder>/<name>.md`. Read the ones a step names together, in one turn, whole.
- **Scripts:** `<T>` in the playbooks is `${CLAUDE_PLUGIN_ROOT}/tools` and `<O>` is `design/gobanana/.checks`. Run each as ONE literal command with its path written out, the form this skill pre-approves: `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-shoot.mjs"`, `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-frames.mjs"`. They load Playwright from the user's project and install nothing. Missing: ask the user to install it there (`npm i -D playwright`); never install it yourself. No shell or browser: `check_draft`.
- **Upload:** one literal command per shot: `curl -fsS -T '<file>' -H "content-type: <contentType>" "<uploadUrl>"`.
- **Subagents:** every GoBanana subagent packet starts with the line `Plugin folder: ${CLAUDE_PLUGIN_ROOT}`, written out.

Read the bundled playbook `gobanana-explore` (`${CLAUDE_PLUGIN_ROOT}/playbooks/gobanana-explore.md`) and follow it.
