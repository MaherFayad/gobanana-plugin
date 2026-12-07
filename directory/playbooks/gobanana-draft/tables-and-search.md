Reference, load on demand: a table, a list with filters, or search.

# Tables and search lists

Read when the screen has a table, a queue, a list with filters or search: the structure comes from here, the look from the hero's tokens, the look rules (row rules, header, figures, status pills) from playbook `gobanana-draft/work-screens`. gb-measure FAILs `overflow` when the page scrolls sideways (only the table's own box may pan) and `colour-only-status` for a status told by colour alone.

## Table

- **Toolbar:** title with the total ("الحجوزات (156)"), search, 1 to 3 filters inline (4 to 8 go in a collapsible panel), the primary action at the end.
- **Count line:** "1 to 25 of 156" / "1 إلى 25 من 156". Never pages without a total.
- **Sticky:** header `position: sticky; top: 0` on a solid background; the identifier column sticky with `inset-inline-start: 0` (never `left: 0`); the corner cell on top.
- **Size:** row heights as in work-screens (tokens.density decides; dense only when the user's taste words say dense); 7 to 10 visible columns, the rest behind a "Columns" menu.
- **Numbers:** `tabular-nums` and `text-align: right` in both directions, header aligned the same. Western digits run left to right, so right alignment lines up the decimals of `SAR 1,250.00` and `SAR 95.00`; in RTL that is the start side, and the column itself still sits in mirrored order (owner decision, 2026-10-20); unit in the header ("Amount (SAR)"), not in each cell. Text aligns start.
- **Status:** a chip with text and an icon or shape, never color alone (SC 1.4.1).
- **Sort:** the header is a `<button>`; an arrow only on the active column; ascending, descending, off; `aria-sort` on the active `<th>` only; announce in an `aria-live` region. Default sort fits the main task (newest first for bookings).
- **Pages:** only on a full list screen (an overview never paginates); 25 rows by default, 10, 25, 50 or 100 to choose. Infinite scroll only for feeds, with "Load more" and a reachable footer.
- **Selection:** a checkbox column; the header box selects the page, then offers "Select all 156"; Shift click selects a range. A sticky bulk bar appears only with a selection: the count ("المحدد: 3"), actions, clear. Destructive bulk actions confirm with the count in the button ("حذف 3 حجوزات").
- **Row actions:** a labelled menu or at most 2 icon buttons, each `aria-label` naming the row ("Edit booking RUH-2041"); 24px minimum (SC 2.5.8); 44 for the row's main action at 390.
- **Expand and edit:** a chevron with `aria-expanded` (it mirrors in RTL); inline edit saves on Enter or blur, cancels on Escape, shows saving and offers undo.
- **Markup:** `<table>`, `<th scope="col">`, a caption; `role="grid"` only with arrow-key cell navigation.
- **Below 640px:** rows become two line rows or cards: the identity and the key number on line 1, the other fields in smaller grey on line 2 (or 3 or 4 label and value pairs from `data-label`), the one action at the end. Fields move, they are never dropped. Never a 7 column table scrolling sideways on a phone.

## Search field

- Visible on desktop (300px or wider), in a `role="search"` wrapper with a real label; a placeholder naming what is searchable ("Search by name, booking ref or city" / "البحث بالاسم أو رقم الحجز أو المدينة"); a clear button.
- Debounce 150 to 300ms; suggestions after 1 or 2 characters, 7 to 10 at most; the matched part in bold; an indicator only after 300ms. Combobox ARIA (`aria-expanded`, `aria-controls`, `aria-activedescendant`); Escape closes and keeps the query.
- Arabic matching normalises first: أ إ آ to ا, ة to ه, ى to ي, strip diacritics and tatweel, Arabic-Indic digits to Western. "مكه" finds "مكة".
- A reinterpreted query says so: "Showing results for X. Search instead for Y".

## Filters

- Mobile: a bottom sheet with "Reset" and a live count in the main button ("عرض 23 نتيجة"). Each option shows its count; zero options stay visible and disabled.
- Active filters as removable chips above the results, plus "Clear all" ("مسح الكل"). The result count updates live. Changing sort never clears filters.
- Query, filters, sort and page live in the URL; back restores them.

## Results

- The match highlighted, the 2 or 3 deciding facts (price, date, rating); several content types get tabs with counts.
- **Zero results:** repeat the query, "Did you mean", one or two tips, popular searches or categories, and "Clear filters" when filters caused it. Never a blank area.
