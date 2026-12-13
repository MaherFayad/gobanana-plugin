Reference, load on demand: the mechanic or the signature moves.

# Motion

Read when the mechanic or signature element moves, or a page's taste words ask for movement. The mechanic moves; the rest of the page is still. Every curve and duration is a token from here: never invent one.

## 1. The gate: should it move?

| How often the user does it | Motion |
| --- | --- |
| Keyboard shortcut, command menu, 100+ times a day | None. Instant. |
| Tens of times a day: hover, tab or filter switch, row select, and the status, queue, filter and item-card mechanics | 150ms or less, a crossfade or a small transform, or none, whatever the motion word |
| Now and then: sheet, dialog, popover, toast, a total that changes | The duration table |
| Rare: first run, empty state, success, the Bananas page hero | Delight budget; the `cinematic` moment allowed, once per visit; no bounce on success |

- Name the purpose first: feedback, origin, state, bridge (stops a jump) or delight (rare row only). No purpose, no motion.
- Calm pages use the first three rows, except the direction's one rare moment (a first booking's success): the delight row once, through the signature element. Never move data while someone reads it: no animated reorder, no scroll reveal on a work screen.

## 2. Tokens

On `:root` (single file) or the `[data-direction]` wrapper (app route). Map onto the project's own motion tokens when it has them; never add a second set.

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);     /* enter, exit, press: the default */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1); /* on-screen move or morph */
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);  /* sheets and drawers */
--spring-settle: linear(0, 0.06, 0.186, 0.329, 0.466, 0.584, 0.682, 0.76, 0.821, 0.868, 0.903, 0.929, 0.949, 0.963, 0.973, 0.981, 0.986, 0.99, 0.993, 0.995, 0.997, 0.998, 0.998, 0.999, 1); /* use with 450ms */
--spring-sheet: linear(0, 0.053, 0.174, 0.322, 0.471, 0.606, 0.72, 0.811, 0.881, 0.932, 0.967, 0.99, 1.004, 1.012, 1.015, 1.015, 1.014, 1.012, 1.009, 1.007, 1.005, 1.004, 1.002, 1.001, 1); /* use with 410ms, after a drag only */
--dur-press: 140ms; --dur-tip: 150ms; --dur-pop: 200ms; --dur-modal: 250ms; --dur-morph: 250ms;
--dur-sheet: 500ms; --dur-toast: 400ms; --dur-hold: 2000ms; --stagger: 50ms;
```

- Hover and color: plain `ease`. Progress and spinners: `linear`. Never `ease-in` on UI (it delays the moment the user watches); never the built-in `ease-out` on the mechanic (too weak).
- The springs are Apple's damping 1.0 and 0.8 at response 0.3, sampled into `linear()`. With the Motion library: a spring with `bounce: 0` and `duration: 0.45`; `bounce: 0.2` and `duration: 0.5` only after a flick.

## 3. Durations

| Element | Duration | Curve |
| --- | --- | --- |
| Press, on every tap | 140ms (`--dur-press`), any motion word | `--ease-out`, `scale(0.97)` |
| Tooltip | 125 to 200ms | `--ease-out`; the next tooltip opens instantly |
| Popover, menu, select | 150 to 250ms | `--ease-out`, grows from its trigger |
| Dialog | 250ms | `--ease-out`, centered |
| Tab mark, segment, morph | 250ms | `--ease-in-out` |
| Sheet, drawer | 500ms | `--ease-drawer`; `--spring-sheet` to settle after a drag |
| Toast | 400ms | the library's own (Sonner uses `ease`) |
| Hold to confirm | 2000ms press, 200ms release | `linear`, then `--ease-out` |
| Group entrance | 30 to 80ms a step, 6 items at most | `--ease-out`; never blocks input |
| Reveal | 450 to 600ms once on a Bananas page; 600 to 900ms on a public page (section 7) | `--ease-out`; Bananas pages and public pages only |

UI motion stays under 300ms; only sheets, toasts, holds, group entrances and once-only reveals run longer.

## 4. The direction's motion word

The direction's motion word is `tokens.mechanic.motion`. It sets state changes on the mechanic and the signature element; press feedback and the tens-a-day row stay as above. Build it as:

| Word | Build it as |
| --- | --- |
| `still` | State changes are instant. Press feedback stays (it is feedback, not decoration). |
| `snap` | 100 to 160ms on `--ease-out` (popover 150ms, morph 160ms). A split flap or counter: `steps(n)`, 60ms a step. |
| `glide` | 250ms ease out (`--dur-morph`), the table as written. When `mechanic.motion` is missing, build `glide` and say so. |
| `spring` | 450ms `--spring-settle` for state changes, no overshoot. Overshoot only when a drag or flick ended the gesture, never on a menu, a fade or a success. |
| `cinematic` | `glide`, plus one 450ms `--ease-in-out` moment on the signature element, once per visit, rare row only. Calm pages fall back to `glide`. |

## 5. Every animation

- Only `transform` and `opacity`; `clip-path` for reveals; `blur(2px)` to mask a crossfade; `height` only for an accordion or a leaving row, 200ms.
- Never `transition: all`. Never `scale(0)`: start at `scale(0.95)` and `opacity: 0`.
- Popovers, menus and tooltips grow from their trigger: Base UI `var(--transform-origin)`, Radix `var(--radix-popover-content-transform-origin)` and its siblings. Dialogs stay centered.
- Exit the way it entered. Toggles and toasts use transitions, not keyframes. Entry with no JS: `@starting-style`.
- Feedback on press (`:active`, `pointerdown`), never only on `click`. Hover motion only inside `@media (hover: hover) and (pointer: fine)`.
- Gestures track the finger 1:1 from where it grabbed, never lock input, and settle from the current position. Drags write `el.style.transform`, never React state per frame.
- Size becomes `scale()`, position `translate()`, `box-shadow` the opacity of a shadow layer. Animated blur stays under 20px; glass blur stays still.

## 6. Check

- Right to left and the still version ship with every animation: read playbook `gobanana-draft/motion-rtl-and-still`. When the mechanic spec names a recipe (or you build a reveal), read playbook `gobanana-draft/motion-recipes`.
- Run the lint in playbook `gobanana-draft/motion-lint`: FAIL is a fix, CHECK gets a one-line reason.
- Feel you cannot judge from code (a bounce, a crossfade): say so and ask the user to try it on a phone.

## 7. Public pages: reveals and the first frame

A landing, product or content page may carry more motion than a work screen when the user's taste words ask for movement; otherwise the mechanic and feedback rules above are all of it.

- First frame: the headline, the mechanic and the main action are in the HTML and painted at once. Any load sequence is over by 1.2s with four elements at most. No preloader, entry gate or scroll hijack; no custom cursor outside a Bananas page (404, launch, campaign); the mechanic never captures the wheel.
- Reveals fire once, when the element's top is 85 to 90% down the viewport; nothing in view stays hidden more than 900ms; nothing above the fold waits for scroll. Reveals of 600 to 900ms use `--ease-out` or a stronger expo out (`cubic-bezier(0.16, 1, 0.3, 1)`); staggers 80 to 110ms between lines, 50 to 90ms between items, four steps at most on a public page reveal (app lists: 6, in the duration table).
- Hidden starting states live only inside `@media (prefers-reduced-motion: no-preference)` and behind an `html.js` class (`html.js .reveal:not([data-visible])`), so the reduced and no script page is the finished page.
- Never the same fade up on every block, a hover lift on every card, or text that scrambles or types itself in as decoration. A split flap or counter that steps a real value when it changes is the `snap` mechanic (section 4), not this: it runs on the change only, once, with the end value in the HTML and a still version. Overshoot only as the Deliberate devices allow.
- A scroll scene (a sticky stage scrubbed by the scroll) may be the signature element of a Bananas page, or a public page whose direction's idea is scroll or time: one per page, the scrollbar tells the truth, keys and trackpad work as everywhere else, and the reduced motion and no script page shows its finished frame.
- Dimmed items stay at 40% opacity or more; blur on content at most 8px; nothing moves across text being read; parallax under 8%.

## 8. The signature moment

One per draft, from the hero's motion reference: the `Signature moment:` line of the `search_references { heroes: true }` reply (`heroes.motionRef`); none in hand: skip it, never run a search for it alone.

- **A video or GIF, with a shell:** `node "<T>/gb-frames.mjs" <sourceUrl>` (one literal command; it uses ffmpeg), at most 2 runs: the default sheet to find the move, then `--frames 24 --max <a second past the move>` (about 10 frames a second when the move ends in the first 2 seconds). The frames stay in the temp folder: never stored in the project, uploaded or committed.
- **Write the move as one line** before you build it: what moves, the easing, the duration, the direction ("the card rises 12px and fades in, ease-out, 300ms, bottom to top"). Build one move from that line onto the mechanic or the signature element, in the direction's motion word; never its frames, shapes or footage, never a 1:1 copy.
- **No ffmpeg, a refused run or only a poster:** see it by its `posterUrl`, take what the still shows, and say "motion not analysed" under To confirm.

Under reduced motion the end state shows at once. The reply names it once with its `sourceUrl`; the page, its code and its alt text never name the clip.

## 9. Motion clips of the hero and keeps

For the hero and the keeps only, never search results: `get_snapshot { itemIds, detail: true }` lists a curated Awwwards site's clips under `Motion:`, each a name and a video link.

- **When:** the item has clips and the direction asks for movement (its words say motion, animation, interactive, scroll, transition or micro-interaction, or `tokens.mechanic.motion` is not `still`), or the build animates. Otherwise skip this section.
- **Pick 1 or 2 clips** across the hero and keeps whose names fit the mechanic or the signature element ("Page Transition" for a route change, "Hover Microinteractions" for a card grid).
- **With a shell:** per clip, `node "<T>/gb-frames.mjs" <video link> --frames 8 --max 600`: 8 frames spread evenly over the whole clip, tiled 4 by 2, at most 1600 px wide. Look at the sheet, then delete it with `rm <the sheet path it printed>`; gb-frames already deleted the video.
- **Write one line per clip** before you build, beside section 8's line: what moves, the timing in ms, the easing feel and the trigger (load, scroll, hover, tap), for example "Page Transition: a black panel wipes up over the old page, about 600ms, strong ease out, on link tap". Build the mechanic in the direction's motion word with section 2's tokens, never a one to one copy.
- **No shell (claude.ai chat) or a refused run:** use the clip names and the jury's animations score when shown; end the line with "from the clip names, not watched" and never say you watched it.

Never upload, place, store or commit a clip, a sheet or a frame; the reply names each clip used with its video link beside the item's source link.
