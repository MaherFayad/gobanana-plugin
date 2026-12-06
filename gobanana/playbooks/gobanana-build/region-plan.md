# From a Frankenstein page to a region plan

## Look first

1. **The hero:** `get_snapshot({ canvasId, itemIds: [tokens.heroRef.itemId], detail: true })`: the side by side target for the look.
2. **The page:** in Claude Code with a browser the user is signed in to (Claude in Chrome, Playwright MCP), open the board link and screenshot the Frankenstein page: that is the true composite. Keep the screenshot inline, or in the system temp folder deleted right after; never in the project.
3. **Otherwise:** `get_snapshot({ canvasId, stitchId })` gives each part's source thumbnail and its crop numbers. A crop marked guessed may not show the part at all.
4. Say plainly what you could not see. Never describe a part from its title as if you saw it.

## Write the plan

One line per region, top to bottom:

> 2. Fare summary: shows the price breakdown before paying. Steal: the total that never scrolls away. [Receipt style order summary](sourceUrl) (dribbble.com)

- Drop a row that adds nothing to this product's screen; merge rows that do the same job; keep every must-keep.
- What the region does on THIS product's page, not on the source site.
- Each region takes its part's structure (position, proportion, order). One part's `steal:` move for the whole screen at most, on the dominant region, never its look: a look per region is a collage.
- No colours, fonts, sizes or densities in the plan: the hero's look sets them, for the whole screen.
- The plan: one row per region with its part's item id and structural move. The hero and the 2 to 3 rows that shape the most go to `add_to_canvas` as `refsUsed`.
- The mechanic's region goes in the first viewport.
- Mixed light and dark parts become one theme.

## Why

Each part comes from a different product with its own density and design system. Copying rows gives one foreign look per band. The plan keeps the ideas and lets the hero set one look for the whole screen.
