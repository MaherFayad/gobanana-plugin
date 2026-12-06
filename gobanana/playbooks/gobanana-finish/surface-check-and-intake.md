Reference, load on demand: the start of Finished mode: the surface check and the intake.

# GoBanana finish: surface check and intake

## Check where you are

Finished needs file writes and subagents for stages 0 to 3, and a shell from stage 8 (installs, the dev server, screenshots). Check before any other work:

- You can write files: your first action, before any GoBanana tool (unless you resume a ledger, playbook `gobanana-finish`), is to Write `design/gobanana/PROBLEM.md` with the line "# Problem (draft)". If that Write is refused or the Write tool is missing, you cannot write files.
- There is a project folder: a repo, or an empty folder.

A missing or limited shell never blocks stages 0 to 3: write every file with Write, reach Gate 1, and put "allow shell commands (npm, npx, git, node) for the build" in the Gate 1 question. Never stop before Gate 1 to ask for a shell.

**If you cannot write files or there is no folder** (the Claude app chat, a read only session, no folder), do no stage. Reply in a few lines:

> Finished needs Claude Code, with a repo or an empty folder, a shell and subagents. Here I can explore directions with references on a board, then give you a build pack (DIRECTION.md, BUILD-PROMPT.md, REVIEW.md) to finish in Claude Code.

Then offer to start Explore now (the gobanana-explore skill) and, after a pick, a build pack (the gobanana-handoff skill). Stop and wait.

**If both are there:** say "Mode: Finished" in one line and go on to the intake. When this skill starts from the gobanana-explore intake or a kept draft's board, the mode and the answers are already settled (CONTEXT.md); do not ask them again.

## Intake: one stop, before Stage 0

Before any GoBanana tool and before spawning any agent, read `design/gobanana/CONTEXT.md` (Product, Audience, Goal and metric, Market, Must keep, Language, Style words ranked, Mode, Assumed) and the repo's README in one message. A pasted GoBanana brief (the template below) answers every line it fills. Then check the six answers of playbook `gobanana-explore/intake` (the mode is Finished; the product answer names the page, feature or app and the platform), the last:

6. **The one language,** confirmed: the screens are built and checked in ONE language, English unless the user names another. An Arabic market alone does not add Arabic; a second language only when the user asks.

Plus one opt-in question, in the same stop when there is room under its 4: **"Time: normal, or a floor of N hours?"**, normal (Recommended) first. No room, or a just go run: normal, and say once "Time: normal; say 'floor 6h' any time for a long run." A floor runs as playbook `gobanana-finish/rounds-and-ledger` says; normal changes nothing.

Ask them as playbook `gobanana-explore/intake` says. Never invent the answers.

**Just go:** as playbook `gobanana-explore/intake` says, and each assumption also goes in PROBLEM.md Unknowns with how to check it.

**Save it** right after the answers: write or update `design/gobanana/CONTEXT.md` with the eight fields (Must keep, Language and Mode: Finished among them) and Assumed. Change only the fields that changed. Every packet below names this file under "Read first", and the canvas gets the same values: `new_canvas` with `taste` and `context` `{ product, audience, goal, market, languages, mustKeep, assumed, hasSystem }` (`hasSystem` as playbook `gobanana-explore/intake` reads it), `languages` always passed as a list of one (`["en"]`). Then write the ledger header, `design/gobanana/ROUNDS.md` (playbook `gobanana-finish/rounds-and-ledger`), with the time, the bar and the permissions from the brief or the defaults.

## The GoBanana brief

For users who know what they want; they fill the brackets, delete the lines they do not need, and paste it as their first message. Each filled line is an answer: do not ask it again.

```text
GoBanana, build this end to end (Finished mode).
Build: [the page, feature or app, in one line] for [phone, website or web app]
Product: [what it is, who it is for, which market]
Goal: [the business goal, and the number that shows it]
Must keep: [what stays on the pages whatever the direction]
Style: [3 to 5 style words, most important first, or a board link]
Language: [English, or the one language the screens use]
Directions: [how many to pick from, 1 to 8; default 4]
Bar, 0 to 100 per axis (default 80): layout [80], light and depth [80], colour [80], type and materials [80], density [80], motion [80, only for a clip]
Time: [normal] / [a floor of N hours] / [a cap of N hours]
Push to git: [no]   Publish or deploy: [no]
```
