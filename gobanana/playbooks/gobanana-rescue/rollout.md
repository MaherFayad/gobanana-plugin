Reference, load on demand: any change to the app's code in playbook `gobanana-rescue`; throwaway branch, one screen at a time, before and after side by side.

# Rescue rollout

## Steps

1. **Branch.** Uncommitted changes in the tree: tell the user and ask them to commit or stash; never stash for them. Then `git switch -c gobanana-rescue-<yyyymmdd>`. No git: copy the files in scope to `design/gobanana/rescue/backup/` first. Never commit or push unless asked.
2. **Order.** The screens in AUDIT.md's order, the most important first. Their before shots are already on the board.
3. **One screen at a time,** until its after is shown:
   1. Make the edits (playbook `gobanana-rescue/clean-up` step 4, or the chosen draft by playbook `gobanana-draft/apply-in-place`). A shared component or the theme changes only after the yes of rule 3 of playbook `gobanana-rescue`; then list the screens it reaches and check them too.
   2. Run the project's own type check, lint and tests, and click every route, link and form that worked before (apply-in-place, section 4). Anything that broke is fixed before the next step.
   3. Shoot the screen again with the same command, size and language as its before. Run the same gb-measure command as audit step 2 (flag included), and gb-inventory on this screen's address with `--out <O>/rescue/inventory-after`, never over the before run. Public or local screens only (audit step 2): a gated screen is shot and checked again in the host browser tool, has no inventory number, and the reply says so (3.5 then compares floor FAILs only).
   4. Place the after: `get_upload_link` and the upload command as audit step 4, (its `imageUrl` is always that upload link) then one `add_to_canvas` with `{ "type": "build", "after": true, "imageUrl", "shot": "host-tool" (only for a host browser tool shot), "title": "After: <screen>", "url": "<the app address>", "measure": <measure.json's measure object> }` (the server puts it in an "After" section; `after` is the only place this field is named), FAILs still standing in `measure.openFails`. Never edit the numbers. Rule 1 of playbook `gobanana-rescue` applies to every shot.
   5. Show before and after side by side with the numbers: floor FAILs (before, after), the screen's score, and the inventory's consistency score for this screen: its `pages[i].score.overall` from the before run against the after run, never the before score merged over all screens. Say what to look at first.
   6. Ask once for a reaction before the next screen (Claude Code: AskUserQuestion: Keep going / Change this / Stop here). Just go: continue, and report each screen.
4. **The end.** Update AUDIT.md with an After column. Say how to undo: switch back to the original branch and delete `gobanana-rescue-<date>`. Merging or opening a PR happens only when the user asks. Give the canvas web link; the ask goes last.
