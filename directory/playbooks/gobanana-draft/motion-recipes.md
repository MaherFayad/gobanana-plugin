Reference, load on demand: the mechanic spec names a motion recipe, or gb-measure prints WARN static.

# Motion recipes

Read when the mechanic spec names a recipe, or the page builds a reveal. Start from the recipe, then fit it to the motion tokens already on the page (`--ease-*`, `--dur-*`). Plain CSS and JS, so they work in a single file; in an app route use the project's primitive (its motion is already right) and keep only the mechanic's own code.

## Popover or menu (native `popover`)

```css
.menu { transform-origin: var(--origin-start) top; transition: opacity var(--dur-pop) var(--ease-out), transform var(--dur-pop) var(--ease-out), display var(--dur-pop) allow-discrete, overlay var(--dur-pop) allow-discrete; }
.menu:not(:popover-open) { opacity: 0; transform: scale(0.95); }
@starting-style { .menu:popover-open { opacity: 0; transform: scale(0.95); } }
```

A dialog is the same with `<dialog>`, `showModal()`, `scale(0.96)`, `--dur-modal`, centered, and `::backdrop` fading with it.

## Sheet with drag and momentum

```css
.sheet { position: fixed; inset-inline: 0; bottom: 0; max-height: 85dvh; padding-bottom: max(34px, calc(16px + env(safe-area-inset-bottom, 0px))); transform: translateY(100%); transition: transform var(--dur-sheet) var(--ease-drawer); }
.sheet[data-open] { transform: translateY(0); }
.sheet .grip { touch-action: none; } .sheet .body { overflow-y: auto; overscroll-behavior: contain; }
```

```js
const rubber = (o, d, c = 0.55) => (o * d * c) / (d + c * Math.abs(o)); // resist past the edge
const project = (v, d = 0.998) => ((v / 1000) * d) / (1 - d);          // where a flick lands, v in px/s
let y0 = 0, dy = 0, hist = [], dragging = false;
grip.addEventListener("pointerdown", (e) => {
  if (dragging) return; // one finger only
  dragging = true; grip.setPointerCapture(e.pointerId);
  y0 = e.clientY; dy = 0; hist = [[e.timeStamp, 0]]; sheet.style.transition = "none";
});
grip.addEventListener("pointermove", (e) => {
  if (!dragging) return; dy = e.clientY - y0;
  hist.push([e.timeStamp, dy]); if (hist.length > 5) hist.shift();
  sheet.style.transform = `translateY(${dy < 0 ? -rubber(-dy, sheet.offsetHeight) : dy}px)`;
});
function release() {
  if (!dragging) return; dragging = false;
  const [t1, a] = hist[0], [t2, b] = hist.at(-1), v = ((b - a) / Math.max(t2 - t1, 1)) * 1000;
  const close = dy + project(v) > sheet.offsetHeight / 2 || v > 110;
  sheet.style.transition = close ? "" : "transform 410ms var(--spring-sheet)";
  sheet.toggleAttribute("data-open", !close); sheet.style.transform = "";
}
grip.addEventListener("pointerup", release); grip.addEventListener("pointercancel", release);
```

Close on a flick (speed) as well as on distance. A horizontal drag: 10px of movement before it commits to an axis, and `dx * -1` in RTL. With Motion, pass the release speed as the spring's `velocity`.

## Tab mark

```css
.tab-mark { position: absolute; bottom: 0; left: 0; width: 1px; height: 3px; transform-origin: 0 0; transition: transform var(--dur-morph) var(--ease-in-out); }
```

```js
const moveMark = (tab) => (mark.style.transform = `translateX(${tab.offsetLeft}px) scaleX(${tab.offsetWidth})`);
```

`offsetLeft` is physical, so this works in both directions (the lint's CHECK on `left` is expected). A pill mark with text inside: duplicate the tab row in the active colors and animate its `clip-path: inset()` instead, so text and fill change together.

## Rows enter and leave

A closed panel also takes `visibility: hidden` (transition it with `allow-discrete`), so screen readers, Tab and the measure script skip it.

```css
.row { display: grid; grid-template-rows: 1fr; transition: grid-template-rows 200ms var(--ease-out), opacity 200ms var(--ease-out), transform 200ms var(--ease-out); }
.row > * { overflow: hidden; }
.row[data-leaving] { grid-template-rows: 0fr; opacity: 0; }
@starting-style { .row { opacity: 0; transform: translateY(8px); } }
```

Leave: set `data-leaving`, remove on `transitionend`, then an undo toast. A first load may stagger 50ms a row, 6 rows at most.

## Number change

```js
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, ease = getComputedStyle(document.documentElement).getPropertyValue("--ease-out");
const fmt = new Intl.NumberFormat(lang === "ar" ? "ar-SA-u-nu-latn-ca-gregory" : "en-SA-u-ca-gregory", { style: "currency", currency: "SAR", currencyDisplay: "code" });
function setAmount(el, value) {
  el.textContent = fmt.format(value); // "1,250,000.00 SAR": Western digits, SAR stays Latin
  if (!reduce) el.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 200, easing: ease });
}
```

Plain `ar-SA` gives Arabic-Indic digits: always add `-u-nu-latn`. `font-variant-numeric: tabular-nums`; announce the new total through the page's one `role="status"` region, not a second live region. In React: NumberFlow with the same `locales` and `format`.

## Hold to confirm

```css
.hold .fill { clip-path: inset(0 100% 0 0); transition: clip-path 200ms var(--ease-out); }
[dir="rtl"] .hold .fill { clip-path: inset(0 0 0 100%); }
.hold:active .fill { clip-path: inset(0 0 0 0); transition: clip-path var(--dur-hold) linear; }
```

Commit on the fill's `transitionend` while the button is still `:active`. Space held on the focused button works the same. Say "hold to delete" in the page's language next to it.

## Morph (one element changes place or size)

```js
function morph(el, change) {
  const a = el.getBoundingClientRect(); change(); const b = el.getBoundingClientRect();
  if (reduce) return;
  el.style.transformOrigin = "0 0";
  el.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})` }, { transform: "none" }], { duration: 250, easing: "cubic-bezier(0.77, 0, 0.175, 1)" });
}
```

Text inside stretches: crossfade it, or use `document.startViewTransition` where the browser has it.

## Reveal (public and Bananas pages, motion section 7) and header collapse (Bananas pages only)

```css
@media (prefers-reduced-motion: no-preference) { html.js .reveal:not([data-visible]) { clip-path: inset(0 0 100% 0); } }
.reveal { transition: clip-path 600ms var(--ease-out); }
@supports (animation-timeline: scroll()) { @media (prefers-reduced-motion: no-preference) {
  .header-art { animation: fold linear both; animation-timeline: scroll(); animation-range: 0 64px; }
  @keyframes fold { to { opacity: 0; transform: translateY(-24px); } }
} }
```

Add `class="js"` to `<html>` from an inline script in the head. Set `data-visible` once from an `IntersectionObserver`, then disconnect. With no script or reduced motion, the content is simply there. The header's title row is `position: sticky`; only the art folds.
