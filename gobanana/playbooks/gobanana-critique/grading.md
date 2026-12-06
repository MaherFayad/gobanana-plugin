# Critique: grade, fix and apply

## Grade every item

After the eye test and the measure scripts, score the six axes of playbook `gobanana-draft/core` (section 6) first, each 1 to 5 with its evidence line; any axis under 3 is a fix. Never an overall "4/5". The hero reference is compared for its whole look (palette, type, imagery, texture, density, depth, rhythm) on every region; the other references for their structure moves, never pixels. Run the mechanic (scroll, tap or swipe it): a mechanic that does not change is a fail. Mechanic required on draft screens and Finished Bananas pages; Finished Stretch and Calm pages, and apply-in-place restyles of screens it does not reach, pass `--taste-allows mechanic-missing`; else only when the user said the page has no interaction. Then the checklist (evidence in playbook `gobanana-draft/craft-check`) and the spec, with the numbers as evidence. A page that passes every hygiene check but scores an axis under 3 is not done.

A table, one row per checklist item:

| Item | Grade | Evidence |
| --- | --- | --- |
| Skeleton: the balance leads, the actions sit in one rail below | pass | 390x844: balance block full width above the fold, action rail under it |
| Contrast: body text 4.5:1 | fail | 1440x900: grey #8A8F98 on #F4F1EA is 2.9:1 (`app/pricing/page.tsx` line 42) |
| Motion respects reduced motion | not checked | no browser tool; CSS has no `prefers-reduced-motion` block |

Grades: `pass`, `fail`, `not checked` or `not applicable`, each of the last two with a reason. Every number in the evidence is measured (a command printed it in this pass) or eyeballed (you judged it), and says which; a check that did not run says "not measured". Be strict on accessibility (WCAG 2.2 AA: SC 1.4.3 text 4.5:1, SC 1.4.11 UI parts 3:1, SC 2.5.8 target size, focus visible, reduced motion) and on the platform (no 12 column grid on a phone, 44px for the main action on a phone, 24px at least for every target (SC 2.5.8)).

## Top 3 fixes

Pick the 3 fixes that close the most distance to the direction or fix accessibility. One line each: what, where (file), why. Then say how close the page is in one line ("7 of 11 pass; the signature is there, the hero's condensed type is not").

## Offer to apply

Ask: "Apply these 3 fixes? I'll only touch files for /pricing." On yes, edit only files inside the page scope, then screenshot again at the same sizes and re-grade the items you touched. If a fix needs a shared file, list it and leave it for the user.

## When things go wrong

- **Page does not load:** say what you tried (URL, status) in one line and ask for a working URL or screenshots.
- **Plan or quota message:** show it as is, with its link, once. Do not retry or loop.
- **Tool error or timeout:** retry once at most, then tell the user in one line.
- **GoBanana tools missing:** you can still grade against a `DIRECTION.md` or `REVIEW.md` in the repo; ask the user to enable the GoBanana connector for the rest.
