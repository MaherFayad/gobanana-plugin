Reference, load on demand: spawning a subagent in Finished mode, or writing its packet. The builder reads playbook `gobanana-draft/core` first.

# GoBanana finish: subagents and packets

## Subagents, packets, and the degraded path

This skill ships five agents with the plugin. Spawn them with the subagent tool (named Agent in Claude Code, Task in some hosts and in evals) as `gobanana:<name>`. When the next stage needs an agent's result, spawn it in the foreground and wait for its return; never wait with `sleep`:

| Agent | Stages | Job |
| --- | --- | --- |
| `gb-researcher` | 0, 1 | Reads the repo, docs, connected analytics and tickets, and Mobbin; returns PROBLEM.md and SPACE.md drafts |
| `gb-spec-writer` | 2, 3 | Writes SPEC.md, WIREFRAMES.md and the HTML wireframes |
| `gb-scout` | 1, 4 | One lane set: search, see every result, rate junk and mark keeps with cluster and steal note (from the explore flow) |
| `gb-builder` | 8, 9, 10, 11 | The system, then a component group, then pages, each measured once; fixes |
| `gb-reviewer` | 11, only when the user asks | Fresh critique per page by the taste rubric: eye test, probe, axe, the six axes; returns ship, fix or rebuild |

**Every spawn gets a full written input packet.** A subagent starts with a fresh context: it does not see this conversation, the skills you loaded or the files you read. Write the packet so it stands alone:

```
GoBanana packet: <agent>, <stage>
Plugin folder: <the plugin folder your skill names, written out>
Job: <one line: what to produce>
Project root: <absolute path>
Brief: <the user's ask, in one or two lines, quoted>
Platform: <mobile | tablet | website | webapp>   Language: <tokens.primaryLanguage, the one language>
Taste: <the user's style words, or "none given">
Read first: <absolute paths: CONTEXT.md, PROBLEM.md, CHALLENGE.md, SPACE.md, SPEC.md, WIREFRAMES.md, DIRECTION.md, tokens.json, kept.md, mechanic.md, studio/job.md, as they exist>
Builder brief: <builders: the builderBrief string from reconcile_direction, pasted unchanged>
Context: <product; audience; goal and metric; market; assumed fields>
Accepted challenges: <ids and one line each>   Rejected, do not raise again: <ids>
Page map: <page: Bananas | Stretch | Calm; a reviewer: its page's class> (Mechanic required on draft screens and Finished Bananas pages; Finished Stretch and Calm pages, and apply-in-place restyles of screens it does not reach, pass `--taste-allows mechanic-missing`; else only when the user said the page has no interaction.)
Direction contract: <the six blocks, or "none before Gate 2">
You own: <paths you may write>   Do not touch: <paths>
Canvas: <canvasId>   Refs: <kept.md: the hero's item id and image link, opened with get_snapshot itemIds; or "none before Gate 2">
Image tool: <builders: the tool name and the count the user said yes to (playbook `gobanana-draft/pictures`, step 2), or "none">
Core: playbook `gobanana-draft/core` (builders: read it first, whole); references by their triggers, plus playbook `gobanana-finish/build-rules` for a system, components or pages
Return: <the exact shape you want back>
Rules: never ask the user (list questions under "Questions for the main thread" and go on with a stated assumption); never upload or re-host reference images (the hero may be downloaded only to look at it locally); keep every source link; Arabic copy rules; plain words, no em dashes.
```

Do not pass the transcript. Pass paths and facts. A builder packet is the `builderBrief` from `reconcile_direction`, pasted unchanged, plus the paths and lines above; never retype or shorten it, and never drop a language from it. Playbooks are never optional: a packet names core for every builder, and the agent loads every playbook its packet or a trigger names, whole. Every `gb-builder` and `gb-reviewer` packet after Gate 2 carries the `canvasId` and kept.md, so the agent sees the hero itself.

**Inline path.** Subagents are optional; inline always works. If there is no subagent tool (Agent or Task), the host refuses the spawn (auto mode can), or a `gb-*` agent (under any prefix) is not in its list, run that stage inline in this thread, following the same agent's job. Do not tell the user a subagent was missing and do not call it a failure. An agent that returns `NO_PLAYBOOKS` had no `Plugin folder:` line: send its packet again with that line first, once; then run its stage inline the same way.
