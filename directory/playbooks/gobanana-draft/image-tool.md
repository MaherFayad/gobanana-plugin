Reference, load on demand: a `logo` or `social_post` draft when the user asks for an image tool or says yes to its offer.

# Image tool path: logos and posts

The user's image tool (`generate_image` after any prefix, or the like) makes the artboard instead of the HTML build, or from it. Playbook `gobanana-draft/static` holds unless this replaces it.

**The OK, before every call:** the cost first (Higgsfield: `estimate_image_cost`, no reference media; none: "cost unknown"), then once: "<N> images with <tool> <model>, about <cost> of your credits, each change about <cost>. Go?" A post with reference inputs adds: "Your hero and <k> keeps go to your <tool> account as style references." Call only after a yes in this chat; a change asked at that cost is its own yes; another model, count or cost asks again. Model: the user's, else the one priced (Higgsfield: `auto`). A credit or quota error: relay once, then the HTML build.

**The prompt,** from tokens.json `heroRef.craftSpec`, the keeps' `steal:` notes and the brief:

```
Subject: <post: the one message as a picture | logo: "<name>" as a <wordmark|monogram|symbol> from <the idea>>
Copy: "<exact text, one language>" | none
Palette: <3 to 5 hex>, ground <hex>
Type: <class, weight, width>
Composition: <W>x<H>, <"subject left 60%, headline top right">, text out of craft-post's safe zones
Medium and light: <"flat vector" | "low sun from left, film grain">
Mood: <3 personality words>; must keep: <must-keeps>
Avoid: other brands' names, logos or text, watermarks
```

Never a reference's brand, name, mark, character or copy, or a named artist. A logo: its own name and idea, "flat vector, one colour, white ground, no mockup".

**Image inputs:**
- This artboard's own draft screenshot and the user's uploads ("keep this layout, change X").
- **Reference images as style inputs: `social_post` only; a logo never.**
- A post's hero and keeps the user saw, imported only after the OK naming them, by original link (Higgsfield: `media_import_url` with the board's `imageUrl`); never downloaded and re-uploaded or saved. Prompt adds: "Style reference only: palette, light, composition, type feel; do not reproduce its subject, people, text, logos or brand marks."

**Changes:** one per round; the last result as the input plus the change in words; the same model and seed.

**Checks, every result** (Higgsfield: `jobs_wait`, 15s or less), at full size:
- Copy letter by letter (Arabic: joins, dots); wrong twice: "no text", then the copy in HTML over it. One language, no other text or mark.
- Text 4.5:1 to its ground (large 3:1) by eye; unsure: the text in HTML.
- Beside the hero and each reference passed: same subject, layout and colour blocks is a near copy: reroll at lower reference strength, else without it.
- A logo at 24px and in one colour (`filter: grayscale(1) contrast(9)`) still reads; else reroll once, then craft-logo's SVG.

Then `drafts/<slug>/<n>-<name>.html`: `<img src="<the tool's link>" alt>` at the artboard size, HTML text over it, a logo's 24px and one colour copies beside it; static's checks, gb-fidelity as advice. Place: a `build` with `url` the tool's link, `refsUsed` every reference that fed it, `note` "Generated with <tool> <model>, seed <s>". Reply: "Made with <tool> <model>, <cost> of your credits."
