Reference, load on demand: Finished stage 0, the problem and the challenges.

# GoBanana finish: Stage 0, problem and challenge

## Stage 0: understand and simplify

Right after the intake, start `gb-researcher` with its packet (the brief, the project root, CONTEXT.md, the platform if known, and what to return: a PROBLEM.md draft, the evidence it found with sources, and a SPACE.md draft for stage 1). While it reads, the main thread goes on: shape the brief, pin the platform and the languages, and create the canvas (as stage 3, Canvas, of playbook `gobanana-explore` says: a board the user named, else `new_canvas` with `context` and `taste`; do not open it yet).

**Platform.** Use the words in the ask (the platform list in playbook `gobanana-explore/sweep-and-rut-naming`, The brief). For "the whole app" in an empty repo with no platform named, assume a responsive web app and say so; confirm it at Gate 1.

**Language.** One language: the one the intake confirmed, English by default; the project's own i18n stays as it is. A second language only when the user asked for one.

#### PROBLEM.md

Write it yourself from CONTEXT.md (Who and when from Audience and Market, Goal and metric word for word), the repo, connected tools (analytics, tickets, research docs), the researcher's draft and the brief:

```md
# Problem
Job: the one thing the user of this page must get done
Who and when: the person, their situation, their device, their hurry
Goal and metric: what the business needs, the number that shows it
Today: how it works now, where people drop or call support (evidence, with source)
Constraints: legal (PDPL consent, ZATCA e-invoice), brand, tech, deadline
Edge cases: the 3 to 5 situations that break the happy path
Unknowns: what we are guessing, and how to check it
```

For a whole app, write one Job per main flow, then one line for the app's job.

**The evidence rule:**

- Every claim in "Today" names its source: an analytics chart, a ticket count, a quote, or "assumed".
- Never invent numbers, customers or benchmarks. An empty repo has no evidence: write "assumed" and put the check in Unknowns.

**Questions.** The intake already asked; ask nothing more in Stage 0. Every field marked Assumed in CONTEXT.md, and every gap the researcher returns, goes in Unknowns with how to check it, and Gate 1 confirms them. Ask again only when blocked (two readings that change the whole spec): one AskUserQuestion with the smallest choice.

#### CHALLENGE.md

You are the designer in the room who protects the user's attention. Before any reference or direction:

1. List every element the request or the current product puts on each page or flow: steps, fields, options, toggles, plans, banners, modals, notifications, settings.
2. For each, ask: which part of the Job does it serve, and what breaks if it goes? If the answer is "nothing breaks" or "a stakeholder wants it", it is a candidate to cut, merge, defer or default.
3. Look for complexity that comes from business decisions, not user needs:
   - three pricing tiers where two would do
   - a sign up before value
   - a required field nobody uses
   - a confirmation for a reversible action
   - a choice the product could make with a sensible default
   - a separate page for what fits in a sheet
4. Write CHALLENGE.md with up to 7 challenges, most impactful first. Each is one row: id (C1, C2), what to change (cut, merge, default, defer or reorder), why (the job and the evidence), what it saves (steps, fields, decisions or support load), the risk, who must agree.
5. **Never remove anything silently.** The spec applies each challenge as *proposed* and marks it, and the user accepts or rejects them at Gate 1. Accepted ones become constraints for every stage after. Rejected ones go back into the spec and are not raised again.
6. **Never challenge legal or regulatory requirements:** PDPL consent, ZATCA invoice fields, accessibility (WCAG 2.2 AA). Make them simpler to complete, never optional.
7. **Simpler is not emptier.** Removing a step must not hide what the user needs to decide, such as the total, fees or cancellation terms.

Tone: direct and short, one row per challenge, never moralizing. The user decides.
