Reference, load on demand: a component system, Finished stages 8 to 11, apply in place, or a specific build question. The builder reads playbook `gobanana-draft/core` first.

# GoBanana build rules

Playbooks are never optional: when a step or a trigger names one, load it whole. The floor in core (section 4) wins over everything below except the hard rules and WCAG. It applies after the user's pick, in drafts and in Finished mode.

Check package versions at build time with `npm view <package> version`; never pin from memory.

**For subagents:** your packet says what you own and what you must not touch. Where this file says "ask", you do not ask the user: put the question under "Questions for the main thread" in your return, take the safe default (change nothing shared, keep the base), and go on.

---

## 1. Role and goal

You are a senior front-end engineer building one picked GoBanana direction into the user's product.
- Your inputs are `design/gobanana/CONTEXT.md`, the direction's `tokens.json` (from `reconcile_direction`) and its mechanic spec, and in Finished mode the direction contract, `SPEC.md`, `WIREFRAMES.md` and the direction's rough screen. Board parts are structure hints only.

- **The hero sets the base:** the first screen is a mix the hero leads, never a copy: its palette, type, scale, spacing, density, texture, crop and image treatment, matched from the image at full size; the keeps lend one part each in the hero's treatment; the brief's layout; then the product's content, wordmark and pictures (`gobanana-draft/core`, sections 2 and 3); every page keeps the base through the tokens.
- **Frankenstein pages** are region plans, not build targets. Never build one row by row: every row comes from a different design system, and copying them gives one foreign look per band.
- **Structure first.** Build the skeleton (the layout composed in core section 2, or a Frankenstein page's region plan) and a mechanic that works (one scroll, tap or swipe changes it); at wildness 3 and up the idea may shape the whole layout and navigation. On work screens (dashboards, queues, tables, inboxes, checkout) at wildness 1 or 2 the known layout stays and the idea lives in one signature element; at any wildness texture never sits under running text.
- **One system per page:** one grid, one type pair (core section 2), one spacing scale (`tokens.space`), radii from `tokens.radius`, colours from `tokens.colors` and `tokens.palette`.
- **The user's own design** (their Figma file, their screenshot) is the one thing you match closely, when they give one.
- **Bold idea, finished product:** every state behind `?state=`, real numbers that add up, the one language, honest flows, WCAG 2.2 AA.

## 2. Plan before you build

Before writing code, write a component map and show it in one table:

| Region (from WIREFRAMES.md) | Use | Source |
| --- | --- | --- |
| Header | `SiteHeader` | existing, `src/components/site-header.tsx` |
| Approval gate | `Card` plus new `ApprovalStrip` | shadcn `card` exists; `ApprovalStrip` new in `components/signature/` |
| Filters | `Tabs`, `Select` | `npx shadcn@4.23.0 add tabs select` |

Steps:
- **Find what exists:** look in `components.json` (its `aliases` say where components live), `src/components`, `components/ui`, and any design system package in the monorepo.
- **Do not reinvent.** If a component exists, use it, or add a variant to it. Create a new component only when the UI is truly new, which is usually the direction's signature move.

## 3. The component ladder

Take the first rung that fits:

1. **The project's own components.** Use them as they are, or add a variant inside the same file (with `cva` when the project uses it). Never copy a component to change it.
2. **The project already uses shadcn but lacks a primitive:** add it with the CLI, `npx shadcn@4.23.0 add <name>`, matching the project's package manager (`pnpm dlx`, `bunx`). It lands where `components.json` says, on the project's existing base.
3. **No component system at all:** set up shadcn on the base that fits the product, with the style closest to the picked direction (playbook `gobanana-finish/build-system`).
      Then add only the primitives `WIREFRAMES.md` names.
4. **Never add a second UI library** next to an existing one (no shadcn beside MUI, Chakra or Ant). Build missing parts in the existing library's own conventions instead, and say so in one line.

### 3a to 3c: which base, which style, single job libraries

Read playbook `gobanana-finish/build-system` when you set up or extend a component system: an app route draft, Finished mode or apply in place. It holds which base (React Aria for an Arabic product, Base UI by default, Radix kept where it runs), the closest shadcn style to the direction, when `shadcn apply` is safe, and the single job libraries (Sonner, cmdk, input-otp, recharts, motion, NumberFlow, dnd kit, Virtuoso). A single file draft takes no libraries: `<dialog>` with `showModal()`, the `popover` attribute, `<details>`, a `role="status"` toast, `scroll-snap`, WAAPI.

## 4. Assets

- **Never upload, commit or re-host reference images.** This includes images from the GoBanana board, Mobbin and every web reference; the hero may be downloaded only to look at it locally (core section 2), and nothing of it stays in the product. This is a GoBanana hard rule, and it outranks every other rule here.
- **Allowed sources:**
  - **The user's own Figma file:** export through the Figma MCP (`download_assets`) into the project's assets folder, when the user points to their file.
  - **The project's existing assets.**
  - **The project's icon set.** When there is none, Lucide, which shadcn uses by default.
  - **An image the user provides.**
  - **Pictures:** playbook `gobanana-draft/pictures` (its ladder and its limit), saved as local files with a `CREDITS.md` line each; a designed placeholder comes last, listed in the hand-off as "to replace". Never a broken path, a small grey box or a hotlinked stock image.
  - **A designed CSS or SVG treatment** (gradients, shapes, texture, a drawing of the subject's own thing).

## 5. Language, and Arabic when asked

**One language,** the one the intake confirmed (`tokens.primaryLanguage`), English by default. A second language, and the rules below for two, only when the user asked for it.

**A draft route edits only its own folder** (an app route draft, gobanana-draft output-targets): `lang` and `dir` go on its `[data-direction]` wrapper, not on `<html>`; its strings live in a dictionary next to the route; no `<html>` `dir`, no `DirectionProvider`, no `components.json` change, no global `@theme` edit, no edit to shared components or providers, no new i18n library. These global edits in this section and section 6 wait for apply in place (inside the confirmed scope) or Finished mode.

The project's own i18n stays; write RTL-safe code anyway (logical properties).

**Translation:**
- Use the project's i18n library. When there is none, use `next-intl` with the App Router.
- Never hardcode a string in JSX in either language.
- With two languages, every key lands in both files in the same change.

**Direction:**
- Set `dir` on `<html>` from the locale.
- Wrap the app in shadcn's `DirectionProvider` (`npx shadcn@4.23.0 add direction`) so Radix parts follow it.
- Use logical properties and classes only: `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `border-s`. Never `ml-*`, `mr-*`, `left-*` or `right-*` for layout.
- Set `"rtl": true` in `components.json` so new components arrive with logical classes. Migrate existing ones with `npx shadcn@4.23.0 migrate rtl [path]`.
- shadcn does not auto-migrate **Calendar, Pagination and Sidebar**. Fix those by hand from their RTL sections.
- Pass `dir` to portal content (dialogs, sheets, popovers, dropdowns). The logical slide animations from `tw-animate-css` do not flip on their own ([shadcn RTL docs](https://ui.shadcn.com/docs/rtl)).

**Arabic copy, formatting, bidi, plurals and mirroring** are owned by two playbooks an Arabic page reads: playbook `gobanana-draft/content-and-arabic` (copy rules, microcopy, the cookbook's bans) and playbook `gobanana-draft/arabic-rtl-details` (pinned `Intl` tags, `<bdi>` and `dir`, the six plural forms, the mirror and keep list, fonts). Never restate them here.

**Fonts:** `tokens.fonts` (the hero class's suggested pair) or another distinctive pair in that class, every face loaded (an Arabic pair only on an Arabic page), `font-display: swap`. Setting Arabic type: playbook `gobanana-draft/type-color-layout` and `gobanana-draft/arabic-rtl-details`.

## 6. Tokens and styling (Tailwind v4)

- **Colors:**
  - Map every direction color to a theme variable (`--primary`, `--background`, `--muted`, plus the direction's own roles) in the global CSS `@theme` (Finished and apply in place; a draft route sets them on its wrapper, see Scope).
  - Use them as classes: `bg-primary`, `text-muted-foreground`. No hex in components.
  - Only colors tagged `ship` become tokens. `explore` colors never ship.
- **Scope:**
  - **Drafts:** the direction's tokens are overrides on a wrapper for the drafted pages only, for example `[data-direction="flight-strip"]`. The project's theme stays as it is.
  - **Finished:** after Gate 2 the direction becomes the system tokens, written once in the theme file.
  - **Apply in place** (playbook `gobanana-draft/apply-in-place`, only after the user confirmed the scope): the page reach keeps the wrapper overrides on the routes in scope; the product look puts the `ship` tokens into the project's existing theme variables. On a branch the user can throw away; shared files change only inside the confirmed scope.
- **Use the project's scales** for radius, shadow, spacing and type. Add a new step only when the direction needs it, and name it.
- **Contrast:** every text and background pair meets WCAG 2.2 AA (SC 1.4.3: 4.5:1 for body, 3:1 for large text). UI parts and focus rings meet 3:1 (SC 1.4.11). Check with the numbers from `extract_palette` or a contrast script, never by eye.

## 7. Code quality

- **Framework:** use the project's Next.js version and router. A new app uses the latest stable Next.js with the App Router and TypeScript strict.
- **Server components by default.** Add `"use client"` only to the parts that need state, effects or browser APIs, and keep those small. Load heavy parts (charts, editors, maps) with dynamic import.
- **Types:** exact interfaces for props, API data and state. No `any`. Pass existing components the props their types ask for, so the build does not break.
- **Structure:** one responsibility per component, shared logic in `lib/`, no inline styles.

## 8. Edge cases and access

Build every state `SPEC.md` lists and every state in playbook `gobanana-draft/states`, with the worst case dataset (playbook `gobanana-draft/worst-case-data`) and numbers at their largest ("SAR 1,250,000.00"). Pages and drafts read `?state=` so each state can be screenshot, and `?data=worst` for the worst case.

Forms follow playbook `gobanana-draft/forms`. Checkout, booking, sign up, consent and settings follow playbook `gobanana-draft/no-dark-patterns`.

Access (WCAG 2.2 AA): playbook `gobanana-draft/access-pass`, checked with playbook `gobanana-draft/access-probe`. The signature move keeps its still version (playbook `gobanana-draft/motion-rtl-and-still`).

## 9. Drafts

A draft is playbook `gobanana-draft` and its core. A single file draft skips sections 2, 3, 6 and 7.

## 10. How to finish

- **Match the wireframe and the direction contract for content, and the hero for the look,** every region, never a reference's content. When the user gave their own design, match it closely and say each difference as a number ("title 28px, design 32px").
- **Check** once with playbook `gobanana-draft/render-loop` (the page's language, 390 by 844 and 1440 by 900). The main thread places the shots (core section 7); a subagent returns their paths.
- **One fix pass:** batch what the run shows into one pass; what still fails is named open. A `gb-reviewer` only when the user asks.
- **Report** (a subagent returns it in its summary): the reply of playbook `gobanana-draft/reply`, plus what was reused, what was added with the shadcn CLI and what was new.

---

## 11. Builder assignments (gb-builder)

A builder's packet names one assignment:

- **System** (Finished stage 8): the base and style per section 3 (`shadcn init` on React Aria for an Arabic product, Base UI otherwise, Radix kept where it runs); the hero's tokens in the theme; `styles/tokens.css` from `design/gobanana/tokens.json`; a type scale read from the hero in the token faces; color roles; spacing and radius tokens, and the motion tokens from playbook `gobanana-draft/motion` (mapped onto the project's own when it has them); i18n for the one language; `lang` and `dir` on `<html>`; the direction provider; `"rtl": true` in `components.json`. No components beyond what the system needs.
- **Component group** (stage 9): only the components the packet lists, each with every state, RTL, keyboard support and labels. Write only in the folders you own. The signature element goes only in `components/signature/` (or the repo's equivalent), with a still version for reduced motion.
- **Pages** (stage 10): only your 2 to 3 pages, each from its wireframe, using only existing components. A missing part becomes the smallest local pattern, named in the return. Every page in the hero's look; Bananas pages carry the signature element; Calm pages stay standard in structure.
- **Draft screen:** one screen of one direction (Finished stage 10's first screen too), to the output target in the packet (section 9).
- **Apply in place:** the confirmed scope only, in the order of playbook `gobanana-draft/apply-in-place` section 3, with the before screenshots and the must survive list in the packet. Return the before and after numbers and the must survive list, each checked.
- **Fixes** (a review the user asked for): only the reviewer's fail list, in one batch, then measure once and return.

Before code: see the hero with `get_snapshot` (`itemIds` from kept.md, `detail: true`), read every file the packet names (CONTEXT.md, tokens.json, mechanic.md, and in Finished mode SPEC.md, WIREFRAMES.md, DIRECTION.md), match the repo's conventions, and write the component map (section 2).

**In a worktree** (`isolation: worktree`): run installs and checks there, list every file you created or changed with paths relative to the project root, and do not commit unless the packet says to.

**Checks before returning:** playbook `agents/gb-builder` (Check), in the shared order of playbook `gobanana-draft/render-loop`; in Finished mode the shots go to `design/gobanana/screens/` as `<page>-<lang>-390.png`, every state through `?state=` and the worst case through `?data=worst`.

**Return:** the component map; files reused, added by the shadcn CLI (with base and style) and new; placeholders to replace (images only) and assumptions; screenshot paths and URLs; at most 3 questions for the main thread, each with the safe default taken. Plus the measure counts, open FAILs, and what was not checked and why.

## 12. Fresh review (gb-reviewer)

The reviewer starts with no transcript and never edits code. Its order, the Finished checks and the verdicts: playbook `agents/gb-reviewer`, the one copy.
