Reference, load on demand: the user asks to change the real product ("apply it to our checkout").

# Apply a direction in place

The picked direction INTO the real product ("restyle the checkout we have"): confirm the scope, record the before, build the mechanic first, then prove nothing broke.

## Only when asked

- Run this only when the user asks for the real screens to change. "Draft it", "show me" and "try it" mean a draft beside the product (output-targets).
- Confirm the scope in one line before the first edit, with one of two reaches. **The page** (default): the routes in scope take the direction under a `[data-direction="<slug>"]` wrapper over the project's theme, plus the signature in `components/signature/`; nothing other screens use changes. **The product look:** the direction's ship tokens go into the project's theme and every screen changes; only when the user says so ("restyle the whole app", "changing the theme is fine"). In Claude Code, ask once with AskUserQuestion: Apply to <page> only (Recommended) / Apply and change the product's theme / Draft beside it first. When no draft of this direction was shown and approved, recommend Draft beside it first. Under just go, take the reach the user's words name; with none, the page.
- A whole product (more than about 3 screens, or a new system) is Finished mode: offer playbook `gobanana-finish`.
- Work on a git branch the user can throw away. Never commit for the user unless they asked.

## 1. Record the before

1. Run the product as it is. Screenshot every screen in scope at the brief's viewports (`tokens.viewports`), in the page's language, into the system temp folder (`before-<route>-<lang>-<size>.png`). Run the measure script and the access probe on the running screens (playbooks `gobanana-draft/measure-script` and `gobanana-draft/access-probe`) and keep the numbers. Mechanic required on draft screens and Finished Bananas pages; Finished Stretch and Calm pages, and apply-in-place restyles of screens it does not reach, pass `--taste-allows mechanic-missing`; else only when the user said the page has no interaction.
2. Read the code: the framework, the styling method (Tailwind v3 or v4, CSS modules, styled components, plain CSS), the component library and its base, the i18n setup, the routes in scope.
3. Write what must survive, as a list: routes and URLs, forms and their fields and validation, data flows and API calls, analytics events, feature flags, keyboard shortcuts, payment provider fields and redirects (hosted fields, Apple Pay, 3-D Secure), the brand's own assets (logo, product photos), and every state the screens already handle.

## 2. Decide restyle or redesign, per screen

| | Restyle | Redesign |
| --- | --- | --- |
| Keeps | The layout, the components, the content order | The routes, data, forms and behaviour |
| Changes | Tokens: type, colour, radius, spacing, surface; the signature element on its one spot | The regions, from the direction's region plan, rebuilt inside the existing components |
| Use when | The structure works and the look is the problem | The structure is the problem, or the mechanic needs its own region |

Say which, per screen, in the scope line.

## 3. Order of work: the mechanic first

1. **The signature element and the mechanic** (playbook `gobanana-draft/mechanic-spec`, Build order), built in `components/signature/` (or the repo's equivalent) so they can be tuned or removed in one place, with a still version for reduced motion. On a Restyle screen it takes its one spot; on a Redesign screen it gets its own region.
2. **Tokens.** The page reach: the hero's tokens as overrides of the project's own theme variables under the `[data-direction]` wrapper on the routes in scope (as output-targets, App route, does it). The product look: map them onto the project's existing theme variables (`--primary`, `--background`, the Tailwind `@theme`, the design token file). Never a second theme beside the first; never raw hex in components. In an existing shadcn project, `shadcn apply` only when its components have no local edits (playbook `gobanana-finish/build-system`); otherwise edit the variables by hand.
3. **Type.** Faces from `tokens.fonts` or another distinctive pair in the hero's class, the scale read from the hero, loaded the project's way (next/font, fontsource, a link).
4. **Colour.** The hero's palette by the token roles. Check every text pair at 4.5:1 and UI parts at 3:1 on the surface they sit on.
5. **The frame.** Margins, section rhythm, one h1 per screen, a heading on every section.
6. **States.** Hover, focus, active, loading, empty and error per playbook `gobanana-draft/states`, wherever the old screens lacked them.
7. **Stock parts replaced** by the direction's region plan: icon topped card rows, pill badges, gradient blobs, card grids (slop-tells), unless `mechanic.md` lists them under Deliberate devices or `tokens.heroDevices` names them (the hero reference's own pills, gradient-ground).

Rules while editing:
- Keep the stack. No framework, router, styling or component library migration, and never a second UI library beside the first (build rules, section 3). Check the dependency file before adding anything.
- Keep the content and the copy unless the user asked to change it; fix only what breaks the content rules (no placeholders; Arabic noun labels and Western digits only when Arabic is asked).
- Add a variant to a component rather than copying it. A shared component changes for every screen that uses it: list those screens and check them too.
- Strings stay in the project's i18n files, in every language the project already has, in the same change.

## 4. Prove it

The same check order as every draft and the reviewer: render, look, eye test, measure scripts, beside the hero, grade with playbook `gobanana-draft/craft-check`, fix (playbook `gobanana-draft/render-loop`). Mechanic required on draft screens and Finished Bananas pages; Finished Stretch and Calm pages, and apply-in-place restyles of screens it does not reach, pass `--taste-allows mechanic-missing`; else only when the user said the page has no interaction.

1. Screenshot the same screens at the same sizes and languages (`after-...png`), plus the states you can reach, and run the same scripts.
2. Put before and after side by side, and the after next to the direction's hero; run the eye test, then grade the after.
3. Click through every route, link, form and menu on the must survive list. Submit each form once with valid data and once with an error. Anything that worked before and fails now is fixed before reporting.
4. Run the project's own type check, lint and tests.
5. In Claude Code, a fresh `gb-reviewer` grades the after screens with the before screenshots in its packet (render loop, step 5).

## Report

The reply of playbook `gobanana-draft/reply`, plus one Where line: the scope, restyle or redesign per screen, the shared files changed and the screens they reach; before and after numbers (contrast fails, sizes, margins, access findings); the must survive list, each checked; what to look at first, and how to undo it.
