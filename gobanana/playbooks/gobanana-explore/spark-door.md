# GoBanana spark door

For `Who: designer`: many ideas fast, with control. Everything in playbook `gobanana-explore` holds; this adds the following.

- **Intake:** the full intake (playbook `gobanana-explore/intake`), design words as they are. Write `Who: designer` in CONTEXT.md. First line: "Spark route: many directions, you steer. Say 'I'm new to design' for plain questions."
- **Wildness:** the number the ask names ("wildness 4"; "go wild" is 4, "safe" is 2); none named: ask it (1 to 5) in the intake stop; under just go, 3.
- **Count:** the user's number, 1 to 8; none named, 6.
- **Taste:** the user's words or board. Offer `pick_taste` in one line (not under just go), never force it: with a yes, run it as playbook `gobanana-explore/concept-door` says (Look, by pictures).
- **Rough screens:** none (stage 9 is skipped) unless the user asks. Without them stage 11 composes from the hero.
- **The rut:** in the reply, under the Space line, up to 4 short bullets: what most results share (layout, components, palette, type).
- **Heroes:** each card also lists the next 2 best hero candidates you saw for its direction as `[title](sourceUrl) (site)`; the first is the hero used. "Hero 2 for direction 3": `rate_references` that candidate with the `directionId`, verdict `great`, `hero: true`, `craft: true` and a `craftSpec`, then continue.
- **Lock:** "lock 2 and 5" means `rate_directions` with verdict keep for those, in the same call `drop` the others with `source: "user"` (a drop takes them off the board), then a new `bend_brief` for the rest (`count` = how many to replace, `count` plus 3 candidates, at least 5, at most 10, fresh, none from `recentIdeas`, same `mustKeep`), stages 6 to 8 for the new ones only, and a reply with the locked ones first. Say how many are locked.
