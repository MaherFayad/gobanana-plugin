Reference, load on demand: an Arabic layout, bidi, plural, number or font question.

# Arabic and RTL details

Read on an Arabic page (only when the user asked for Arabic): the code that makes the Arabic rules hold (pinned Intl tags, digits, Hijri, plurals, bidi, icons, fonts, length). It is the one home for the plural forms and the digit converter.

## Numbers, money, dates: through Intl, always pinned

Defaults change by locale and engine. `new Intl.NumberFormat('ar-SA')` gives `١٬٢٥٠٬٠٠٠٫٥`, which breaks the Western digits rule; `ar-AE` gives `1,250,000.5`. Pin digits and calendar in the locale tag, every call.

```js
const L = { ar: 'ar-SA-u-nu-latn-ca-gregory', en: 'en-SA-u-ca-gregory' }; // UAE: ar-AE / en-AE, currency AED, timeZone Asia/Dubai. en-SA falls back to en (October 20, 2026); en-AE gives 20 October 2026
const num   = (v, l) => new Intl.NumberFormat(L[l]).format(v);
const money = (v, l) => new Intl.NumberFormat(L[l], { style: 'currency', currency: 'SAR', currencyDisplay: 'code' }).format(v);
const day   = (d, l) => new Intl.DateTimeFormat(L[l], { dateStyle: 'long', timeZone: 'Asia/Riyadh' }).format(d);
const ago   = (n, unit, l) => new Intl.RelativeTimeFormat(L[l], { numeric: 'auto' }).format(n, unit);
```

| Call | ar | en |
| --- | --- | --- |
| `money(1250000)` | `1,250,000.00 SAR` | `SAR 1,250,000.00` |
| `day` | `20 أكتوبر 2026` | `October 20, 2026` |
| time | `3:45 م` | `3:45 PM` |
| `ago(-1, 'day')` | `أمس` | `yesterday` |
| compact | `1.3 مليون` | `1.3M` |

- `currencyDisplay: 'code'` keeps SAR Latin. Never the `ر.س.` symbol. Use the new riyal sign (U+20C1) only if the project already does and its font has the glyph.
- Arabic Intl output carries invisible marks: RLM U+200F, LRM U+200E (negatives) and no-break spaces U+00A0 and U+202F. Never build prices by joining strings; in tests remove `\u200e`, `\u200f` and `\u061c` and turn `\u00a0` and `\u202f` into plain spaces before comparing.
- Gulf month names come from Intl (يناير to ديسمبر), never Levantine ones.
- Ranges read right to left in Arabic. Write them with words: "من 10:00 إلى 12:00", "1 إلى 25 من 156".
- Digits people type: accept Arabic-Indic and Persian digits and convert before validating; for amounts also turn `٫` into `.` and drop `٬`: `const western = s => s.replace(/[٠-٩۰-۹]/g, c => c.charCodeAt(0) & 15).replace(/٫/g, '.').replace(/٬/g, '');`

## Hijri and the week

- Show Hijri only where the domain uses it: government services, Umrah and Hajj, anything mirroring an official Saudi record. Gregorian first, Hijri second in muted text: `20 أكتوبر 2026 · 9 جمادى الأولى 1448 هـ`.
- Never by hand: `ar-SA-u-ca-islamic-umalqura-nu-latn` (Umm al-Qura, the Saudi calendar). English: `en-SA-u-ca-islamic-umalqura` gives `Jumada I 9, 1448 AH`. Hijri pickers: React Aria calendars.
- Week: Saudi Arabia starts Sunday, weekend Friday and Saturday; the UAE starts Monday, weekend Saturday and Sunday. Kuwait, Qatar, Bahrain and Oman: weekend Friday and Saturday, work week Sunday to Thursday (CLDR starts their calendar week on Saturday). Read `const l = new Intl.Locale(tag); const w = l.getWeekInfo?.() ?? l.weekInfo;` (Node 22 and older engines have only the `weekInfo` getter), else this list.

## Plurals: six Arabic forms

Never `count + ' حجوزات'`. One ICU message per counted string:

| Form | Counts | Booking |
| --- | --- | --- |
| zero | 0 | لا توجد حجوزات |
| one | 1 | حجز واحد |
| two | 2 | حجزان |
| few | 3 to 10, 103 to 110 | 3 حجوزات |
| many | 11 to 99, 111 to 199 | 11 حجزا |
| other | 100 to 102, 1000 | 100 حجز |

```
{count, plural, zero {لا توجد حجوزات} one {حجز واحد} two {حجزان} few {# حجوزات} many {# حجزا} other {# حجز}}
```

- In a single file draft: `new Intl.PluralRules('ar').select(n)` picks the key: `const ar = (n, f) => f[new Intl.PluralRules('ar').select(n)].replace('#', n);`.
- The many form (11 to 99) ends in a bare alif, no tanween mark: 12 حجزا, 12 بندا, never 12 بندًا (no diacritics anywhere; gb-measure FAILs them).
- ICU `#` uses the locale's default digits. If it renders ١٢, give the provider the `-u-nu-latn` locale or pass a formatted `{n}`.
- Gender: write copy that fits everyone (التغييرات محفوظة، يمكنك، لا توجد); ICU `select` only when the sentence truly needs it. Never تم plus a noun.
- Never glue fragments; one message with placeholders.
- Case changes the dual: حجزان as a subject, حجزين after a verbal noun or a preposition. Write each counted message whole, per position:
  `{count, plural, one {حذف حجز واحد} two {حذف حجزين} few {حذف # حجوزات} many {حذف # حجزا} other {حذف # حجز}}`
  `{count, plural, zero {لا توجد نتائج} one {عرض نتيجة واحدة} two {عرض نتيجتين} few {عرض # نتائج} many {عرض # نتيجة} other {عرض # نتيجة}}`

## Bidi isolation

- Latin or number runs inside Arabic text (refs, names, emails, flight numbers, amounts): `<bdi>` or `unicode-bidi: isolate`. Example: `رقم الحجز <bdi>RUH-2041</bdi>.` Without it, punctuation and neighbours jump sides.
- Always-Latin fields: `dir="ltr"` on email, URL, phone, card, IBAN, OTP and code inputs and their shown values (phone and IBAN grouped); in Arabic align them right, under the label: `[dir=rtl] input[dir=ltr] { text-align: right }`.
- Text from people or AI (messages, reviews, names, queries, answers): `dir="auto"` and `text-align: start`.
- An English fallback string inside an Arabic page gets `lang="en" dir="ltr"`. Never a raw key.
- Arabic punctuation in Arabic copy: ، ؟ ؛ and «».

## Icons

| Mirror | Keep |
| --- | --- |
| back and next arrows, chevrons, breadcrumb separators, send, reply, undo and redo, text align and indent, bulleted list, progress, steppers, sliders, carousels | logos, play and seek, clocks, circular refresh, checkmarks, time axis charts, real objects, digits and codes |

Mirror with `rtl:-scale-x-100`; `rtl:rotate-180` turns send, reply and undo upside down. A `hover:scale-*` on a mirrored icon resets the mirror: scale a wrapper. Inside a `dir="ltr"` island Tailwind's `rtl:` still matches: keep mirrored icons outside it.

## Fonts

```css
body      { font-family: var(--font-text), var(--font-arabic), system-ui, sans-serif; }
:lang(ar) { font-family: var(--font-arabic), var(--font-text), "Geeza Pro", "Segoe UI", Tahoma, sans-serif; letter-spacing: 0; }
:lang(ar) :is(h1, h2, h3, .display) { font-family: var(--font-arabic-display), var(--font-arabic), sans-serif; }
```

- `--font-arabic-display` is `tokens.fonts.arabicDisplay` (the lens font when a lens is set), `--font-arabic` is `tokens.fonts.arabic`. Arabic face first in Arabic, so digits and codes match it; Latin first in English, with per-glyph fallback.
- No letter-spacing, uppercase transforms, italics, `text-align: justify` or tatweel (ـ) to stretch Arabic (the Hijri هـ from Intl is fine). Emphasis by weight or color.
- Line heights and the one-step-larger Arabic size: type-color-layout.

## Length, forms, switch

- No fixed widths on buttons, tabs, chips, badges or headers: short labels grow most in translation (up to 10 characters, 100 to 200 percent).
- Names: one full name field (الاسم الكامل) unless a government form needs the four Saudi parts. Store as typed.
- Addresses by country: the UAE has no postal codes, so never require one; Saudi National Address offers a short code (4 letters, 4 digits).
- Language switch in the header with endonyms, `العربية` and `English`, never flags. It keeps the page and state, persists the choice, and flips `lang` and `dir` together.
