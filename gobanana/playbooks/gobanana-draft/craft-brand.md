Reference, load on demand: read with `gobanana-draft/static` for a `brand_identity` draft: the system before the applications.

# Brand craft

A brand is a system, not a logo with a theme (Wheeler). The set follows `tokens.artboards`: the system sheet, then exactly the applications the brief names, never one added or dropped (a brief that says "bottle label" gets a label, not a bottle).

## 1. Strategy, in the build note before drawing

- **Only line:** "<name> is the only <category> that <difference>." Swap test: put a named competitor in; if it still holds, rewrite it (Neumeier, Zag).
- **Half step:** one sentence linking the line to the visual device: "Routes that never double back, so the device is one unbroken line" (Michael Johnson).
- **Distinctive assets:** 2 to 4 that are not the name (a shape or device, a colour, a type behaviour, a phrase), each checked against 3 to 5 competitors named in the brief or on the board: "teal is ours; both rivals are navy" (Romaniuk). Gold on a GCC brand needs a reason; most of the category uses it.
- **Must-keeps:** each one becomes a do or a don't on the system sheet (lowercase, no gold, emboss, no house icon) and holds on every application.

## 2. The system sheet, in this order

1. The idea: the only line and the half step, in 2 lines.
2. Mark family: primary lockup, symbol, wordmark, clear space. **Bilingual lockup:** pick one model and name it: a dual lockup, separate Arabic and English versions, a shared symbol with a wordmark per language, or a designed transliteration. Never mirrored; the Arabic set optically larger with more leading (GLDS).
3. Colour with proportions: 5 named colours at most (white and black count when used), each with its hex and its share in a bar (lead about 60, neutral about 30, accent about 10), the 4.5:1 text pairs and one banned pair. Name a colour by what it is (cobalt, not navy).
4. Type pair: two families at most, so the tokens' display, text and label faces come down to two (the label set in one of them), each with its job and one line on why it fits the idea; the scale in px.
5. The graphic device: drawn from the mark or the idea, with its construction rule ("arcs of the symbol's 24px radius, joined end to end"), its scale range and what it may hold (a photo, a number, nothing).
6. Constants and variables: "Constant: mark, teal, the arc. Variable: photo subject, accent per product line."
7. Do's and don'ts, 3 each, the must-keeps first.

## 3. Applications

Each application artboard gets a one-line job in its note ("the van: read at 30 m, from the side") and shows the constants plus at least one non-logo asset, varying one declared variable. Across the set every asset shows at least twice and the device three ways (holder, crop, pattern). Never every application the same layout, never each one a new style.

**Packaging:** the brand block (mark, colour, device) is the same on every pack; the variant changes a single accent colour and its plain name. Order on the front: brand block, variant, one benefit, the rest. Show 2 to 3 variants side by side, then the shelf thumbnail: the fronts at 120px wide in a row with 2 drawn competitor fronts in category colours (no real brands), and the brand still picked out first. Packs in 3D: playbook `gobanana-draft/packaging-3d`.

**Mockup realism:** one light source for the whole set (same side, same shadow angle), true proportions (a card 85.6x54, an A4 1:1.414), labels that wrap with the surface, seams and folds where the object has them. A flat rectangle called a bag is a fix.

## 4. Before placing

- **Set check:** `node "<T>/gb-measure.mjs" --set <O>/<slug>/<name> ... --tokens <K>` (always `--tokens`: without it nothing is compared). Each `WARN set-drift`: use the token, or add the colour or face to the sheet and the tokens.
- **Brand-off test:** cover the mark on each application; it should still read as the brand from colour, device and type. If not, add an asset, not a logo.
- **Pentawards score:** 1 to 5 each for design quality, brand expression, creativity, emotional connection; below 3 on any: fix that one first. Write the four numbers, eyeballed, in the system sheet's build note.
