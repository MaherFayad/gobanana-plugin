# GoBanana critique

Use it when the user asks to review, grade or critique a built page ("GoBanana, check my page" too): grade it against the direction it came from, honestly and with evidence, then fix what matters most inside the page only.

## Rules that never bend

- **The hero first.** Grade side by side against the direction's hero reference at the same size before anything else: does it carry the hero's base, and each keep's part, recognisable, in its own region? A page that passes every check but would not sit next to its references, the hero first, is not done. The floor is accessibility and honest content only; never grade against a house rule.
- **Then the kept draft:** a page built from a kept draft is also graded side by side with it (its build tile on the board: `get_snapshot` with its item id, or its local file). It is a direction, not a spec: the page keeps its look and idea, not its pixels.
- **See the reference yourself:** `get_snapshot` with the hero (`tokens.heroRef.itemId`, `detail: true`). If you cannot see it, grade against its craft spec only and say so.
- **Evidence or it did not happen.** Every grade cites a screenshot at a named size, a file and line, or a number. Each item is pass, fail, not checked (with the reason) or not applicable (with the reason).
- **Page scope only.** Fixes stay in the page's own files. Never edit shared components, global CSS, tokens, theme or other routes; ask first if a fix needs one.
- Screenshots are of the user's own page, in a temp folder. Never download reference images. Plain words, no em dashes.

## Steps

1. **Find the page and the direction:** a URL, a local dev server or a screenshot; the direction from this conversation, `design/explorations/<slug>/`, `design/gobanana/<slug>/tokens.json` or `get_canvas`.
2. **Get the checklist:** REVIEW.md, else your own from DIRECTION.md, with the GoBanana critique pass on top. Read playbook `gobanana-critique/checklist` and playbook `gobanana-critique/craft-check`.
3. **Look at the hero and the other craft references** with `get_snapshot` (`canvasId`, `itemIds`; the hero, `tokens.heroRef.itemId`, with `detail: true`), and run gb-fidelity against the hero (playbook `gobanana-draft/core`, section 5); grade on its `fidelity.jpg`.
4. **Screenshot** at the platform's sizes, in the page's language (each language only when the page has two), full page too, and look at each one. Read playbook `gobanana-critique/screenshots`.
5. **Grade** in this order: side by side with the hero (playbook `gobanana-draft/crit`), the eye test (playbook `gobanana-draft/eye-test`), the measure scripts (playbook `gobanana-draft/measure-script`, playbook `gobanana-draft/access-probe`, playbook `gobanana-draft/motion-lint`), then the checklist. Read playbook `gobanana-critique/grading`.
6. **Top 3 fixes,** then offer to apply them inside the page scope and re-grade what you touched (grading, Top 3 fixes).
7. **Post the pair** when there is a board: the page's own screenshot (demo or seed data only) through `get_upload_link` and the upload command of playbook `gobanana-draft/core` section 7, then one `add_to_canvas` `{ "type": "build", "imageUrl", "directionId", "title": "Built: <page>", "url", "measure" }` (open FAILs in `measure.openFails`), so it sits beside the kept draft in its direction's section. Say "before: the draft, after: your page" with the board link.

## When things go wrong

Page does not load: say what you tried and ask for a URL or screenshots. Plan or quota message: show it once, as is. Tool error: retry once. GoBanana tools missing: grade against DIRECTION.md or REVIEW.md in the repo.
