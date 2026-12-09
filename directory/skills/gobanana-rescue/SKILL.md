---
name: gobanana-rescue
description: Rescue the design of an app that is already live with GoBanana. Audits the key screens with evidence (screenshots, measured accessibility fixes, a style inventory of the colors, sizes and spacings really used, a UX review), scores them in design/gobanana/rescue/AUDIT.md and on the board, then offers a low-risk clean-up (same layout, tidy tokens) or a re-imagine of one screen with GoBanana directions, rolled out one screen at a time on a throwaway branch with before and after side by side. Use only when the user names GoBanana or continues a GoBanana flow, for example "GoBanana, our app looks bad", "fix our app's design with GoBanana", "audit my UI with GoBanana", "glow up our app, GoBanana", "GoBanana، شكل تطبيقنا ضعيف", "راجع تصميم تطبيقنا بـ GoBanana", "أنقذ تصميم تطبيقنا بـ GoBanana". Never for other design work without GoBanana. Runs new_canvas, get_upload_link and add_to_canvas.
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-shoot.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-measure.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-inventory.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/tools/gb-probe.mjs" *)
---

# GoBanana rescue

Plugin 0.12.2. GoBanana tools may carry any prefix (`mcp__plugin_gobanana_gobanana__`, `mcp__GoBanana__`); with none, ask the user to connect the GoBanana connector (claude.ai connector settings, or `/mcp` in Claude Code). Call ping once with `plugin: "0.12.2"`; if its minPlugin is above 0.12.2, tell the user in one line to update (claude.ai: re-sync the org plugin; Claude Code: `/plugin update gobanana`).

Audit a live app's key screens with evidence, then a low-risk clean-up or a re-imagine of one screen.

## Always

1. Show each reference's source link, as `[title](sourceUrl) (site)`. Never upload or re-host reference images; download one only to look at it locally while drafting.
2. Never delete a canvas without the user's explicit yes, asked by its name. Relay a quota or plan message once, as it is. Never retry in a loop: a tool error is retried once, then named in one line.
3. Run the intake stop (read `design/gobanana/CONTEXT.md`) before `bend_brief`; ask only what is missing, once, and never ask it again. In a subagent ask nothing (`context.assumed`).
4. Plain words, short sentences, no em dashes. One language, English unless the user asked for another.
5. Never screenshot or upload screens with real customer data: demo, staging or seed data only; ask once when unsure.
6. Work on a throwaway git branch. Never change the shared theme without the user's explicit yes. Give the canvas web link, then one question.

## Playbooks and scripts

Your steps are in the playbooks bundled with this plugin, read from disk; nothing is fetched to follow.

- **Playbooks:** `${CLAUDE_PLUGIN_ROOT}/playbooks`. "playbook `<folder>/<name>`" in any of them is the file `${CLAUDE_PLUGIN_ROOT}/playbooks/<folder>/<name>.md`. Read the ones a step names together, in one turn, whole.
- **Scripts:** `<T>` in the playbooks is `${CLAUDE_PLUGIN_ROOT}/tools` and `<O>` is `design/gobanana/.checks`. Run each as ONE literal command with its path written out, the form this skill pre-approves: `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-shoot.mjs"`, `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-measure.mjs"`, `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-inventory.mjs"`, `node "${CLAUDE_PLUGIN_ROOT}/tools/gb-probe.mjs"`. They load Playwright from the user's project and install nothing. Missing: ask the user to install it there (`npm i -D playwright`); never install it yourself. No shell or browser: `check_draft`.
- **Upload:** one literal command per shot: `curl -fsS -T '<file>' -H "content-type: <contentType>" "<uploadUrl>"`.

Read the bundled playbook `gobanana-rescue` (`${CLAUDE_PLUGIN_ROOT}/playbooks/gobanana-rescue.md`) and follow it.
