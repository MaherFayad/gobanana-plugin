Reference, load on demand: the mechanic moves: what flips in RTL and its still version.

# Motion: right to left and the still version

Read whenever something on the screen animates: the right to left flips and the reduced motion version ship with the animation, never as a follow-up. On an RTL page gb-lint (`gb-measure --lint`) marks the physical ones CHECK (`lint-translate-dir`, `lint-physical-origin`, `lint-physical-side`); motion with no reduced motion block FAILs `lint-no-reduced-motion`, and content the still version hides FAILs `reduced-motion-hidden`.

## Right to left

`translateX`, `transform-origin` and `clip-path: inset()` are physical: they do not flip with `dir`.

```css
:root, [dir="ltr"] { --x-dir: 1; --origin-start: left; }
[dir="rtl"] { --x-dir: -1; --origin-start: right; }
```

- Slide toward the inline end: `translateX(calc(100% * var(--x-dir)))`.
- Fills and progress: `scaleX()` with `transform-origin: var(--origin-start)`.
- Clip reveals: `inset(0 100% 0 0)`, and `inset(0 0 0 100%)` under `[dir="rtl"]`.
- Side sheets open from `inset-inline-end`. tw-animate-css slide classes do not flip: add the `rtl:` twin.
- Arrow keys follow reading order: in RTL, ArrowLeft is next. React Aria does it; plain JS must swap.
- Drags: multiply `dx` by -1 in RTL before thresholds and snap points.
- A mark placed from `offsetLeft` is already physical: no flip.
- Never flip: vertical motion, media scrubbers, time charts, number changes, a split flap. Never animate these variables (an animated inherited variable recalculates every child).

## The still version (prefers-reduced-motion)

Reduced motion means gentler, not dead: a short fade or the finished frame.

- Keep the end states. Drop `transform` from every transition list and keep `opacity` at 150 to 200ms:

```css
@media (prefers-reduced-motion: reduce) {
  .sheet, .menu, dialog, .tab-mark, .row { transition-property: opacity, display, overlay; transition-duration: 150ms; }
  .card:hover, .card:focus-visible, .cta:active { transform: none; }
}
```

- Hover and focus transforms, loops, parallax, scroll-driven motion and stagger delays off. In JS, `matchMedia("(prefers-reduced-motion: reduce)").matches` skips FLIP and WAAPI moves. A hold keeps its fill: it is progress.
- `prefers-reduced-transparency: reduce`: glass uses `material.glass.panelSolid` and no `backdrop-filter`. `prefers-contrast: more`: solid panels plus a 1px border at 3:1.
- Anything moving on its own longer than 5 seconds gets a pause control (SC 2.2.2). A video the project owns: 5 to 15s, muted, looped, inline, with a poster and a visible pause button; paused under reduced motion. Nothing flashes more than 3 times a second (SC 2.3.1).
