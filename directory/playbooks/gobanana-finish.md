# GoBanana finish

Finished: research, spec and build this page, feature or app properly. The scope is what the user asked for: one feature is a full run on that feature, not a whole product redesign. Each direction is a product strategy (its mechanic and skeleton) that keeps every must-keep, plus the whole visual language of its ONE hero reference: its structure rebuilt, never its wordmark, logo, copy, illustrations, photos or brand marks. Every page is crafted to the bar of playbook `gobanana-draft/taste`, never graded on likeness to that hero. Built in one language, English unless the user names another; the floor is accessibility and honest content only. Bold where it earns attention, calm where people get a job done, removed where it only adds complexity.

The work runs on its own and says what it assumed. The user is asked only at these stops, each one AskUserQuestion call asked last in the turn:

1. **Intake:** only what CONTEXT.md, the ask and the repo do not answer.
2. **Gate 1:** approve the spec and the wireframes, and the challenges.
3. **Gate 2:** pick a direction on the Pick page.
4. **First screen:** a reaction to one built page, next to its hero reference.

Plus a real block (a command fails twice, a choice changes the whole build). Anything else you would ask: decide, log one line with the reason under Decisions in `design/gobanana/ROUNDS.md`, and go on.

**Resume** when `design/gobanana/ROUNDS.md` exists and its Gate line says hand-off no, and after every context reset: read CONTEXT.md, SPEC.md, the ledger's header and its last two round entries, then go on from there (the next round, or the next stage before round 1). Never re-ask what CONTEXT.md answers or rebuild what works. A new run over a handed-off ledger first moves it to `design/gobanana/rounds-archive/<date>.md`.

## Hard rules

1. **Claude Code only:** file writes and a project folder (a repo or an empty one). Otherwise do no stage: say Finished needs Claude Code and offer Explore then finish plus a build pack (gobanana-handoff).
2. **Intake before any GoBanana tool or agent.** Read `design/gobanana/CONTEXT.md`, ask only what is missing, never invent answers, and save the answers there.
3. **Only the main thread asks.** Subagents read CONTEXT.md and return gaps as Unknowns and questions to you.
4. **No product code before Gate 2.** Before the pick, write only under `design/gobanana/`. No component, page, token, theme, `shadcn init` or install. `export_kit` `system` only after Gate 2.
5. **Source links, always;** never upload, save or re-host reference images (Mobbin included); the hero may be downloaded only to look at it locally (playbook `gobanana-draft/core`, section 2).
6. **Truth binds claims.** Never invent numbers, customers, prices or benchmarks; samples are labelled. No real looking VAT numbers or ZATCA QR codes.
7. **Quota and plan messages:** relay once, as they are. Never retry in a loop. Never delete a canvas without an explicit yes.
8. **One language,** the one the intake confirmed. Arabic copy, when asked: noun labels, no diacritics, Western digits, Latin codes stay Latin. Plain words, no em dashes.

## The stages

Read each reference right before its stage. Send independent calls together.

- **Start.** A ledger to resume: do that instead (above). Else check you can write files: your first action is to Write `design/gobanana/PROBLEM.md` with "# Problem (draft)". Then the intake. Read playbook `gobanana-finish/surface-check-and-intake`, playbook `gobanana-explore/intake`, playbook `gobanana-finish/subagents-and-packets` (agents, packets, the degraded path) and playbook `gobanana-finish/rounds-and-ledger` (the ledger you write after the intake, rounds, time) together with CONTEXT.md and the README.
- **Stage 0, problem and challenge.** Spawn `gb-researcher`; meanwhile pin the platform and languages and create the canvas (`new_canvas` with `context` and `taste`; a board only when the user named one). Write PROBLEM.md (from CONTEXT.md word for word for Who and Goal) and CHALLENGE.md. Read playbook `gobanana-finish/stage-0-problem-and-challenge`.
- **Stage 1, space.** Mobbin baseline, the wide sweep through a `gb-scout`, SPACE.md with the page map (Bananas, Stretch, Calm). Read playbook `gobanana-finish/stage-1-space`.
- **Stages 2 and 3, spec and wireframes, then Gate 1.** `gb-spec-writer` writes SPEC.md, WIREFRAMES.md and the HTML wireframes; you show them and ask Gate 1. Read playbook `gobanana-finish/stages-2-3-spec-wireframes-gate-1`.
- **Stages 4 to 7, references and directions, then Gate 2.** The explore flow on the same canvas: the number of directions the user asked for, 1 to 8 (`count`); none named, 4; parallel scouts that see every result and pick each direction's hero from the curated hero tier, placement with `place_kept`, a rough first screen of every direction on the board, the Pick page, `reconcile_direction`, `tokens.json`, `mechanic.md` and DIRECTION.md. Read playbook `gobanana-finish/stages-4-7-directions-gate-2`.
- **Stages 8 to 11, build and review.** The system from the hero's tokens, components in groups, one screen first through the draft method (playbook `gobanana-draft/core`: compose it with the hero leading, apply the business) for the user's reaction, then the other pages, each measured once, in rounds logged in the ledger; a `gb-reviewer` only when the user asks. Read playbook `gobanana-finish/stages-8-11-build-and-review`, playbook `gobanana-finish/file-structure` and playbook `gobanana-finish/build-rules`.
- **Stage 12, hand-off.** Screenshots, DESIGN.md from the built system, the agent rules section, the README section and the short report. Read playbook `gobanana-finish/stage-12-handoff`.

`send_feedback`: only when the person reacts in an interactive session and the tool is there, once; never in a just go or never ask run.

## When things go wrong

- **Blocked mid run:** one AskUserQuestion with the smallest choice that unblocks you. A subagent's questions go here only when the files cannot answer them.
- **Quota or plan message:** show it once. Before Gate 2, offer to continue on what the board holds; after, build with what you have.
- **A Free board (40 items):** place the best fitting set and say once that Pro shows the full board.
- **GoBanana tools missing:** say the GoBanana connector is not connected (`/mcp` in Claude Code). Stages 0 to 3 and 8 to 12 still run; references and directions cannot.
- **No browser for screenshots:** set up Playwright as playbook `gobanana-draft/measure-script` says and run the commands of playbook `gobanana-draft/render-loop`, or use the Playwright MCP; else review from the code and mark the visual checks "not checked".
- **Subagent returns broken or empty work:** run it once more with a sharper packet, then do that stage inline and say so.
