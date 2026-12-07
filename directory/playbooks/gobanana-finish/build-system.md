Reference, load on demand: setting up or extending a component system (base, style, libraries). The builder reads playbook `gobanana-draft/core` first.

# GoBanana build system: base, style and libraries

Sections 3a to 3c of playbook `gobanana-finish/build-rules`, kept here so a single file draft does not read them. Read it for an app route draft, Finished mode (stage 8 and 9) or apply in place. The component ladder in build rules section 3 comes first.

### 3a. Which library, and why shadcn stays the layer

shadcn stays the layer: one code layer over three bases (Base UI, the default since July 2026; Radix, `-b radix`; React Aria, `--base aria`), the same 8 styles on each, presets that restyle without a rewrite (`shadcn apply --preset <code>`, [changelog](https://ui.shadcn.com/docs/changelog/2026-04-shadcn-apply)), code the project owns, and an official agent skill and MCP server. GoBanana's install command (`export_kit` `system`) is a shadcn registry item of theme variables, the same on every base.

**Pick the base:**

| Product | Base | Why |
| --- | --- | --- |
| An Arabic page, two languages, bookings, dates, numbers | **React Aria** (`npx shadcn@4.23.0 init --base aria`) | The deepest i18n of the three: "translations in over 30 languages, localized date and number formatting and parsing... 13 calendar systems, 5 numbering systems, right-to-left layout" ([React Aria](https://react-aria.adobe.com)). Wrap the app in its `I18nProvider` with the locale, so portals (dialogs, popovers) get the right direction. |
| Everything else, new project | **Base UI** (the default, `npx shadcn@4.23.0 init`) | shadcn's default since July 2026; smaller bundles than Radix |
| The project already runs shadcn on Radix | **Keep Radix** | Never change a project's base as a side effect of a design task |

**Other libraries:** HeroUI and daisyUI only when the project already uses them (`export_kit` `heroui_theme`, `daisyui_theme` carry the same values); never Mantine, MUI, Untitled UI or Park UI beside shadcn in a new project.

**Unverified:** whether shadcn's automatic RTL class transform (`"rtl": true`) works the same on the React Aria base as on Base UI and Radix. The RTL docs say the transform "is only available for projects created using `shadcn create`". Check on the first Arabic build and record the result in `DECISIONS.md`.

### 3b. From a picked direction to a shadcn style

The hero's look (its type class, density, radius and depth in the tokens) picks the closest style. Tokens then do the rest:

| Direction language | Closest style |
| --- | --- |
| Balanced density, neutral composition | Vega (the classic look) |
| Dense, list-first or data-heavy | Nova or Mira (compact) |
| Rounded type class, airy density, soft depth | Maia (soft and rounded) |
| Grid or poster composition, sharp edges, condensed or mono type | Lyra (boxy and sharp) |
| Anything else | Luma, Rhea or Sera: look at each on shadcn/create and pick by eye. |

**Rules:**
- **Drafts:** never run `shadcn apply` or `init` in an existing project. `apply` reinstalls the existing components, which can overwrite local edits. The direction lives in scoped token overrides only (section 6).
- **Finished, new project:** `init` with the chosen base and style, then `npx shadcn@4.23.0 add https://gobanana.fun/r/<token>/system.json` (the `<token>` from `export_kit` `system`; never hand-written tokens).
- **Finished, existing shadcn project after Gate 2:**
  1. Run `apply` only when the project's components have no local edits. Check with `git diff` against a fresh `shadcn add` of the same component.
  2. Otherwise change tokens by hand.
  3. Ask before either one (a subagent returns this as a question for the main thread).

**shadcn components are the project's own code once added.**
- Edit them in place for project-wide fixes.
- Keep the direction's look in tokens and variants, not in hard edits to every file.
- The signature move lives in `components/signature/`, so it can be tuned or removed in one place.

### 3c. Single-job libraries

The ladder still comes first. These are for a job the project's components do not cover. A project on MUI, Chakra or Ant uses that library's own toast, drawer and menu, never these beside it.

| Job | Pick | With shadcn | Notes |
| --- | --- | --- | --- |
| Toasts | Sonner | `npx shadcn@4.23.0 add sonner` | One `<Toaster>` at the root with `dir` from the locale; `bottom-center` on phones; the inline end corner on desktop (`bottom-right` LTR, `bottom-left` RTL). Keep its own motion. |
| Command menu | cmdk | `add command` | Opens and closes with no animation (used 100+ times a day) |
| Bottom sheet, drawer | the base's own, else `add drawer` (Vaul) | | Check Vaul's maintenance status in its README before a new product depends on it |
| Code input | input-otp | `add input-otp` | `inputmode="numeric"`, `autocomplete="one-time-code"`, `dir="ltr"` |
| Charts | recharts | `add chart` | Style it to playbook `gobanana-draft/work-screens`, never the library's defaults |
| Springs, layout and exit motion, gestures | motion | `npm i motion` | Only when CSS cannot: the signature's gesture or exit. Never for a fade |
| Changing numbers | NumberFlow | `@number-flow/react` | `locales="ar-SA-u-nu-latn"` for Western digits |
| Drag to reorder | dnd kit | | Keyboard sensor on; test the keys in RTL |
| Lists over 1,000 rows that cannot be paged (feeds, logs) | Virtuoso | | Tables page first (playbook `gobanana-draft/tables-and-search`) |

- **Drafts:** use what `package.json` already has. Add a dependency only when the mechanic needs it, and say so in one line.
- **Single file drafts take no libraries:** `<dialog>` with `showModal()` for dialogs, the `popover` attribute for menus and tooltips, `<details>` for an accordion, a `role="status"` region for a toast, `scroll-snap` for a carousel, WAAPI for motion. Never a `<div>` dialog with hand written focus handling.
- **Never hand roll** a toast stack, a command menu, a date picker or a drag list in an app route.
