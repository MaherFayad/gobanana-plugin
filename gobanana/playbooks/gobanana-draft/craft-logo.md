Reference, load on demand: read with `gobanana-draft/static` for a `logo` draft.

# Logo craft

A mark starts from the name, not from the hero. The hero sets only the palette, the type class and the sheet layout; never a shape from it (Haviv, Airey). Artboards at 1920x1080: `1-ideas`, `2-finalists`, then `3-sheet`.

## 1. Brief and word map

First, 3 facts no rival shares (origin, process, people). None given: ask once (just go: assume 3). The build note: the name in each script the brief names (English only: no Arabic ideas or lockup), its meaning, 3 personality words, the must-keeps as bans ("no house icon" kills every roof idea), 8 to 10 competitor marks. Then a word map: the name, the offering, the 3 words and the promise, each to nouns, metaphors and opposites; ideas sit where two branches cross.

## 2. Ideas in words

20 to 30 ideas, one clause each, from 3+ sources: meaning, letters, material, process, place, a formal rule. Each names the fact it rests on. Strike:
- an idea with no fact;
- an idea that still works with a rival's name swapped in;
- the product drawn and category cliches (a cup for coffee, a letter in a circle, square or shield);
- trend items: four-point stars, pillow shapes, morphing letters, gradients;
- two ideas in one mark; a story nobody sees untold.
Default is a wordmark; a symbol needs a reason (Haviv).

## 3. Thumbnails: `1-ideas`

12 to 20 thumbnails, black SVG on white, 240px cells, the clause under each in 18px, a row per architecture:
1. **Wordmark with a drawn intervention:** one letter or join changed for a reason from the name.
2. **Monogram or letter symbol.**
3. **Symbol:** a shape from the idea, never a category picture.
Two scripts: a third lead with the Arabic name, from Arabic letterforms, never a Latinised Arabic.

**Cull:** a dropped one gets `data-cut`, its drawing at 30% opacity, its caption naming the test at full contrast:
- **12 words:** it needs more to describe.
- **Silhouette:** filled black it is lost.
- **Glyph at 32px:** it reads as another letter or sign (an Ш, the teeth of س).
- **Cliche or trend:** a strike above, or a competitor's look.
- **One idea:** it says two things.

## 4. Finalists: `2-finalists`

3 finalists, one per architecture, drawn, never typed. Write its construction first: primitives, radii, angles, grid unit. SVG: `viewBox="0 0 256 256"` (a lockup keeps height 256), sizes in steps of 8 or 16, angles of 0, 15, 30, 45, 60 or 90 only, arcs for round parts, few anchors, holes by `fill-rule="evenodd"`. No `<text>`, image, filter or gradient. A stock font outlined unchanged, letters typed in a square or a lone glyph in a box is a fix: draw the letters.
- **Optical correction:** round and pointed parts overshoot the baseline and cap line by 1 to 3%; the reversed version 2 to 5% thinner.
- **Stroke match:** stems within 10% of the symbol's stroke; kern by eye at 128px.
- **Arabic:** correct positional forms and joins, dots sized to the face, stems matched to the Latin; width by kashida, never stretching or a mirrored Latin.
- **Craft pass:** each changed letter still reads as itself (a K, never an h); clean junctions, no notch, sliver or lump; beside 3 or 4 of the board's logo references at the same size (seen, never put in a file) it looks as resolved; mirrored, turned 180 and blurred it shows no other shape or bad reading; a detail under 1/48 of the mark goes or thickens.

Under each, the **16px test**: the mark drawn into a 16x16 `<canvas>` shown at 128px with `image-rendering: pixelated`, on light and dark, beside 32 and 64px. A blur is a fail: the favicon becomes one letter or the symbol. No colour needed to read.

Score each in the note: idea, simplicity, distinction, memorability, tone, craft, versatility, longevity, colour, type, 1 to 5 each. One fatal flaw (a blur at 16px, a competitor's look, a bad reading) outweighs the total: the next survivor replaces it.

## 5. Stop

After `2-finalists`, stop: show the 3 in greyscale only, each on light and dark with its 16px test and one line, and ask which to finish. Just go or subagent: ask nothing; take the best score, say why in one line. Build one sheet, never 3.

## 6. The logo sheet: `3-sheet`

The pick, in the hero's sheet layout and palette. In reading order:
1. The primary lockup, large. Two scripts: an Arabic-first and an English-first lockup, never one mirrored.
2. Symbol alone; wordmark in each script.
3. One colour, and reversed.
4. Favicon set (`data-part="favicon"`): the 16px cut, 32, 64 and a 180px app icon, on light and on dark.
5. Clear space in units of a named part (the Arabic ن bowl, never "capital letters" on an Arabic mark); the minimum size in px.
6. The construction, as written in step 4.
7. 3 to 5 in-use mockups from the brief's touchpoints, one light source each.
8. A rationale in 3 lines of client copy: the idea, what it signals, the minimum size. Scores, self-scores and process notes stay on `2-finalists`, never on `3-sheet`.

**Emboss and foil:** such a row gets `data-emboss` or `data-foil` and `data-part="emboss"` (or `"foil"`); its label says the finish ("Blind emboss, no ink"); contrast is not judged.

## 7. Checks

`1-ideas` and `2-finalists`: gb-measure only, placed with `measure` and the note "process board, no fidelity". `3-sheet` takes every check of playbook `gobanana-draft/static`.
