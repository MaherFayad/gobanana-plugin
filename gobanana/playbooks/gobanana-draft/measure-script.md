Reference, load on demand: to run gb-measure and read its checks and measure.json.

# Measure script

Accessibility, honesty and mechanic checks, measured in the rendered page. It runs once per draft, in the finished-page commands of core section 5.

## Run

1. Core section 5 says where the script is (`<T>`, the plugin's tools folder). Its outputs go to `--out`, else `design/gobanana/.checks/`.
2. Playwright: the script loads it from the user's project only and installs nothing. When it says Playwright is missing, ask the user to install it in their project (`npm i -D playwright`, then `node_modules/.bin/playwright install chromium`); never install it yourself. Until then: `check_draft` (render-loop, Blocked or no browser).
3. Core section 5 runs it (a dev server URL for an app route). `--languages` defaults to `tokens.primaryLanguage`: the one language. It renders at 390x844, 1440x900 and 1440 with reduced motion (with `--viewport 390x844` or `1440x900`, only that size), and prints each FAIL and WARN with its runs. `--viewports 1440x900,1024x768` checks every size in one run. `--at 2026-12-03T14:30:00+04:00` fixes the page clock before load. Use it on a page that promises a time (today, tonight, tomorrow): run once on each side of the cut-off. `WARN time-claims` means one state shows both a today and a tomorrow claim; pick one by the clock. It exits 0 when it ran, FAILs or not: the FAILs are in its output and measure.json. A static kind's artboard: `--artboard WxH`, its text judged as shown `--display-width N` wide (default the width; 368 for a 1080x1350 post, as its Artifact shows it), and no mechanic, target, state or phone checks (playbook `gobanana-draft/static`). On an artboard every px gb-measure reports is as shown (`--display-width`); `text share` is printed for every artboard, the WARN only with `--ad`.
4. Finished app and work screens also run it with `?data=worst`; a path with a query works.
5. It writes `measure.json` into `--out` (`measure-data-worst.json` for `?data=worst`): the FAIL and WARN counts and ids, the numbers per run, a `measure` object, `checks` and `parts` (the `data-part` names found); `--lint` runs gb-lint first and adds `lintFails` and its `lint-` ids to `failIds`. Pass that object as `measure` on the `add_to_canvas` build item, its `checks` from measure.json's top level (the first round's counts, the same as `round1`; `fails` at the top is this run's), with every FAIL still standing named in `openFails` (the `failIds` plus `lint-<rule>` for each of `lint.rules`; core section 5): the board shows them as open. A rough screen is never measured: it sends `measure: { rough: true }`.

**gb-probe `--tap`** (core section 5): it taps `[data-mechanic-target]`, says what changed, and writes `tap-motion.png` and `tap-reduced.png` (frames at 0, 25, 50 and 100% of the longest transition). `--keys "ArrowRight,j"` presses those keys too; `FAIL mechanic-still`: neither changes anything.

No shell or a refused run: `check_draft` runs the same in-page checks on the server, except `mechanic-still`, `contrast-ground` and `reduced-motion-hidden` (playbook `gobanana-draft/render-loop`).

## What it checks

FAIL is the floor of core section 4, the mechanic or honest content: fix it in step 2 or name it open. WARN is advice. No size caps or colour rules: the hero decides those.

| Check | FAIL when |
| --- | --- |
| overflow | the page scrolls sideways |
| hidden-first-screen, primary-offscreen, covered-content | the first screen or the main action (`data-primary`, else the largest filled button) cut off or covered, at 390 and 1440; any part of a line, or a control, under a fixed or sticky bar on the first screen or at the end of the scroll; a desktop app screen (not a landing or long page) keeps it and every `data-primary` wholly in view |
| body-size, small-text | body (the running paragraph and list text of 6 words or more, never caps, letter-spaced, heading or label lines) under 16px (17px Arabic), none on a screen of labels and data only; any read text under 14px |
| contrast, contrast-ground | text under 4.5:1 (3:1 large text and UI parts), also on glass, gradients and images at the worst point under the glyphs; read on the layer painted under a label (a band, a lip, a sibling panel) |
| text-on-image | text over a photo falls under AA in the worst part of the picture behind it; add a scrim or dark fade, choose a calmer crop, or put the text on a solid panel |
| stretched-image | a picture drawn more than 3% out of its shape; use object-fit: cover (or contain), or set one side and height: auto |
| target-size | a control under 44px at 390 or 24px at 1440 |
| side-margin | at 390: text, a control, or a card or row box within 16px of the left or right edge; an edge to edge band or row, a picture and what pans (a carousel) may run to the edge |
| focus-visible, alt-missing | a control with no visible focus; an `<img>` with no `alt` |
| text-overlap, clipped-text, text-spill, truncated-label | text over text, a control or a mark; text cut by its box or the screen edge; text over 2px out of its card; a heading or button label cut by an ellipsis or clamp |
| blurred-text, hidden-shown, fixed-trapped, empty-tile, colour-only-status | blurred text; a `[hidden]` element still shown; a fixed bar trapped off screen; an empty icon or avatar tile; status told apart by colour alone |
| font-not-loaded | a requested web font (`@font-face` or a font link) never loaded; a face never requested that is no system face |
| home-indicator | at 390: text or a control of a pinned bar (or under a drawn indicator) in the bottom 34px; a bar padded with `env(safe-area-inset-bottom)` passes |
| placeholder, dash, raw-telemetry | lorem, John Doe, Acme, Item 1, TBD; a label that is only Wordmark, Your logo, Logo here or "name to confirm" (a logo or brand sheet's labels pass: Wordmark, Monogram, Logotype, Lockup, Favicon, Symbol, optionally with primary, stacked, reversed, mono, on light or on dark) (real copy such as "Enter your PIN to confirm." passes, and so do a user's own words in `[data-user-text]`); an em or en dash; a shell command or log line in prose |
| placeholder-media, stock-copy, vague-action, emoji | an empty box standing in for a picture; stock phrases ("seamless experience"); a vague main action ("Learn more", "Submit"); an emoji |
| dir, lang-switch, ar-missing, Arabic copy checks | only on an Arabic page: no RTL, no Arabic text, diacritics, Eastern digits, dialect, English in Arabic letters, letter-spacing on Arabic |
| mechanic-missing, mechanic-value, mechanic-still | no `[data-mechanic]` element; a value other than scroll, tap or swipe; a box unchanged after its one action at 390 or 1440 (a scroll-snap box or anchor tiles pass when they move). Mechanic required on draft screens and Finished Bananas pages; Finished Stretch and Calm pages, and apply-in-place restyles of screens it does not reach, pass `--taste-allows mechanic-missing`; else only when the user said the page has no interaction. A landing page passes with none; a marked box must still move. |
| reduced-motion-hidden | content that stays hidden under reduced motion |

WARN: contrast-unmeasured, no-h1, ar-leading, latin-digits-in-arabic, ar-bidi; no-picture (no image, illustration, `<svg><use>` sprite or background picture of 96px square or more: `--subject <words>` or `tokens.subject` names it; `--subject none`, a hero with no picture slot, or a form or settings page with no subject is skipped); static (no control with a transition or animation and no `:hover` or `:active` rule; a focus ring alone does not count). An animation with no reduced motion block is gb-lint's `lint-no-reduced-motion`.

Hooks the checks read: `data-primary` (the main action), `data-mechanic` (the mechanic's box: scroll, tap or swipe), `data-mechanic-target` (the control a tap presses), `data-status` (item marker states), `data-stale` (the error state's last known figure), `data-bleed` (display type cut on purpose), `data-user-text` (the user's own words), `data-on-shape` (a label laid on a shape: a selector for that shape, or empty for any shape; a textPath's own path needs nothing).
