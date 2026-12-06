Reference, load on demand: a form on the screen (checkout, sign up, booking, profile).

# Forms

Read when the screen has a form (checkout, sign up, booking, profile, settings): layout, validation, errors and the GCC field types. gb-measure checks the render: `target-size`, `focus-visible`, `small-text`, `vague-action` (a "Submit" main action) and `covered-content` (a field under a sticky bar) are FAILs; the critic grades the rest on Job and must-keeps.

## Layout

- One column. Put short related fields side by side only (city and postal code), never two topics.
- Label above the field, no colon. Never a placeholder as the label: it disappears on focus. A placeholder shows a format only ("05X XXX XXXX").
- Hint between label and field (`aria-describedby`); `<fieldset>` and `<legend>` for groups, radios and checkboxes.
- Ask only what the task needs. Prefill what the product knows. Never ask twice in one flow (SC 3.3.7).
- Mark the minority. Mostly required: mark the optional ones "(optional)" / "(اختياري)". Mostly optional: mark required with `*` and explain it once at the top.

## Validation timing

1. Check a field on blur, once the user has typed in it. Flag an untouched empty field only at submit.
2. Once a field shows an error, check it again on every input, so the error clears the moment it is fixed.
3. Style with `:user-invalid`, never `:invalid` (it turns fields red on page load). No green border on every valid field; a check mark only where the server confirmed something (a username is free).

## Errors

- Each field: the message right under it, with an icon (inline SVG, never emoji) and the error color. Set `aria-invalid="true"` and add the message id to `aria-describedby`. No `role="alert"` on each field message.
- On submit with errors: an error summary at the top of the form with a heading ("There is a problem" / "بعض البيانات تحتاج إلى تصحيح") and one link per error to its field. Move focus to the summary (`tabindex="-1"`). Keep every value the user typed.
- The message says what is wrong and how to fix it, for this field: "Enter a mobile number with 10 digits, like 05X XXX XXXX". Never "Invalid input" or "Error".
- Money, bookings, legal steps and deleting data get a review step, an undo or a confirm (SC 3.3.4).

## Submit

- The label names the action ("Book flight" / "حجز الرحلة"), never "Submit" or إرسال. Never disabled to signal errors; loading on press, a second press does nothing.
- At the end of the form. Full width at 390. When the form is longer than one screen, use a sticky bottom bar with safe-area padding (as in mobile-web).
- Cancel or back is a lower-weight button before it in reading order.

## Multi-step

Steps for more than about 7 fields or distinct topics (passenger, seat, payment): "Step 2 of 4" / "الخطوة 2 من 4", back keeps the data, each step checked before moving on, the last step a summary with edit links.

## Field types (GCC)

| Field | type | inputmode | autocomplete | Notes |
| --- | --- | --- | --- | --- |
| Email | email | email | email | `dir="ltr"` |
| Mobile, KSA or UAE | tel | tel | tel-national | A country code picker (`autocomplete="tel-country-code"`, default from the market: +966 or +971), then 10 digits starting 05 (or 9 starting 5); accept +966, 00966, +971, 00971 and spaces; store E.164; show 05X XXX XXXX |
| Mobile, other GCC | tel | tel | tel | KW, QA, BH and OM numbers are 8 digits: check per country code, never hard-code 10 |
| One-time code | text | numeric | one-time-code | One field; paste allowed (SC 3.3.8) |
| Password | password | | new-password or current-password | Show toggle; paste allowed |
| Full name | text | | name | Arabic and Latin letters both valid |
| National ID or Iqama | text | numeric | off | 10 digits, starting 1 (citizen) or 2 (resident), `dir="ltr"` |
| Emirates ID | text | numeric | off | 15 digits starting 784, shown 784-YYYY-NNNNNNN-N, `dir="ltr"` |
| Card number | text | numeric | cc-number | Groups of 4, at most 19 digits |
| Card expiry | text | numeric | cc-exp | MM/YY |
| IBAN (KSA) | text | text | off | SA plus 22 characters, groups of 4 |
| IBAN (UAE) | text | text | off | AE plus 21 characters (23 in all), groups of 4 |
| Amount | text | decimal | transaction-amount | Currency code beside it (SAR) |
| Postal code (KSA) | text | numeric | postal-code | 5 digits |
| Search | search | search | off | `enterkeyhint="search"` |

- Never `type="number"` for IDs, phones, cards or money: it drops leading zeros, and the scroll wheel changes the value.
- The autocomplete tokens also meet SC 1.3.5 (identify input purpose).
- `enterkeyhint`: `next` inside a form, `done` or `send` on the last field.

## Arabic and mixed direction

- Email, phone, card, IBAN, codes and URLs: `dir="ltr"` on the input. In Arabic, keep the field box aligned with the others.
- Accept Arabic-Indic digits (and `٫`, `٬` in amounts) and convert them before checking with the `western` converter in arabic-rtl-details.
- Format on blur, never block typing. Accept many formats (Postel's law), then show the value back in chunks (05X XXX XXXX).
- Format numbers and dates with the pinned tags in playbook `gobanana-draft/arabic-rtl-details` (`L.ar`, `L.en`). Plain `ar-SA` gives Arabic-Indic digits, and some engines switch it to the Hijri calendar.
