# GoBanana placement

Place the board in two calls. Keeps are already saved with their cluster and note by `rate_references`; never re-type them.

## Call 1: `add_to_canvas`, in the same message as `rate_directions`

Items, in order:

1. `{ "type": "section", "title": "Space" }` (on a reused board the tool reuses an existing Space or direction section and says so under `reused`; send it anyway)
2. Per kept direction: `{ "type": "section", "title": "<direction title>", "directionId": "<id>" }`, then its idea note as `{ "type": "note", "text": "<the idea note>", "directionId": "<id>" }` (the same id on the note, never left to its order: `reconcile_direction` reads LOOK and MECHANIC only from a note naming its direction), then its Mobbin screens (the mobbin-baseline playbook).
3. The "Shipped today" note, when Mobbin ran.

**Idea note,** one per direction section:

`<SHIP|STRETCH|WILD|SUBTRACT>. IDEA: On this page <X> becomes <Y>. MECHANIC: <what it does on the screen>; LIVE: <what it answers>. SKELETON: <the composition: dominant element, zones, how you move, where the action is>. LOOK: <the hero's look: ground, palette, type class, imagery>. SIGNATURE: <where the idea is most visible>. MOMENT: <the rare moment>. CRAFT: <the hero's surface, radius and type scale>. RISK: <its honest risk>.`

A static kind drops MECHANIC, LIVE and MOMENT; its SKELETON is the artboard's composition and size ("3 slides at 1920x1080: a full-bleed number left, the claim right").

Keep the IDEA under about 110 characters (board summaries cut a note at 160).

The subtract direction starts `SUBTRACT:` and names what it removes. Add `BUILD ON: [App, screen](mobbin link)` when Mobbin ran, and the `RAISE from <challenger>: ...` line when the direction took a raise.

## Call 2: `place_kept`

`place_kept` with the `canvasId`. It places every keep in the Space or its direction's section with its saved cluster and note (art with `stealAxis` and `becomes`), each direction's hero first in its section, skips anything already placed, and arranges the board by cluster. No `arrange_canvas` needed after it.

## Item limit

Boards hold 40 items on Free, 300 on Pro and in the beta; `place_kept` places all or nothing. On the cap, relay the message once and call `place_kept` once more with `directionIds` set to the 2 strongest directions; with an upgrade link, say once that Pro shows the full board. Never loop.

## Rules

- Never place a result rated `bad`.
- Notes are short and plain.
