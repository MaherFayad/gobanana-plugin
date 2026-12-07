Reference, load on demand: a review the user asked for: the evidence behind the six axes.

# Craft check: the evidence behind the grade

There is one rubric: the six axes of playbook `gobanana-draft/core` (section 6), scored after the critique of playbook `gobanana-draft/crit`. This playbook is not a second rubric. It lists where to look for evidence, so each axis score points at a screenshot, a file and line, or a number. The floor lives only in core; here it is read off measure.json.

Order: render, look by playbook `gobanana-draft/taste`, eye test (playbook `gobanana-draft/eye-test`), measure scripts, grade. Each line below is pass, fail, not checked (with why; phone-only behaviour is "not checked: needs a phone") or not applicable (with why, in five words). Never pass a line without having looked or measured.

## Evidence for the six axes

- **Taste:** the score out of 10 and each part of playbook `gobanana-draft/taste`, with every AI look item and where; never likeness to the hero (gb-fidelity's look scores are information). A wordmark, logo, copy, illustration, photo or brand mark taken from a reference is a fail (gb-fidelity `near-copy`, `copied-art`).
- **Whole page crafted:** the full page shots: every region (nav, each section, footer, states) at the same level of craft; a region in a generic default is a fail.
- **Job and must-keeps:** each must-keep visible and working; the one action on the first screen at 390 and 1440.
- **Mechanic:** visible in its default view at 390 and 1440 and working (gb-measure's `mechanic-*` checks pass; each Acceptance line of mechanic.md on a named shot).
- **Type and spacing finish:** each type level at least 1.25x the next, one spacing scale; gb-measure's type and contrast floors pass (`bodyPx` in measure.json).
- **Copy and honesty:** the one language; headlines two lines or fewer; buttons name the exact action; errors say what happened and the way out; nothing invented (no licence, award, review or customer not in the brief; "to confirm" otherwise); Arabic, when asked, counts right at 0, 1, 2, 3, 11 and 100 (playbooks `gobanana-draft/copy`, `gobanana-draft/content-and-arabic`).

## Evidence for the floor and the rest

- **Real content and the floor:** the floor FAILs in measure.json and each line of core section 5's look and fix pass, at 390 and 1440, default and `?data=worst`; totals add up from the rows as displayed; a fixed bar never covers the focused element (SC 2.4.11); every focusable card or row has an accessible name; state never colour alone (SC 1.4.1); contrast measured on the surface the text sits on (glass over its darkest point), no `opacity` below 1 on text.
- **RTL** (an Arabic page only): Arabic mirrors nav order, chevrons, progress and sliders, keeps media controls, time charts, logos, numbers and codes; Latin runs isolated with `<bdi>` (playbook `gobanana-draft/arabic-rtl-details`).
- **States:** each region's empty, loading and error state, and success at the end of a flow, behind `?state=` and shot (playbook `gobanana-draft/states`). No answer figure during loading or error. Controls have hover, focus-visible, active and disabled or loading.
- **Motion:** values from playbook `gobanana-draft/motion`; motion in the mechanic and feedback only; reduced motion turns off transforms too. Evidence: the motion lint, 0 FAIL, each CHECK with a reason.
- **Access probe:** playbook `gobanana-draft/access-probe` in the page's language: reflow at 320, text spacing, one main and one h1, tab order, status messages, drag alternatives.
- **Forms, honesty, work screens** when they apply: playbooks `gobanana-draft/forms`, `gobanana-draft/no-dark-patterns` (VAT wording from CONTEXT.md, never a guessed VAT line), `gobanana-draft/work-screens`.
- **No AI look:** nothing from the list in playbook `gobanana-draft/taste` that the brief or the user's chosen style does not call for.
- **The studio test:** a top studio would ship it for this product. The last line, graded on the shots alone.

## Reporting

In the reply (playbook `gobanana-draft/reply`), since the user asked: the six axis scores with their evidence lines, then line, status, evidence, failing and not checked first, in plain words: "2 lines fail: the Arabic price wraps at 390 (`.fare`), the toggle is 20px tall."
