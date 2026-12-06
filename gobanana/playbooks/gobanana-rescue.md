# GoBanana rescue

For an app that is live and looks weak. Audit it with evidence, then offer two tracks: **clean-up** (same layout, tidier craft, low risk) or **re-imagine** one screen with the explore doors. Roll out one screen at a time on a throwaway branch. The server does no thinking and makes no images: you look, measure and write.

## Hard rules

These hold even when nothing else of this playbook is loaded.

1. **No real customer data on a shot.** Screenshot and upload only a demo account, staging or seed data. Unsure whether a screen shows real people, orders or money: ask once before the first shot. No safe data: say so, and audit from code and measures only.
2. **A throwaway git branch** before the first edit (playbook `gobanana-rescue/rollout`). Never commit or push unless asked.
3. **The shared theme (global CSS, tokens, shared components) changes only on an explicit yes** to "change the product theme too?". The default reach is the page (playbook `gobanana-draft/apply-in-place`).
4. **Source links on every reference.** Never download or re-host reference images. The only images uploaded are the user's own safe screens (rule 1).
5. **Never delete a canvas without a yes.** Relay quota and plan messages once. Never retry in a loop.
6. **Plain words, no em dashes.** Non-designers (the Who line) read "colors used", "what stays", "the main button", never tokens or hierarchy.
7. **Give the canvas web link; the ask goes last** (the link, when nothing is asked).

## The flow

**1. Intake.** Read `design/gobanana/CONTEXT.md` and the README, and take the Who line as playbook `gobanana-explore/intake` says (Who: the door). Ask only what is missing, in one stop, at most 3 questions, each with guesses:

1. "Where does the app run? A live address, or the command to start it here."
2. "Which 1 to 3 screens matter most to the business?" The user's own analytics connector, when there is one, can answer it (top screens, biggest drop-off; name the source and period). Never ask for credentials in chat.
3. "Is there a demo login?" Only when the screens sit behind one. Demo accounts only (rule 1). The user signs in themselves in the browser tool; never ask for or save a password. The check scripts cannot sign in (playbook `gobanana-rescue/audit`, step 2).

No mode, style or goal question. Under just go or in a subagent, ask nothing: take the home screen and the main action screen, say so in one line. Write `Who:`, the run address, the screens in scope and `Mode: Rescue` into CONTEXT.md.

**2. Audit.** Load playbook `gobanana-rescue/audit` (with `more`: playbook `gobanana-draft/measure-script`) and follow it. It ends with AUDIT.md, the before shots on the board and one question.

**3. Pick a track.** Ask once, in plain words: "Clean-up: same layout, tidier look, low risk. Or re-imagine one screen: new ideas for it. Which?" Claude Code: one AskUserQuestion. Recommend clean-up, unless the audit's top problem is the structure of one screen (the main action buried, no clear order), then re-imagine that screen. Both are allowed, one after the other.

- Clean-up: playbook `gobanana-rescue/clean-up`.
- Re-imagine: playbook `gobanana-rescue/re-imagine`.

**4. Roll out.** Any change to the app's code runs through playbook `gobanana-rescue/rollout`.

## When things go wrong

- **The app will not run or load:** say what you tried and ask for an address or a command once. Without a running app, audit from the code and the user's own screenshots, and say so.
- **A check script is refused or missing:** core section 5 of playbook `gobanana-draft/core` says what to tell the user. Never route around a refusal.
- **Quota or plan message:** show it once, as it is, with its link.
- **GoBanana tools missing or not signed in:** say so in visible text and how to fix it (the GoBanana connector in claude.ai settings, or `/mcp` in Claude Code).
