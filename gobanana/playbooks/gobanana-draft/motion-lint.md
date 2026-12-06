Reference, load on demand: checking after the build: the motion lint.

# Motion and phone lint

A quick check of the draft's CSS for the motion and phone rules (the ones in the motion and mobile-web playbooks). It needs only Node. It reads a single file draft (`<style>` blocks and the viewport line) or a `.css` file. It never replaces looking: it finds the cheap mistakes so the look gets your attention.

## Run

`gb-lint` runs inside gb-measure `--lint` (playbook `gobanana-draft/render-loop`), safe fixes first.

- **FAIL** lines are fixes: batch them with the other fixes of the round.
- **CHECK** lines need a look: fix it, or write one line on why it is right ("tab mark is placed from offsetLeft, so physical is correct"). The FAIL and CHECK counts and each kept CHECK with its reason go in the Scripts slot of the report.
- It exits 1 on any FAIL, so a builder can run it in a loop.
- `:hover` inside `@media (hover: hover)` is gated, written with or without spaces; the `.gb-switch` dev chrome is skipped.

## App route

Run it on the route's CSS files, then search the route's TSX for the Tailwind forms of the same mistakes:

```bash
grep -rnE "transition-all|h-screen|scale-0([\"' ]|$)|ease-in([\"' ]|$)|maximum-scale|userScalable|\b(ml|mr|pl|pr|left|right)-[0-9\[]" app/drafts/<slug>/
```

Every hit is a FAIL unless it is a CHECK case above; the `ml`, `mr`, `pl`, `pr`, `left` and `right` hits count only on an Arabic or right to left page. Then confirm in the page (dev tools or the Playwright MCP) that `prefers-reduced-motion: reduce` still shows every end state.
