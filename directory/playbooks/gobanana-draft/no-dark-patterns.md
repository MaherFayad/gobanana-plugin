Reference, load on demand: checkout, booking, sign up, consent, subscription or settings.

# No dark patterns

Read for checkout, booking, sign up, consent, subscription and settings screens, where drafts drift into deceptive patterns. This is a hard rule: every ban below is a review failure: the reviewer marks it `fix`, and a page with one is never `ship`. Evidence: the screenshot plus the element or string. No script catches most of these: the critic checks them on the Job and must-keeps axis from the screenshot; gb-measure's `vague-action` and `contrast` FAILs catch a vague main action and a decline link under 4.5:1.

## Bans

| Ban | Instead |
| --- | --- |
| Confirmshaming ("No thanks, I don't like saving money") | A neutral decline: "No thanks", "Not now" ("لا، شكرا"، "ليس الآن") |
| Asymmetric choice: a big Accept, a small grey Reject link | Accept and Reject as buttons of equal size, weight and contrast, side by side |
| Pre-checked optional boxes: marketing, insurance, seat, donation, faster delivery | Unchecked, priced, opt in |
| Drip pricing: fees or VAT appear at the last step | The total with VAT and every mandatory fee from the first price shown (VAT 15 percent in KSA, 10 percent in Bahrain, 5 percent in the UAE and Oman; none in force in Kuwait or Qatar as of October 2026), itemised in the summary |
| Hard cancel: by phone, or 6 screens of offers | Cancel in the same place and in no more steps than sign up, with what happens (end date, data) |
| Silent trial to paid | The trial end date at sign up; reminders 7 days and 1 day before the charge |
| Trick wording, double negatives, swapped Yes and No | One plain positive statement per box; buttons in their usual places |
| Invented urgency or proof: fake timers, "12 people viewing", made-up stock or reviews | Only real numbers with a source (content rule: never invent proof) |
| Disguised ads | A "Sponsored" ("إعلان") label and a visibly different style |
| Nagging after "Not now" (push, permissions, upsells) | Wait 30 days or until the user starts the related task; when denied, show how to turn it on and offer email or SMS |
| Inviting every contact by default | The user picks contacts and sees the message first |
| Strikethrough prices with no real earlier price | Only genuine earlier prices |
| Privacy defaults at maximum sharing | The most protective default |

## Consent in the GCC

Saudi PDPL (in force 14 September 2023, enforced from 14 September 2024) and the UAE PDPL (Federal Decree-Law 45 of 2021, in force 2 January 2022; its executive regulations are still pending, and DIFC and ADGM have their own data laws) both expect consent that is specific, clear and can be withdrawn. Never challenge these (finish stage 0). This is the UI side, not legal advice.

- At the point of collection, one line on why ("We use your number to send booking updates") and a link to the privacy notice.
- One unchecked box per optional purpose: offers by SMS or WhatsApp, offers by email, personalised offers, sharing with partners. Never one box for all, never bundled into the terms.
- Messages the service needs (booking confirmations, receipts) are not marketing: never put them behind the marketing box.
- Withdrawing is as easy as giving: the same switches in settings, two taps away; every marketing message carries an opt out.
- Tracking banner: "Accept all", "Reject all" and "Manage" with equal weight (قبول الكل، رفض الكل، إدارة التفضيلات); necessary always on, the rest off by default; reachable again from the footer; nothing optional runs before the choice.
- Spec note: consent is stored with time and notice version (an acceptance criterion, not UI).

## Checkout and booking

- The price seen is the price paid: the same total on the card, in the summary and on the pay button.
- Add-ons are offered unselected, each with its price. Ones the user picked earlier in the flow show as picked, with a one tap remove.
- Cancellation and refund terms are one tap away before payment.
- Trust: the payment methods actually accepted and one plain security line, not a wall of badges. Payment logos only from project assets (with none, the method's name as text; never a drawn logo); certifications only when CONTEXT.md names them.
