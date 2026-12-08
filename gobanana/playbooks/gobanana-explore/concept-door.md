# GoBanana concept door

For `Who: non-designer`: the person knows their business, not design. Business questions only, looks chosen from pictures, 3 concepts in plain words, a rough screen of each. Every hard rule of playbook `gobanana-explore` holds; only what the user reads changes.

## Words the user reads

Never write: wildness, hero, style words, must-keeps, rut, skeleton, mechanic, direction, tokens, craft. Say instead: look, what stays, what most apps do, concept, how it works. Tool fields keep their names (`mustKeep`, `taste`); chat lines, options and cards use the plain words.

## First line

Name the door and the switch: "Concept route: I'll ask about your business, you pick looks from pictures. Say 'I'm a designer' for more control." Under "just go" or in a subagent: ask nothing, take `Who:` from the brief or CONTEXT.md, and say the door in the first line.

## Intake: business questions only

Ask only what CONTEXT.md, the ask and the repo leave unknown, in one stop, at most 3 questions, each with 2 or 3 guesses from the brief:

1. "What is it, who is it for, and is it a phone app, a website or a web app?" (product, audience, market, platform)
2. "What should the person on the page do?" (the goal; never ask for a number)
3. "What has to stay on the page? Screens in English?" (`mustKeep`, language)

No mode question: Mode is Explore directions (a mode word in the ask still counts). No style question: the pictures below set the look. You choose wildness: 2 on work screens (dashboard, inbox, queue, checkout), 3 on any other page. `count` is 3 unless the user names a number (1 to 8). Write `Who: non-designer` in CONTEXT.md with the answers.

## Look, by pictures

When no look is known (the ask, CONTEXT.md and the project's own design system name none). A saved look from an older board (`new_canvas` notes it) joins this stop as its first option, never a stop of its own: "Use your earlier look (<its words>), or pick from these pictures?"; a yes passes it as `taste` in place of picked looks.

1. `new_canvas` first (stage 3, no `taste`). Then `pick_taste { platform, pageType, industry, ownWords, canvasId }` (`pageType` in plain words such as "booking page", and `industry`, when you know them).
2. Show the looks as pictures, never only a list of links: `pick_taste` shows them in the chat where the host renders app views (they tap the circle on the ones they like, then Select; a dislike comes typed in the chat). No app view, or you cannot tell (Cowork shows none): ONE contact sheet in the chat as an image, the 9 `imageUrl`s in a numbered 3 by 3 HTML grid in the session's temp folder, screenshotted with gb-sheet or any browser tool. The one exception to never downloading references (owner 2026-11-07): never uploaded, never in the project or a commit, deleted after showing when the host allows; a new round, a new sheet. Then the board link and one line each, "n. [name](sourceUrl) (site)". Ask last: "Which 2 or 3 do you like, and any you dislike? (numbers)", as a typed numbers line: a question tool takes 2 to 4 options, never the 9 looks. Nothing liked: `pick_taste` again with `round` 2 (then 3) and `exclude` set to the ids shown.
3. Map the user's numbers (typed, or "Round N looks: I like ...") to that round's option ids, then `pick_taste { liked, disliked, ownWords, canvasId }` (`ownWords`: the user's own style words; they lead). It returns `styleWords`. Pass them as `taste` to `bend_brief` and write them under "Style words ranked". `conflicts` not empty: ask which wins, in plain words ("playful or strict?").

Just go, a subagent, or "you choose": skip the pictures and pass no `taste`; each concept brings its own look. Exception: numbers the user already gave in the ask count as answers. Run the show call (it gives the ids), then the read call with those numbers, and skip the stop.

## Show

Stage 10 with these changes: no "Worth questioning" list, no "Space" line, never a word about the rules. Order: each concept's rough screenshot as an image in the chat (its upload jpg; none: its Artifact link); `open_canvas` and the board link; one plain line of what you used or assumed ("Using what you told me: <what and who>; goal <goal>; stays <list>; English"); one sentence on what most apps like this do and how the concepts differ; one line per concept (its hero by `name`, never its title; the `wild: true` one ends "Wild card: laid out around the idea, in this look."); then one ask (playbook `gobanana-explore/reply-and-cards`): **"How close is this? (love it, okay, miss)"** and **"Which ones should I build out? (numbers, or all) Or tell me what to change."** A subagent ends with its pick and one line why. A kept concept: playbook `gobanana-draft/reply`, After a keep.

> **<n>. <plain name>:** <the idea: what the person sees and does>. Looks like [<title>](sourceUrl) (<site>).

Why it fits and the risk only when asked.

A pick goes to playbook `gobanana-draft` as stage 11 says; nothing is drafted before it. "Change it": turn wildness up or down by 1 and bend again on the same board.
