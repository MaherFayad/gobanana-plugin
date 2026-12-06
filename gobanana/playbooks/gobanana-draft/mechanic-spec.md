Reference, load on demand: writing mechanic.md in full, or a Deliberate devices question.

# Mechanic spec

Step 5 of every draft, and Gate 2 in Finished: before any code, turn `tokens.mechanic` (`element`, `looks`, `behaves`, `states`, `do`, `dont`, `motion`) and the direction's idea note on the board into a component spec. Save it as `design/gobanana/<slug>/mechanic.md` (in chat, a short block in the reply). The mechanic is the hero of the draft.

## The spec

- **Idea sentence:** "On this page X becomes Y", from IDEA in the direction's idea note on the board (the full `get_canvas` view when the summary cuts it), written for this screen. Every region serves it or stays quiet.
- **Live** (the note's LIVE): what the mechanic answers (the user's input, the real data now), the real content it shows, and its plain version without script.
- **Rare moment** (the note's MOMENT): where the signature plays once (the first run, an empty state, the success of a first booking), under 2 seconds, dismissible, with its still version; never on a repeated action (playbook `gobanana-draft/states`, Celebration).
- **Name and anatomy:** the parts of the element, each with the real content it shows (the fare total, the route, the time), never a placeholder.
- **Skeleton** (`spec.layout`, the note's SKELETON): the page composition the idea implies: the dominant element and where it sits, the zones, how you move between them, where the main action lives. At wildness 3 and up this is the layout you build.
- **Signature element** (`spec.signature`, the note's SIGNATURE): where the idea is most visible and its material or texture lives. On a work screen at wildness 1 or 2 it is the ONE element that carries the idea, and everything else stays quiet.
- **States:** a table with three columns: state, trigger (pointer, key, touch, data), what changes on screen. Cover every state in `tokens.mechanic.states` (never `default` or `idle`: that is the default view, with no `?state=`), the control states (hover, focus-visible, active, disabled, loading) and the region states that apply (empty, loading, error, success, overflow "+12 more"). Each one is reachable with `?state=<id>`, the id in kebab case (`in-progress`, `needs-review`), and screenshot by the render loop (playbook `gobanana-draft/states`).
- **Behavior:** keyboard keys (Enter, Space, Escape, arrows; arrows follow reading order in RTL), touch gestures, feedback within 100ms, and motion from playbook `gobanana-draft/motion`: per state change the purpose, the gate row, the token (curve and duration, or the spring), the still version for `prefers-reduced-motion`, and what flips in RTL (playbook `gobanana-draft/motion-rtl-and-still`). Start from a recipe in playbook `gobanana-draft/motion-recipes` when one fits.
- **RTL:** what mirrors (direction of slide, chevrons, progress) and what stays (numbers, codes, media controls).
- **Access:** role, accessible name, `aria-expanded` or `aria-pressed` where it toggles, `aria-live` for values that change, target sizes (24px minimum, 44 for the main mobile action). Any drag or swipe also works with buttons or a tap (SC 2.5.7, 2.5.1).
- **Acceptance:** rewrite `do` and `dont` as checks you can see in a screenshot ("the total is readable in the cutout in the open state").

## Deliberate devices (the hero first)

The ban lists and numbers in these playbooks are defaults; the hero's look and the floor of playbook `gobanana-draft/core` (section 4) decide. A device never goes under the floor. A device on a ban list is allowed when:

- **the hero uses it** (brutalist outlined boxes, editorial index numbers, riso duotone, a grainy ground): then across the page, in the hero's own form, never under running text on work screens;
- **the signature element or the skeleton is built on it** (a lit surface, a behaviour the signature test passes, a shape language from the direction's source): then where the direction puts it;
- **the lens names it** (`tokens.lens.id`, set only when the user asked for a lens): then as the lens says, on the signature element and the ground around it.

Write each one in `mechanic.md` under **Deliberate devices**, one line each: the device, the rule it bends, and the hero, signature or lens that asks for it ("riso duotone on every photo; bends slop-tells; taste word 2, riso"). In Finished mode the same list sits in DIRECTION.md under the contract. Builders build them. The eye test and reviewers grade a listed device on its execution, never as a tell. A device that is not listed is a tell.

The floor (core section 4, rule 2 of When two rules collide in gobanana-draft) never bends, whatever is listed.

## Motion by mechanic element

The motion word is `tokens.mechanic.motion`, never parsed from `behaves`: snap 100 to 160ms `--ease-out`; glide 250ms `--dur-morph`; spring 450ms `--spring-settle` (overshoot only after a drag or flick); cinematic is glide plus one 450ms `--ease-in-out` moment on the signature element per visit. Always: `scale(0.97)` in `--dur-press` (140ms) on every tap; tens-a-day parts 150ms or less, a crossfade; no bounce on success; reduced motion gentler, not dead. The word sets the tokens; this table sets what moves.

| Element | Gate row | What moves |
| --- | --- | --- |
| a panel inside a card (for example a sleeve) | now and then | The panel slides out of its holder: grid rows 0fr to 1fr plus translateY(16 to 24px) and opacity, `--dur-morph`, `--ease-in-out`; the holder and the total never move |
| `progress` | now and then | Segment fill: `scaleX()` from `var(--origin-start)`, `--dur-morph`, `--ease-in-out` |
| `total` | now and then | The number change recipe; tabular figures; the breakdown opens as a popover or sheet |
| `cta` | every tap (feedback) | Press `scale(0.97)`, `--dur-press`; a spinner at the same size; destructive: the hold recipe |
| `divider` | rare | Still. On a Bananas page it may draw in once (the reveal recipe) |
| `section-nav`, `filter` | tens a day | The tab mark recipe; the content swaps instantly |
| `header` | scroll | The collapse recipe; back and menu never move |
| `empty-state` | rare | The art enters once: `opacity` and `translateY(8px)`, 300ms `--ease-out` (cinematic: 450ms) |
| `queue` | tens a day | The rows recipe; never reorder while the user reads |
| `item-card` | tens a day | Hover lift `translateY(-2px)` on the card under the pointer only, 150ms, hover-gated (not the page tell "a lift on every card"); press `scale(0.97)` |
| `status` | tens a day | The marker crossfades, 150ms; idle items never move |
| `preview` | tens a day | Enlarge with `scale()` from its own corner, 150ms `--ease-out`, hover or focus only; reduced: an outline |

## Build order

Build the mechanic first, fully working. Its states live behind `?state=`; the first viewport at 390 and 1440 shows the mechanic in its default state only. Only then build the regions around it.
