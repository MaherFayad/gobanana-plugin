Reference, load on demand: a dashboard, admin, queue, inbox, table, settings or wallet screen.

# Work screens: dashboards, tables, queues, settings

A work screen is used, not read (also wallet, billing, checkout, a list with filters, a builder). The signature element and mechanic carry the weirdness; the rest stays quiet and true. Where the mechanic is a chart, a KPI, a status or a row, its look comes from the direction, bending the rules below only as its Deliberate devices say (playbook `gobanana-draft/mechanic-spec`); the truth rules (data that adds up, named baselines, zeros, good and bad colour) never bend.

## Before any markup

1. **Inventory the data, 8 to 12 lines:** the objects and their fields with units; realistic magnitudes (how many, a typical amount, how small a new account really is); who opens the screen, how often, on what device; the jobs they do next (approve, reply, pay, ship) and which one comes up most; the product's own things (name, mark, workspace, its people, objects people know by sight).
2. **Write the dataset first,** a small JSON or JS object the screen renders from. Totals are computed from the rows, never typed in. Write the sums that must agree as `console.assert` lines and read the console.
3. **Name the screen's one question** in one line ("Which deploy broke?", "Who is waiting for a reply?"). The biggest block answers it, it is read first, and anything that answers no question is cut.
4. **Name the one finding:** the fact in today's data that most needs attention ("the 23:28 deploy doubled the error rate"). It sits where the look puts it (inside the main block, as the subline of the lead figure, or under the title), next to the action it drives; a finding line under the title is optional.
5. **Name the most frequent job** and put its control where the answer shows: a primary button in the title row, an action on the row that needs it. A screen with no control for its main job is a report, not a tool.

## Data that tells the truth

- A fact shown twice is one variable; both copies are built from it.
- Totals and deltas come from the values as displayed: SAR 21.68 + SAR 8.34 - SAR 3.81 is SAR 26.21.
- Every relative figure names its baseline in the same phrase: "+5 on the usual Monday", "45 m earlier than last Friday".
- Colour on a change says good or bad, not up or down. Latency, errors, cost, churn and time to reply are better when they fall.
- A zero prints as a zero ("SAR 0.00", "0.0%"). Missing is "Not set" or a hyphen (-) in the muted ink at small size, never an em or en dash and never at value size. From zero: "+4 (new)", never "+100%".
- Small numbers stay small: no vanity totals, no "+12%" on a week old account.

## Layout

- **First screen at 1440x900:** the one question's block plus at most two supporting blocks on the first screen; everything else one click away or below. Lead block about 200 to 360px tall; a list capped at 6 rows with "View all" and the total; time sensitive blocks (bills due, a failed deploy, SLAs running out) before long tables.
- **The grid closes.** Write the arithmetic in a CSS comment (3 x 372 + 2 x 17 = 1152). Pick the column count from the item count: four KPIs get four columns; a lone card spans. One gutter value both ways.
- **Cards in a row share a bottom edge.** Balance by content first; only an action or a total pins to a stretched card's foot. A blank band over 40px inside a card is a hole.
- **Narrow blocks do not span the canvas:** a table of 5 columns or fewer runs to about 760px at 1440 and pairs with the next block. One start edge from title to last row.
- **Shell:** only when the screen needs navigation: the product's mark and name at the top, the scope (workspace, project) as a switcher. Sidebar 224 to 240px on the page ground, not dark or saturated on a light screen (a default); active item a neutral pill, not a coloured bar; nav rows 32px on a 34px pitch, 16px icons; a nav count only on a queue that needs action.
- **Title:** one h1, a noun ("Bookings", the object's name), not a greeting, at the hero's title size. An optional 14 to 16px line under it states the finding or the period. A header mechanic uses the same title size as its screen.

## KPIs

- Type, not tiles: one container split by 1px dividers, label over value, or each lead number inside the card that explains it.
- Values 24 to 30px at 400 to 600 in ink; labels 14px grey sentence case. The answer figure is the largest, at the hero's figure size when it has one, tabular figures, a quiet 14px label.
- No icon in a tinted circle, no sparkline, no brand coloured value. Units in a smaller muted suffix ("5 mins"); money as the pinned Intl output ("SAR 1,250.00").
- A delta is optional, 14px, with its window in words ("vs prior 30 days"). Colour only the number, by good or bad.

## Charts

- One question, one series; three at most; switch metrics with a control.
- Time: one 2px line, straight segments, no point markers, no fill or a flat tint of 15% or less. Per period: square columns or a 4px top radius. Share: a thin ring or a 100% bar, five parts at most, no labels on slices. Target: a progress bar at the true ratio with both ends labelled.
- 3 to 5 faint horizontal gridlines, no y axis line, round ticks with the top tick above the maximum, zero baseline for bars, 4 to 8 flat x labels never rotated.
- One hue per chart; the same subject keeps one hue across the screen; four hues at most per screen. A single series has no legend.
- Annotate the event that matters with a 1px marker and a 14px label naming its cause; a forecast is dashed.
- When a few numbers say it, draw no chart; a flat line with one spike gets about 140px of height.

## Tables and lists

- Rows 44 to 52px single line, 64 to 72px with media; a two line label needs at least a 40px pitch.
- Header 14px in a muted ink at 4.5:1, sentence case, no fill band, no uppercase tracking, no zebra rows. Row rules 1px and 3 to 7% darker than the surface, or space.
- Numbers right aligned in tabular figures (`font-variant-numeric: tabular-nums`; check the face really has them). Fixed decimals per metric: money 2, percent 1, counts none. Thousands separators, a sign on every change.
- The identity column gets a third to a half of the width and is never the one cut off. Truncate to one line with an ellipsis and a way to read the full value; never truncate numbers, amounts or dates.
- One status mark per row: a pale tint with dark text of the same hue, 20 to 24px tall, `white-space: nowrap; flex: none`.
- Row actions: none, one kebab, or a visible ghost button in one fixed trailing column when the row needs doing. Overviews never paginate: cap rows, "View all", the total. Full lists show "1 to 25 of 1,284" and keep the header in view.

## Forms and settings

Form structure is in forms. Here: label 14px at 500 with an 8px gap; inputs 40px (44 on mobile), one control height per row; one save model per view (autosave with "Saved", or one Save per panel, never both); destructive actions last with a confirm that names the object; show what a setting produces (a preview of the email, the next invoice).

## States, built and looked at

Every block gets empty, zero, loading, error and stale (playbook `gobanana-draft/states`), each behind `?state=`, never in the default view; every row and control gets hover, selected, focus and disabled. An empty block keeps its frame and header plus one sentence in the product's words ("No bookings waiting for approval."), with the first action where the data will appear. Stale shows "Last updated 09:14" with Refresh.

## The phone (390)

Navigation folds to a bottom bar of 3 to 5 destinations or a menu sheet, never `display: none` with nothing in its place. Tables become two line rows (identity and key number on line 1, other fields in 14px grey on line 2), never dropped fields. KPIs become a 2 column grid or a label and value list. One row of controls above a chart at most; the first list row starts in the top 60% of the screen. A block that carries an action moves up as a summary row ("5 items low, Review").

## Words of the trade

Labels use the product's own words ("Waiting on the customer", بانتظار العميل), never the template's ("Items", "Records", "Status").

## Glass and the signature on a work screen

Surfaces take the work screen column of `material.kind` in the Material table (playbook `gobanana-draft/tokens-and-craft`). Flat panels separate by a border or a tone step, never both; shadows only on what floats (menus, popovers, dialogs). The signature element is the one place with texture: build it from the product's own things (a deploy's commit as the hero, a fare strip, a cover matrix), not a decoration.
