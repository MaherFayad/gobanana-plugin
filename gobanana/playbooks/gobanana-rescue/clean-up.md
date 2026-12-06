Reference, load on demand: the clean-up track of playbook `gobanana-rescue`; a tidy token set from what the app already uses, the floor fixed, same layout.

# Rescue clean-up

Same layout, same content, better craft. Nothing a person knows how to find moves.

## Steps

1. **Reach.** Load playbook `gobanana-draft/apply-in-place` (with `more`: playbook `gobanana-draft/measure-script`) and follow its scope line: the page by default, under a `[data-direction="rescue"]` wrapper over the project's theme. The product theme changes only on an explicit yes (rule 3 of playbook `gobanana-rescue`). Every screen is a Restyle. No signature element, no mechanic, and the measure runs pass `--taste-allows mechanic-missing`. Its sections 2 and 3 about the mechanic do not apply.
2. **The tidy set** comes from `inventory.json`, not from taste: `categories.<cat>.proposed` for colors (`[{ value, role, count, replaces }]`, merged to the most used of each near-duplicate group), fontSizes and spacing (`{ steps, map }`, at most 7 type steps, a 4px grid) and radii (`{ steps, map, pill }`, at most 3), and `score.overall` and `score.byCategory` for the before and after numbers. Write it as `design/gobanana/rescue/tidy-tokens.json`. Show it in one short table: used now, after the tidy, per category. No new color, face or size that the app does not already use.
3. **Check the colors.** Each tidy text color against its surface at 4.5:1 (3:1 large text and UI parts). A pair that fails: darken or lighten that color by the least step that passes, and say so.
4. **Per screen,** in the order of AUDIT.md:
   - Map each near duplicate to its tidy value in the page's styles. Follow the inventory's `map` for sizes and spacings. List every move over 1px (a size) or 2px (a spacing) and ask for a yes before applying it, because the layout can shift.
   - Fix every floor FAIL the audit measured on this screen (body 16px or more, 44px targets at 390, 16px side margins, contrast, overflow).
   - Add the states the audit marked missing (empty, loading, error) with the app's own words.
   - Keep the stack, the copy, the routes and the forms (apply-in-place, rules while editing).
5. The edit, the proof and the report belong to playbook `gobanana-rescue/rollout`, one screen at a time.
