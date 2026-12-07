Reference, load on demand: Finished stages 2 and 3 and Gate 1.

# GoBanana finish: spec, wireframes and Gate 1

## Stages 2 and 3: spec and wireframes

Spawn `gb-spec-writer` with its packet (PROBLEM.md, CHALLENGE.md, SPACE.md, the platform, the one language, the must-keeps, the page map). It writes `design/gobanana/SPEC.md`, `design/gobanana/WIREFRAMES.md` (its component names become the component list in stage 9) and the HTML wireframes, as playbook `agents/gb-spec-writer` (Output) says.

Read both files before Gate 1. Fix anything that breaks the evidence rule, the challenge rules or the Arabic copy rules (on an Arabic page).

## Gate 1: approve the spec and the wireframes

1. **Show the wireframes.** When the session has the Artifact tool, publish `design/gobanana/wireframes/index.html` (with the page files as supporting files) as a private Artifact, following the tool's own rules, and give its link. Without it, give the local path to open in a browser: `design/gobanana/wireframes/index.html`.
2. **Write a short summary:** the pages with their Bananas, Stretch or Calm mark, the platform and the language you assumed, the open Unknowns, and the challenges as one short list (id, change, what it saves).
3. **Ask, last in the turn,** with one AskUserQuestion call:
   - "Spec and wireframes": Approve as they are (Recommended) / Change something (say what).
   - "Which challenges do you accept?": All of them / None / Some (type the ids).
   - Add a third question only for an assumption that changes the build (the platform, the default language).

Stop and wait. On "change", have `gb-spec-writer` revise the named parts, show what changed in a few lines, and go on without asking again unless the change is large. Restore every rejected challenge in SPEC.md and WIREFRAMES.md, and mark accepted ones as accepted.
