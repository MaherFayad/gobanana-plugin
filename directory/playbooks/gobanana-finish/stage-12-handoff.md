Reference, load on demand: Finished stage 12, the hand-off.

# GoBanana finish: Stage 12, hand-off

## Stage 12: hand-off

1. **Screenshots** of every page in the page's language at 390 by 844 and 1440 by 900, saved in `design/gobanana/screens/`. Place one per page on the board while the room allows (`room` from `reconcile_direction`): the primary language at 1440 (390 for a phone app), uploaded with `get_upload_link` and core section 7's upload command, then `add_to_canvas` with `{ "type": "build", "imageUrl": "<imageUrl from the upload>", "url": "<https page, else the imageUrl>", "directionId": "<the page's direction id>", "title": "<page> ar 390", "measure": <the measure object from that page's measure.json (not measure-data-worst.json), unchanged>, "fidelity", "refsUsed" }` (core section 7: its open FAILs named in `openFails`, `refsUsed` the hero). Never send image bytes.
2. **DESIGN.md from the built system:** start from the one the install wrote under `design/explorations/<slug>/` (no install: the `design_md` export), make every token match the built theme file (not the plan), write it at `design/gobanana/DESIGN.md`, and lint it as playbook `gobanana-design-md` says (its step 6, Lint).
3. **Agent rules, on a yes:** ask once whether to add an agent rules section, showing the block; on a yes, read playbook `gobanana-agents-md` and follow it for a CLAUDE.md or AGENTS.md section (whichever the repo uses; both when both exist), merged between its markers, pointing to `design/gobanana/` and naming `components/signature/` as the one place the wild move lives.
4. **README section:** how to run the app, where the design files live, and the language.
5. **Report,** short, in this order:
   - **Reused:** the project's own components and assets.
   - **Added by shadcn CLI:** each component, with the base and style.
   - **New:** components and pages written for this app, and the signature folder.
   - **Pictures to confirm:** each generated picture and each "sample image: confirm or replace" photo with its `CREDITS.md` line, and each designed placeholder with its page and size.
   - **Not checked:** anything you could not check (a screenshot size, an axe run, a real device), and every open FAIL.
   - **Ledger:** the best round, its eyeballed medians per axis against the bar, and what is still below it; then set the ledger's Gate to hand-off yes.
   - The reviewer verdict per page when the user asked for a review, the board link, the Artifact links (the system sheet among them) and the install command.
