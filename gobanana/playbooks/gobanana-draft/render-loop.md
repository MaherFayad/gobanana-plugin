Reference, load on demand: the check command for apply in place, variants, concept sheets and Finished pages, a review the user asked for, and a check run refused or with no browser.

# Render loop

One run, one look, the numbers, no loop: core section 5's look and fix pass, then `measure.openFails`. Never show a draft you have not measured.

## 1. Render and measure

Three calls sent together, each ONE literal command as core section 5 writes them (`<F>`, `<K>`, `<V>`, `<T>`, `<O>`). The scripts are already in the plugin's tools folder: nothing is fetched. No Playwright: the setup line in playbook `gobanana-draft/measure-script`, once.

```bash
node "<T>/gb-shoot.mjs" <F> --out <O> --tokens <K> --states <S> <V>
node "<T>/gb-measure.mjs" <F> --lint --tokens <K> --languages <L> --states <S> <A> <V> --out <O>/<slug>
node "<T>/gb-fidelity.mjs" <F> --hero <hero> --color --refs "<part>=<imageUrl>,..." --tokens <K> <V> --out <O>/<slug>
```

- **`--out`:** gb-shoot writes each page into `<out>/<page name>/`; pass the folder above it (`--out <O>`), never `<O>/<slug>`, or the shots land in `<slug>/<slug>/`.
- **`L`:** the one language, `tokens.primaryLanguage` (English by default).
- **A landing page:** its Checks (playbook `gobanana-draft/landing`).
- **`--states`** (`<S>`): the region states that apply (`empty`, `loading`, `error`, `offline`, `success`) plus `tokens.mechanic.states`; a `?state=` shot identical to the default view prints FAIL. Finished app screens also run gb-measure with `--data worst`.
- **The mechanic (`<A>`: its flag, else nothing):** its box marked `data-mechanic="scroll"`, `"tap"` or `"swipe"` (the main action `data-primary`, a tap's control `data-mechanic-target`); gb-measure FAILs `mechanic-still` when nothing changed. Mechanic required on draft screens and Finished Bananas pages; Finished Stretch and Calm pages, and apply-in-place restyles of screens it does not reach, pass `--taste-allows mechanic-missing`; else only when the user said the page has no interaction.
- **A review the user asked for** adds two calls: `node "<T>/gb-probe.mjs" <F> <O>/<slug>` and `npx @axe-core/cli@4.14.1 "file://<F>?shot=1"` when the user agrees to run it (the host may check it).
- **An app route:** pass the URL in place of the file.

## 2. Look, then read the numbers

In one turn, open `fidelity.jpg` and the `view-*` and `full-*` shots (in `<O>/<slug>/`: the paths gb-shoot prints) beside the hero, then read the output. A `--color` verdict greyer or louder than the hero: fix its source first (palette token, overlay, opacity), then repaint. Contrast of a pair the script could not reach:

```bash
node -e 'const L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};const[a,b]=process.argv.slice(1).map(L).sort((m,n)=>n-m);console.log(((a+.05)/(b+.05)).toFixed(2))' '#1A1C2E' '#F4F1EA'
```

## The server check (`check_draft`)

The check route where gb-* cannot run: no shell (claude.ai, Cowork chat), no browser, or a gb run refused (the host still approves this call on its own; never send the page another way when it is refused). One call per draft: `canvasId`, `html` (the whole file, its pictures as `data:` URIs or links, since relative files do not load), `viewport` (`phone` for 390, `desktop` for 1440, `both` for a landing page), `subject`, `language`. Place with its `imageUrl` (and `phoneImageUrl`), its `measure` unchanged and `fidelity: { blocked: "host" }`. One fix pass, then one more call, placed with the first run's `measure.checks`. Each call counts against 60 a day per user (rough screens too); where gb-measure runs, it stays the fast path.

## Blocked or no browser

A check script may still be refused: never rerun, copy, rewrite or route around a refused run. A refusal stops only that command; the other runs go ahead. Then tell the user once, in the reply's To confirm line (now if you can ask). A permission denial: "Allow `Bash(node "<T>/gb-shoot.mjs" *)` and the same for gb-measure, gb-fidelity and gb-inventory in /permissions; the GoBanana skills pre-approve exactly these.", `<T>` resolved. A safety check refusal (it names a classifier): "The host's safety check refused the check scripts. Approve one run here in your own words." Rerun only after that approval, once, never when you cannot ask.

**gb-shoot refused, or no browser, and no `check_draft`:** the screenshot from the host's browser tool (Playwright MCP, Chrome tools), else the host's Playwright CLI in one literal command, `npx --no-install playwright screenshot --viewport-size=390,844 file:///abs/<slug>.html /abs/<slug>.jpg` (1440,900 on desktop): host tools, never a script you write. Place with `shot: "host-tool"`, and `measure: { blocked: "host" }` or `fidelity: { blocked: "host" }` for a refused gb-measure or gb-fidelity. Unmeasured, check what the code shows (content, contrast from the hex values, target sizes, focus), mark visual items "not measured". Neither: place nothing and give the Artifact link (else the HTML's path); never pass a hand-rolled score as gb-fidelity's.
