Reference, load on demand: read first, with core, for a draft or rough whose `context.pageType` is `slide`, `social_post`, `logo` or `brand_identity`.

# Static kinds: slides, social posts, logos, brand sheets

This playbook replaces core sections 2 and 3, and its lines win over core sections 4, 5 and 7. Its tokens.json has `staticKind`, the artboard as `viewports`, up to two `languages` and no `mechanic`: skip any line on `tokens.mechanic`.

## The deliverable

| Kind | Artboards, one file each | What they hold |
| --- | --- | --- |
| `slide` | 2 to 3 at 1920x1080 | title, content and close, as the brief asks; `craft-slides` |
| `social_post` | carousel frames at 1080x1350, 3 unless the brief names a count | cover, body, close; `craft-post` |
| `logo` | 3 at 1920x1080 | ideas, finalists, the logo sheet: `craft-logo` |
| `brand_identity` | a set at 1920x1080 (`tokens.artboards`) | a system sheet, then one artboard per application, never two on one: `craft-brand`; packages: `gobanana-draft/packaging-3d` |

Files: `drafts/<slug>/<n>-<name>.html`. A rough is the first artboard only. The root is exactly the artboard (a slide: `body { margin: 0; width: 1920px; height: 1080px }`) and everything fits inside it; never `overflow: hidden` to hide what does not fit.

## Step 1: take the hero's language, never its work

See the hero and the keeps (`get_snapshot`, `detail: true`). The hero sets its palette, type, scale, spacing, density, texture, crop and image treatment, matched from the image at full size, and the composition logic; the keeps lend one part each in the hero's treatment, the part its `steal:` note names (one keep region per post artboard at most); the brief's message places them. Never a near copy of any reference; never its letterforms, marks, copy or pictures; for a logo, never its mark. A hero sheet of several slides or a mockup: take one panel's logic, never the sheet's layout (a logo: its sheet layout too).

## Step 2: make the product's own

- Marks, symbols and icons: your own inline SVG with `role="img"` and an `aria-label`; the wordmark starts from a named open face (a logo: drawn).
- **Two scripts:** when the brief or a must-keep names two (an Arabic and Latin wordmark), both are expected. Load an Arabic face (IBM Plex Sans Arabic, or the hero's class) in every weight you set, and put `lang` and `dir` on each span: `<span lang="ar" dir="rtl">`.
- Pictures: playbook `gobanana-draft/pictures`, in the hero's kind; never flat shapes for a photo.
- Motion comes after the placed still, offered once: playbook `gobanana-draft/motion-render`.
- **Image tool** (a logo or post; one connected): asked for, or a yes to one line offered once at the pick or after the first draft ("I can also generate this with <tool>, your credits"): playbook `gobanana-draft/image-tool` first. Never offered in just go or a subagent; else build here.

## The floor on an artboard

Core section 4 holds, but UI pages only: `data-mechanic`, tap, scroll or swipe, states, 44px targets, focus, 16px phone margins. Text sizes: slides 24px or more; posts 47px or more, Arabic 50px, labels 42px (shown 368 wide); logo and brand artboard labels 18px or more. Build at `tokens.type.display` and `typeScale`: already scaled to the artboard (`tokens.adjusted`).

## Checks, once

Read playbook `gobanana-draft/crit` now, before any `add_to_canvas`. Core section 5's `<T>`, `<O>` and rules. `<A>`: `1920x1080` or `1080x1350`; `<name>`: the file's name without `.html`. `--artboard <A>` judges text as shown (a post 368 wide, the default); `--wild` is optional (it only rewords layout-far); `--refs`: that artboard's keeps; a sheet hero adds `--hero-crop x,y,w,h --ref-size WxH` (its one panel). Every artboard in one gb-shoot run, then per artboard:

```bash
node "<T>/gb-shoot.mjs" <F1> <F2> <F3> --out <O> --tokens <K> --no-worst --viewport <A>
node "<T>/gb-measure.mjs" <F> --lint --tokens <K> --subject "<subject>" --artboard <A> --out <O>/<slug>/<name>
node "<T>/gb-fidelity.mjs" <F> --hero <hero> --color --tokens <K> --artboard <A> --refs "<part>=<imageUrl>,..." --out <O>/<slug>/<name>
```

Under `--artboard` layout and density are advice. Type is the hero's class and weight (an outlined wordmark: `data-face="serif"`, or sans, mono, script, on its svg); the size ratio follows the craft bands and weak-hierarchy, never gb-fidelity; a thin rule is no overlap, text over a mark is.

**The critic loop:** playbook `gobanana-draft/crit` per artboard, its fixes with every FAIL and its way back; a `gb-builder` returns after the first runs. A FAIL new on the rerun: one fix for it alone, said in the build note; the way back holds.

## Place and show

Each artboard is its own build, in order, in one `add_to_canvas` (core section 7): `title: "<direction>: <n>. <name>"`, `imageUrl` its upload jpg, no `phoneImageUrl`, `refsUsed` the hero and each keep. Then draft step 6, per artboard. **Its Artifact:** the artboard scaled to the viewer's width, no sideways scroll; the file's `body` rules, `lang`, `dir` and `aria-label` go on `#ab`; the page: a neutral token background, the host's 16px side gutter.

```html
<div id="fit" style="overflow:hidden"><div id="ab" style="width:1920px;height:1080px;transform-origin:0 0">...</div></div>
<script>(onresize=()=>{const k=fit.clientWidth/ab.offsetWidth;ab.style.transform=`scale(${k})`;fit.style.height=ab.offsetHeight*k+"px"})()</script>
```
