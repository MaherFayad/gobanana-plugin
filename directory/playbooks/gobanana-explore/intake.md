# GoBanana intake

One stop at the start of every GoBanana run (explore, finish, draft). Ask only what is missing, once, then save the answers so the next run asks nothing.

## Read first, in one message

- `design/gobanana/CONTEXT.md` when it exists: Who, Product, Audience, Goal and metric, Market, Must keep, Language, Style words ranked, Mode, Assumed.
- The repo's README and app name, only when there is a repo.
- **Own design system, never asked:** `hasSystem: true` when the repo has `components.json`, a Tailwind theme with its own colors (`@theme` or `theme.extend.colors`), a tokens file, or the user says they have one; else `false` (no repo included). True: every export stays page scoped. False: GoBanana makes the full system after a keep.
- The board's saved taste and earlier picks, when a board is already in this conversation (the taste-memory playbook). They are offers, not answers: confirm them with the user.

## Who: the door

`Who:` in CONTEXT.md is `designer` or `non-designer`; use it when it is there. Otherwise infer it, never as a quiz: designer when the ask uses design words (Figma, references, components, type scale, grid, moodboard, wildness, a named design tool or style), the user has a Mobbin connector, or says they design; else non-designer. Write the line with the answers. "I'm a designer" or "I'm new to design" at any point switches it: change the line, load the other door's playbook (`gobanana-explore/spark-door` for designer, `gobanana-explore/concept-door` for non-designer), keep the board and the answers.

## The six answers

Each is known when the user's message, CONTEXT.md or the repo states it. The Concept door asks 3 to 6 in plain words and never 1 or 2 (playbook `gobanana-explore/concept-door`).

1. **Mode:** known only from mode words (below), or from CONTEXT.md when this ask names no other.
2. **Style words, ranked:** 3 to 5, most important first, or a reference board. They choose which references become each direction's hero; the hero sets the look.
3. **The product, who it is for, and the market** (what and which page, the audience, the country or region).
4. **Business goal, and the number that shows it** ("more trial starts, now 4% of installs").
5. **Must-keeps:** what must stay on the page whatever the direction (for a hive log app: "the hive list, overdue inspections, log an inspection"). Offer 2 or 3 guesses from the brief, the repo or the live page; every direction keeps them all.
6. **The one language:** drafts are built and checked in ONE language. Confirm it ("Screens in English? Or another language?"); unanswered, English. Another language only when the user names it; an Arabic market alone does not add Arabic.

## All known

Ask nothing. Say in one line what you use ("Using CONTEXT.md: <audience>; must keep <list>; English; goal <goal>; <style words>; Mode: Explore directions") and go on. Concept door, in plain words: "Using what you told me: <what and who>; goal <goal>; stays <list>; English."

## What to design: one reading

Before anything else, check that the request says WHAT to design. Some asks have two readings: "the canvas design" can mean a design shown on the GoBanana canvas, or a redesign of a canvas app; "the board page" can mean the moodboard or a page called Board in their product.

- **Two readings and the user did not say "don't ask":** ask one short question in the intake stop ("Do you mean <reading A> or <reading B>?").
- **Under "just go", or when they said not to ask:** take the reading that puts the user's own product on the board, and say which reading you took in the first line.

## Something missing: one stop

Ask once, last in the turn, then stop and wait.

- **Inside a subagent** (you were spawned with a brief; nobody can answer): no AskUserQuestion and no stop. Take the brief's answers, fill the gaps as under Just go (`context.assumed`), and name them in your first line.

- **A question tool** (AskUserQuestion in Claude Code and Cowork, or any tool that shows choices): every question goes through it, never as text, in one call with only the missing questions, at most 4: with more missing, fold the language into the must-keeps question ("What must stay on the page? Screens in English?") and the goal into question 3.
- **No such tool:** one short numbered message, one line per missing question, the ask on its own last line.
- **Known taste is confirmed, never asked from scratch:** offer it as the first option ("Keep <the saved words>?"). Taste saved on an older board for another product is never offered.
- **Free-text answers** (style words, audience, goal): give two or three short guesses from the brief and the repo as options; the user types their own under Other. Never a multi-select of style chips.
- **Subject or platform missing** ("make it cool"): fold it into question 3 ("What are we designing, for phone, website or web app, and who is it for?").
- **The whole product and no page** ("make our banking app wild"): say in one line that GoBanana works best on one page or feature, and fold in **"Where should the weirdness go?"** with 4 to 6 spots, a reason each, pick 1 to 3. Mobile: onboarding, paywall, empty states, success moments, year in review. Tablet: welcome, lean back reading, recap stories. Website: launch page, homepage hero, 404, pricing, campaign page. Web app: first run, upgrade moments, milestones, usage recap, errors. Merge questions 3 and 4 if that makes too many.
- **Clashing style words** (glass and brutalist, light and dark): ask which wins in the same stop.
- **Answers that conflict** (two messages that say different things, a new answer against CONTEXT.md or your own earlier reading): show both side by side, neutrally, and ask which holds. Never put "(Recommended)" on your own earlier pick or reading.
- **Sample people and places:** personas, names, places, prices and currency in examples and options follow the audience and the market (a Riyadh audience gets Saudi names, SAR and Riyadh districts), never a default Western set.

## The mode question

Always all four, by these names everywhere (CONTEXT.md's Mode line too):

> How far should I take this?
> 1. **Explore directions (Recommended):** 6 directions (or the number you name, up to 8), each a different strategy with its own hero reference, on a board, with a rough first screen of each in its hero's look only when you ask. Nothing in your product changes.
> 2. **Explore then finish:** the same, then I finish every pick as a full live page in its hero's look and place them on the board, all at once. Your real screens change only when you ask me to apply one.
> 3. **Finished:** research, spec and build this properly for this page or feature (or the whole app if that is the ask): problem, space, spec and wireframes for your OK, directions to pick, then the code in your project. Needs Claude Code.
> 4. **Just references:** a clustered board, no directions yet.

In the Claude app, option 3 reads: "Finished needs Claude Code; I'll explore and draft here and give you a build pack to finish there."

**Mode words** in the user's own message skip the question:

- Explore directions: "explore directions", "directions only", "no code"
- Explore then finish: "draft it", "mock it up", "then build the best one"
- Finished: "build it properly", "end to end", "production ready", "full workflow", "research and build", "build the whole app or feature", "ship it"
- Just references: "just references", "just a moodboard"
- Explore then finish, applied in place: "apply it to our ...", "put it in the app", "change our real ..." (the draft then follows its apply in place step). Save it as `Mode: Explore then finish, apply in place`.

Flavor words ("go wild", "make it cool", "inspire me", "wild directions", "redesign this") are not mode words: the question still runs, with Explore directions recommended. When you skip it, say "Mode: Explore directions" in one line.

## Just go

"Just go", "don't ask", "no need to check with me", "you choose", "pick them yourself": ask nothing. Fill each gap from the repo and the brief, pass those fields in `context.assumed`, and state them in one line: "Assumed: audience <who>, goal <goal> (no number known); must keep <list>; English; no style words, so each direction brings its own; Mode: Explore directions." Concept door: "I assumed: <who it is for>, <goal>; stays <list>; English. Each concept brings its own look." A missing mode is Explore directions. A goal known but its number not: mark only `"goal baseline"` in `context.assumed`, never the whole goal.

**No taste words under just go.** Pass `taste` only when the user's own words or the project's own design system (DESIGN.md, theme tokens) name a style. Otherwise pass none: each direction uses its own style words from its candidate's `looks`, and light and dark are equally likely. Never fill taste from a trend list, an older board or a dark default.

## Save it

With file writes, write or update `design/gobanana/CONTEXT.md` (no repo: `design/gobanana/<board slug>/CONTEXT.md`), the slug from the product name (playbook `gobanana-explore`, rule 9) right after the answers, together with the next calls. Change only the fields that changed. Without file writes, skip it: the canvas keeps the context.

```md
# GoBanana context
Who: <designer | non-designer>
Product: <the product, in its own words>
Audience: <who, doing what, on which device>
Goal and metric: <goal>, <the number now, or unknown>
Market: <country or region>
Must keep: <the must-keeps, comma separated>
Language: <en, or the one the user named; two scripts on a static kind: both, "en, ar">
System: <own | none>
Style words ranked: <1. 2. 3., or none>
Mode: Explore directions
Assumed: none
```

Pass the same values to the canvas: `new_canvas` (a new board every run, unless the user named one; then `bend_brief` carries them) with `taste` (ranked, only when known) and `context` `{ product, audience, goal, market, languages, mustKeep, assumed, pageType, marketRegion, hasSystem }` (`get_canvas` shows the must-keeps; `reconcile_direction` puts them in each `builderBrief`), and the same must-keeps as `mustKeep` on `bend_brief`. Infer `pageType`, `marketRegion` and `hasSystem`; never ask. `languages` is always passed, as a list of ONE (`["en"]`; a static kind whose brief or must-keep names two scripts: both); `reconcile_direction` turns it into `tokens.primaryLanguage` and `tokens.dir`.
