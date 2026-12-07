Reference, load on demand: a question about the phone baseline: viewport, safe areas, inputs, the keyboard.

# Phone web: the 390 basics

Read on every draft: the 390 baseline that makes a page feel like an app, not a website in a browser. Ship it with the first screen, not as a fix. gb-measure checks it at 390: `side-margin`, `overflow`, `home-indicator` and `target-size` are FAILs, and gb-lint FAILs `lint-viewport-fit`, `lint-zoom-blocked` and `lint-tap-highlight`.

## Baseline (single file)

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<meta name="theme-color" content="<the top bar's ground color>">
```

```css
html { -webkit-tap-highlight-color: transparent; -webkit-text-size-adjust: 100%; }
body { min-height: 100dvh; }
input, select, textarea { font-size: max(16px, 1rem); }
button, a, [role="button"], [role="tab"] { touch-action: manipulation; }
button, [role="button"], [role="tab"], .chip { -webkit-user-select: none; user-select: none; }
.top-bar { padding-top: env(safe-area-inset-top, 0px); }
.tab-bar { padding-bottom: max(34px, env(safe-area-inset-bottom, 0px)); } /* labels clear the home indicator: gb-measure home-indicator */
.bottom-bar, .sticky-cta { padding-bottom: max(34px, calc(16px + env(safe-area-inset-bottom, 0px))); }
@media (hover: hover) and (pointer: fine) { /* every :hover rule lives here */ }
```

- App screens (`mobile`, `webapp`): add `html { overscroll-behavior: none; }`. Website pages keep pull to refresh.
- Every scrolling panel inside the page (sheet body, chat, side list): `overscroll-behavior: contain`.
- A light and a dark theme: one `theme-color` per `prefers-color-scheme`.

## App route

- Next.js: export `viewport` from the draft's own page (`viewportFit: "cover"`, `interactiveWidget: "resizes-content"`, `themeColor`), never from a shared layout.
- Tailwind v4: `h-dvh` or `min-h-svh`, never `h-screen` (it is 100vh). `touch-manipulation`, `select-none`, `overscroll-contain`, `pb-[max(34px,env(safe-area-inset-bottom))]` on a tab bar, `motion-reduce:`. Its `hover:` already sits inside `@media (hover: hover)`.

## Lines that are easy to get wrong

- `100dvh` for the app shell, `100svh` for a hero, never `100vh` (the bottom button hides under the URL bar).
- Never stop the input zoom with `maximum-scale=1` or `user-scalable=no`: that blocks zoom (SC 1.4.4). 16px inputs stop it.
- Tap highlight off means every tappable thing needs its own `:active` press.
- `user-select: none` on controls only, never on `body`: people copy booking codes.
- A JS carousel takes `touch-action: pan-y`, a drag handle `none`; a native `scroll-snap-type: x mandatory` carousel needs neither.

## Inputs

Types, `inputmode`, `autocomplete`, `enterkeyhint` and `dir` per field are in forms. Codes, usernames and emails also take `autocapitalize="none"`, `autocorrect="off"`, `spellcheck="false"`.

## Checks at 390

| Check | How |
| --- | --- |
| Viewport line, no zoom lock, tap highlight, hover gated, no `100vh` | The lint in playbook `gobanana-draft/motion-lint` |
| Inputs at 16px or more | In the browser: `[...document.querySelectorAll("input,select,textarea")].filter(e => parseFloat(getComputedStyle(e).fontSize) < 16).length` is 0 |
| Sticky button, tab bar and bottom bar clear the home bar | The CSS says `max(34px, env(safe-area-inset-bottom))` or the `calc` form inside `max(34px, ...)`; gb-measure `home-indicator` passes |
| Every tappable thing has `:active` | Read the CSS |
| Main mobile actions 44px, others 24px (SC 2.5.8) | Measure |
| Nothing scrolls sideways (SC 1.4.10) | The 390 screenshots |

The 390 screenshot is a desktop browser at phone width: it shows no touch. For a touch check use the Playwright MCP or a script with `isMobile: true, hasTouch: true` (Chromium). Do not use `--device="iPhone 13"` on the Playwright CLI: it switches to WebKit and fails unless WebKit is installed. Sticky hover, the tap delay, rubber banding, safe areas and the keyboard only show on a real phone: report them as "not checked: needs a phone", never as pass.
