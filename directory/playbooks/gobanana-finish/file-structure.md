Reference, load on demand: Finished mode: where the files of a new project go.

# GoBanana finish: where the files go

## Where the files go

All design files go in `design/gobanana/` at the project root: PROBLEM.md, CHALLENGE.md, SPACE.md, SPEC.md, WIREFRAMES.md, `wireframes/` (HTML), DIRECTION.md, `mechanic.md`, DESIGN.md, `tokens.json` and `kept.md` (from `reconcile_direction`), `studio/` (the first screen's job.md, crits and grade), `kit/tokens.json` (the DTCG export, never merged into it), `screens/` (screenshots of the user's own build).

**Code follows the repo's own conventions first.** Read the repo (framework, router, `components.json` aliases, `src/` or not, i18n setup) and match it. Use this default only when the folder is empty or has no convention (Next.js App Router shown):

```
app/                       routes, one folder per page in SPEC.md
components/
  ui/                      primitives: button, input, sheet, tabs (standard controls)
  patterns/                composed parts named in WIREFRAMES.md
  signature/               the picked direction's signature move, isolated so it can be removed
styles/
  tokens.css               generated from design/gobanana/tokens.json
lib/                       data and state, no UI
design/gobanana/           PROBLEM, CHALLENGE, SPACE, SPEC, WIREFRAMES, DIRECTION, mechanic.md, DESIGN.md, tokens.json, kept.md, studio/, kit/
```

**The signature move lives only in `components/signature/`** (or the repo's equivalent folder), so the team can keep it, tune it or delete it in one place. Never spread a wild idea across the codebase.
