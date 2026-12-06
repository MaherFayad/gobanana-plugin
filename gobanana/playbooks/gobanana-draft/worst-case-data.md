Reference, load on demand: writing the `?data=worst` dataset.

# Worst case data

Read on every draft, before the screen is shown: throw the realistic worst case at it through the same data the screen renders from, look, and fix what breaks. It is part of the check loop, not a separate job; a draft built only on kind sample data breaks on the first real account. gb-measure runs it on Finished app screens with `--data worst` into `measure-data-worst.json`; its `clipped-text`, `text-spill`, `truncated-label` and `overflow` FAILs are the breaks this file prevents.

## Rules

- **Plausible, never random.** Every value is something a real user could produce, or the real limit from a schema, a column or a `maxLength`. `aaaaaaaa` and 5,000 character names prove nothing.
- **Change the data, not the markup.** The worst case enters where the sample data does (the dataset object, the fixture, the props). Never hand edit HTML or CSS to cause a break.
- **Spread the failures across rows,** the way real data does: row 1 the long name, row 2 the long email, row 3 the one letter name. The first rows matter most because they are on screen.
- **Not only long text.** The breaks that ship are the count of exactly 1, the missing optional field, the empty list, the translated badge.
- Use `example.com` addresses and `05XXXXXXXX` style numbers. Never a real looking VAT number, IBAN or ZATCA QR code.

## The toggle

Put the datasets behind a small switch the user can flip while looking: **Sample / Worst case / Empty / One**. Read it from the URL (`?data=worst`) so a reload keeps it.
- Single file draft: both datasets inline, the switch (class `gb-switch`, which the scripts skip) fixed at the top center (the variant switcher stays at the bottom), hidden by `?shot=1`, in system colours (`Canvas`, `CanvasText`) in the system font, no animation on the content. It is not part of the design.
- App route: a dev only search param read where the data is chosen. It never ships.
- Say in one line where the switch is when you show the draft.

## What to throw at it

| Field | Worst case values |
| --- | --- |
| Arabic names | `عبد الرحمن بن عبد الله العتيبي`، `نور الهدى عبد الله الشمري`، `لمى` |
| Latin names | `Aleksandra Wiśniewska-Kowalczyk`, `Christopher Alexander Montgomery III`, `Jo` |
| Mixed direction | an Arabic name with a Latin email; `RUH to JED` inside Arabic text; `iPhone 17 Pro` in an Arabic sentence (needs `dir="auto"` or `<bdi>`) |
| Emails, URLs, IDs | `bartholomew.fitzgerald@northwind-industries-holdings.example.com`, a UUID, a 90 character URL |
| Labels and statuses | the longest status in the page's language, a 30 character German or 40 character Arabic label, twelve tags on one item |
| Money | `SAR 1,250,000.00`, `SAR 0.00`, a negative refund `-SAR 95.00`, a value with halalas |
| Counts | 0, 1, 2, 3, 11, 100, 1,284 |
| Time | now, yesterday, 12 days ago, a date 3 years old, a future date, 23:30 near midnight |
| Collections | empty, exactly one, page size plus one, 1,000 rows |
| Media | an avatar that 404s, no avatar, a 4000x200 panorama, a slow image |
| Partial data | some optional fields filled and others not in the same list (no leftover separator or empty line) |
| Escaping | `<b>`, `&amp;`, `**bold**` in a name |

**Arabic plurals** take six forms; the strings and the code are in playbook `gobanana-draft/arabic-rtl-details`. Check 0, 1, 2, 3, 11 and 100 in the page's language.

Format every number, date and currency through the pinned tags in playbook `gobanana-draft/arabic-rtl-details` (`ar-SA-u-nu-latn-ca-gregory`), so digits stay Western and the calendar Gregorian.

## Check it at

- the block's real width (a sidebar list is not a full page list), then 320px, then the widest layout;
- browser zoom 200% (text grows, boxes do not; WCAG 2.2 SC 1.4.4 and SC 1.4.10 reflow at 320 CSS px);
- The page's language, and dark mode when the product has it.

## Fixes that are easy to miss

- Wrong initials (`ال` taken as the initial, `name[0]`): no initials avatars (playbook `gobanana-draft/pictures`): the person's photo, or a neutral person icon.
- `1284`, `NaN`, `undefined` on screen: format through `Intl.NumberFormat`; guard null with "Not set" or a hyphen (-) in the muted ink, never an em or en dash.
- Arabic marks clipped: Arabic line height about 1.6, no `overflow: hidden` on text.
- Truncated text needs a way to read it: a `title` or tooltip, and the full value in the detail view.

**Truncate, wrap or clamp, per field:** wrap what identifies a thing (names, titles), two lines at most, with a way to read the full value (the detail view or a tooltip that keyboard focus opens too); truncate at the end for secondary metadata; truncate in the middle when items differ at the end (file names, emails with one domain); clamp card previews to 2 lines; never truncate numbers, amounts, dates or anything compared.

## Report

In the check table, one row: "Worst case: pass" or the breaks, worst first, each with severity (broken, ugly, fragile), the value that caused it and the fix with file and line. Fix broken and ugly ones inside your fix rounds; list fragile ones (no limit in the schema, no fallback) for the user. Keep the worst case dataset: it is the regression test for the next change.
