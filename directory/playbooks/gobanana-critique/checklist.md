# Critique: get the checklist

## Get the checklist

- **`design/explorations/<slug>/REVIEW.md` exists:** use it.
- **Otherwise** (no `export_kit` call: `review` is Pro, and a check must never stop on a plan message): build the checklist yourself from `DIRECTION.md` (free, or the direction's `spec` from `get_canvas`): one item each for the hero's palette, type, imagery, density, depth and layout rhythm, the signature, the mechanic, every must-keep and every `avoid` line, plus WCAG 2.2 AA contrast and target size.
- **Always add the GoBanana critique pass** on top (playbook `gobanana-draft/crit`, then the evidence in playbook `gobanana-draft/craft-check`), so a page is graded the same way everywhere. Items that do not fit the page are "not applicable" with a reason.
- **The bar:** the hero (`heroRef` in tokens.json): the look the page must carry. The other craft refs (`craft.refs`) lend structure moves. Call `get_snapshot` with `canvasId` and `itemIds` and look at them yourself. If you cannot see the hero, grade against its craft spec only and say so.
