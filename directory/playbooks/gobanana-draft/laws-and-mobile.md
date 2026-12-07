Reference, load on demand: a question about the phone layout, reach or the laws of UX.

# Laws as checks, and mobile fit

Read on every draft: laws of UX as checks you can see in a screenshot or measure, and the 390 fit. They are hygiene under the taste bar (playbook `gobanana-draft/taste`): they never excuse a page a top studio would not ship. gb-measure measures the ones it can: `target-size`, `primary-offscreen`, `hidden-first-screen` and `covered-content` at 390 and 1440.

## Laws as checks

| Law | Check | Fails when |
| --- | --- | --- |
| Fitts | The primary action is the biggest target in its region and nearest the hand: at 390 in the bottom third or a sticky bottom bar; at 1440 next to the content it acts on. | The main action sits in a top corner at 390; a 16px close X; a destructive button touching the primary one (8px at least, better its own row). |
| Hick | One primary action per view. 3 or 4 plans or options, one marked recommended, a safe default selected. Navigation 5 to 7 items in an app at 1440 (a page: up to five, as in copy), 3 to 5 in a bottom bar. | Two filled buttons compete; 12 equal options and no default. |
| Cowan, 4 plus or minus 1 chunks | Chunk what people hold in mind: 05X XXX XXXX, card numbers and IBAN in 4s, booking codes 3 and 3. A summary carries details to the next step. | A 10-digit number in one run; a price the user must remember from the last screen. |
| Jakob | The chrome stays conventional around the mechanic: logo at the top start goes home; account and cart at the top end; back at the top start; standard-looking inputs. The mechanic may change how its control looks and moves, never what it means or how it is operated: a visible label or value, its standard role and keys, and a visible label or hint on its control in the default state screenshot. | The mechanic hides what its control does (no label, no visible state, a gesture with no button). |
| Von Restorff | Only one thing shouts per view: the primary action or the signature element. | Both glow; the accent covers more than about 5% of the screen. |
| Peak-end, goal gradient | The end of the flow gets the hero's care: what happened, the reference, the next step. Multi-step flows show progress and get shorter near the end. | The flow ends on a bare "Success" toast; a surprise step after the "last" one. |
| Tesler and Postel | The system prefills what it knows, accepts many input formats and formats on blur. | The user must type one exact format. |

## Mobile fit (390)

The baseline code is playbook `gobanana-draft/mobile-web`. Side safe area insets are physical (the notch does not flip in Arabic): `padding-inline` stays `max(16px, env(safe-area-inset-left))`. The thumb zone follows the hand, not the language: never move a primary action to a corner because the page is RTL. Bottom nav: 3 to 5 items, icon plus label, 64px each, the active state more than colour; the page padded so the last item and anything focused clear it (SC 2.4.11). FAB: 56px, `inset-inline-end: 16px`, one per screen. A small icon's hit area grows with a `::before` at `inset: -10px`. Whatever hover shows, tap and focus show too; swipes have a visible button (SC 2.5.1, 2.5.7).

## Generated UI tells

Also failing on app screens unless `mechanic.md` lists them under Deliberate devices: cards inside cards, marketing filler (testimonials, a hero) inside app screens, hover-only actions. The full list is playbook `gobanana-draft/slop-tells`.
