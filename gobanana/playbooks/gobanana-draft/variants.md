Reference, load on demand: the user wants versions to flip between.

# Versions to flip between

2 or 3 full size versions of the one screen to flip between: the user often cannot say what is off, but knows it when they flip.

## When

- The user asks for versions, on the first draft too: build them now.
- The calibration answer is unsure, or "not quite" with no clear fix: build versions instead of guessing again.
- For a Wild or Bananas direction (wildness 4 or 5), offer versions on the personality axis first, so the user sees how loud it can go before the craft is tuned.

## Rules

- Still one screen, one direction, one mechanic, one content set. A version may change the signature element and its motion, or lean further into another of the hero's own colours or treatments; the hero's look, the regions, the must-keeps and the floor stay.
- 2 or 3 versions. After a reaction, version 1 is the draft the user reacted to.
- Each version takes a different position on one named axis: ground (another colour from `tokens.palette`), motion (snap, glide, spring), interaction (tap, drag, hold), weight (a quiet strip, a hero block), personality (a whisper, a statement, a stunt) or the device (what the product's thing becomes). Two versions that differ only in copy are one version: replace one.
- Names say the idea in the page's language ("Quiet"), never A, B, C.
- Every version fully works and passes the checks on its own: every state, keyboard, RTL when the page is Arabic or RTL, real content, gb-measure 0 FAIL, the six axes. Versions of one direction share a look on purpose (the board's sameness counts them once).

## Build

- **Separate files** (`drafts/<slug>-v1.html`, `-v2`): each with its own tokens block, measured and placed on its own with its own `measure`, `fidelity` and `refsUsed` (core section 7).
- **Single file with a switcher** (a signature-only change): one `<template data-variant>` per variant and one stage element where the signature sits. Each variant's script is an `init(stage)` function.
- **App route:** `app/drafts/<slug>/signature/<name>.tsx` per variant plus `switcher.tsx`; nothing outside the draft imports them.
- `?v=2` picks the variant and survives reload; the other switches (`?state=`, `?data=`) keep `v`.
- Keys 1 to 3 switch, R replays. No arrow keys: the mechanic owns them. Keys are ignored in inputs and with a modifier held.
- The variant switcher owns the bottom; the worst case data switch owns the top (playbook `gobanana-draft/worst-case-data`), so they never collide. When a sticky button or the mechanic sits at the bottom, add `data-lift` to raise the switcher above it. `?shot=1` hides both for screenshots.

```html
<nav class="gb-switch" dir="ltr" aria-label="Variants"><!-- one button per variant, name in the page language --></nav>
```

```css
.gb-switch { position: fixed; inset-inline: 0; bottom: calc(24px + env(safe-area-inset-bottom, 0px)); margin-inline: auto; width: fit-content; z-index: 2147483647; display: flex; gap: 2px; padding: 4px; border-radius: 999px; background: rgb(10 10 10 / 0.82); backdrop-filter: blur(12px); box-shadow: 0 8px 24px rgb(0 0 0 / 0.24); font: 13px/1 system-ui, sans-serif; user-select: none; }
.gb-switch[data-lift] { bottom: calc(96px + env(safe-area-inset-bottom, 0px)); }
.gb-switch button { height: 32px; padding: 0 12px; border: 0; border-radius: 999px; background: transparent; color: rgb(255 255 255 / 0.6); font: inherit; cursor: pointer; }
.gb-switch button[aria-current="true"] { background: rgb(255 255 255 / 0.14); color: #fff; }
.gb-switch button:focus-visible { outline: 2px solid rgb(255 255 255 / 0.6); outline-offset: 2px; }
```

```js
const q = new URLSearchParams(location.search), nav = document.querySelector(".gb-switch");
const tpls = [...document.querySelectorAll("template[data-variant]")], stage = document.querySelector("[data-signature]");
const inits = [initQuiet, initGlide, initSpring]; // each variant's init(stage), in picker order
let cur = 0;
function show(i) {
  cur = Math.min(Math.max(i, 0), tpls.length - 1);
  stage.replaceChildren();
  requestAnimationFrame(() => { stage.append(tpls[cur].content.cloneNode(true)); inits[cur]?.(stage); });
  nav.querySelectorAll("button").forEach((b, j) => b.setAttribute("aria-current", String(j === cur)));
  q.set("v", cur + 1); history.replaceState(null, "", "?" + q);
}
nav.querySelectorAll("button").forEach((b, j) => b.addEventListener("click", () => show(j)));
addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest("input, textarea, select, [contenteditable]")) return;
  const n = Number(e.key);
  if (n >= 1 && n <= tpls.length) show(n - 1); else if (e.key === "r" || e.key === "R") show(cur);
});
nav.hidden = q.has("shot");
show((Number(q.get("v")) || 1) - 1);
```

## Check and show

- Separate files: each gets the render loop's runs, one literal command each. One file with a switcher: version 1 gets the full four screenshots, each other one 390 and 1440 with `?v=N&shot=1`, graded on the six axes and its own states; the lint runs once.
- Show the reply of playbook `gobanana-draft/reply` with a variants table in it, no favorite: number, name, axis, when it is the right choice, what it costs. Its one ask, in place of the reply's: "Flip with 1 to 3. Which one should I keep?" (the question tool's options, else the last line "Needed from you: Flip with 1 to 3. Which one should I keep?").
- Asked which you would pick: answer from the product and how often the element is used.

## After the pick

- Keep the pick; delete the other variants and the switcher.
- Write in `mechanic.md`: "Kept: Glide (axis: motion). Not kept: Snap, Spring."
- Add the lesson to CONTEXT.md under the taste words ("prefers a glide over a spring for the total"), so later screens and directions use it.
- Another round instead: vary around the version they leaned to. Two rounds at most, then build the other screens.
