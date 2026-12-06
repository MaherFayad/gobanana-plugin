Reference, load on demand: checking after the build: the access probe, run by the reviewer or one agent alone.

# Access probe

axe misses tab order, reflow, text spacing and hidden focus. This probe checks them on a rendered draft or page in about 20 seconds. It runs once, in the page's one language, with the commands of playbook `gobanana-draft/render-loop`; read it after the screenshots. Its findings are leads: look at each, then grade. It never marks anything as passing on its own.

## Run

The render loop's command runs `gb-probe` on `file://<draft>?shot=1` (no Playwright: the setup line in playbook `gobanana-draft/measure-script`). `?shot=1` hides the dev switches in the screenshots; the probe also skips `.gb-switch` itself.

With the Playwright MCP instead: resize to 320x568 and then 390x844, press Tab in a loop, and run the same `evaluate` bodies.

## Read the output

| Key | Fails when | SC |
| --- | --- | --- |
| `reflow320.scrollsX`, `reflow320.wide` | true, or any element listed | 1.4.10 |
| `reflow320.masked` | true: `overflow-x: hidden` on html or body may hide an overflow; look at `probe-320-<lang>.png` | 1.4.10 |
| `page.main`, `page.h1` | not exactly 1 | 1.3.1 |
| `page.headingSkips` | above 0 | 1.3.1 |
| `page.unlabelled` | any | 1.3.1, 3.3.2 |
| `page.noAutocomplete` | any personal field listed | 1.3.5 |
| `page.under44` | any control under 44x44 px at 390 | 2.5.8 |
| `page.liveRegions` | 0 on a page whose values change | 4.1.3 |
| `page.unnamedDialogs` | any | 4.1.2 |
| `tabs` | the order differs from the visual order; `ring: false`; `covered: true`; a main action missing from the list | 2.4.3, 2.4.7, 2.4.11, 2.1.1 |
| `spacingClipped` | any; look at `probe-spacing-<lang>.png` | 1.4.12 |

`covered` tests only the center point; the eye test looks at the sticky bars. `ring` reads only outline and box-shadow. `under44` skips links inside paragraphs (inline links are exempt).
