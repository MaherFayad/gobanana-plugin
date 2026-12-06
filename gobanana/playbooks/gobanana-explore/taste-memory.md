# GoBanana taste memory

Taste is the user's, never a default. It chooses which references become each direction's hero, and the hero sets the look (material, ground, type, colour, density); taste never sets the skeleton.

## Where taste lives

- **The user's message:** style words or a reference board. Pins the user names from a reference board go on the board in a section named **Taste** (`add_to_canvas` with each pin's source link, never downloaded): the critic of the studio loop judges drafts against them, and builders never copy them.
- **Pictures picked with `pick_taste`** (playbook `gobanana-explore/concept-door`): its `styleWords` are taste the user gave. Pass and save them like typed words; its "Taste" section on the board is the critic's, never copied.
- **`design/gobanana/CONTEXT.md`:** "Style words ranked".
- **The board:** `new_canvas` and `get_canvas` may return saved taste and earlier picks, with `fromCanvas` naming the older board. The server returns them only for the same product. They are offers.

## Rules

- **Saved taste needs a yes.** When a tool returns saved taste or picks, offer them in one line ("Your board <title> used <words>. Use them again?") and use them only after the user says yes. Never apply them silently, and never carry taste from one product to another.
- **Never drop taste the user gave.** Pass it, ranked, as `taste` to `new_canvas`, `bend_brief` and the sweep, and in every scout and builder packet.
- **Confirm, do not re-ask.** When the intake stop happens anyway, offer the known taste as the first option. When nothing else is missing, state it in the "Using" line; the user can correct it.
- **Never invent it.** Without taste and without "just go", the intake asks (the Concept door shows pictures). Under "just go", pass only words the user or the project's design system named. No dark default: light and dark are equally likely; the heroes the taste words pick set the ground. Glass, frosted or "premium" alone do not mean dark.
- **Ranked, not ticked.** Most important first. When two words clash, the user says which wins; each direction then searches only the side that fits it (`bend_brief` returns `tasteConflicts`).
- **Taste is the look, the direction is the structure.** Taste sets surface, type, density, radius and shadow. The direction sets the skeleton, the navigation and where the idea lives. Wildness changes the structure, never the craft.
- **Work screens stay readable.** On dashboards, queues, tables, inboxes and checkout, text surfaces are in the flat form of the user's material (the Material table drafts use); texture stays off running text and data.
- **Earlier picks teach, after a yes.** A direction the user kept or drafted before, once they confirm it, raises its craft targets; one they dropped is not offered again in the same form. Its idea is still in `recentIdeas`: never reuse the idea itself.
- **Save changes.** When the user changes or reorders taste, update CONTEXT.md and pass the new list on the next call.
