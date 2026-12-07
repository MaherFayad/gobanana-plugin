Reference, load on demand: a tokens, material or fallback question.

# Tokens: the hero's look as values

`reconcile_direction({ canvasId, directionId, page, platform })` reads the direction's ONE hero reference (its image, title, board note and craftSpec) into tokens; taste words only chose the hero. Write `tokensFile` to `design/gobanana/<slug>/tokens.json` with one Write (in chat, keep it in the reply) and paste `tokens.starterHead` into `<head>` first.

## The fields

- `colors`: from the hero's own pixels: `surface` (its ground), `on-surface`, `muted`, `surface-2` (a panel; `on-surface-2` when text sits on it), `accent`, `accent-2`, `accent-3` (its chromatic colours, most vivid first, as many as it has; none for a black and white hero), `primary` (the accent where it is text or a control edge, at 4.5:1), `on-accent`. `palette`: the hero's other colours; any may be used, check text pairs for 4.5:1. `contrast` lists every pair the tokens claim, checked. `groundFrom` says where `colors` came from: `hero`, `board` (the hero image was not read; `heroUnread` and the conflict say why), or `default` (tell the user and ask).
- `typeClass` `{ display, text, labels, words, from }`: the hero's type style (condensed, grotesk, neo-grotesk, geometric, humanist, heavy, editorial-serif, book-serif, slab, mono, rounded, retro, script), and `labels` mono or caps when the hero shows them. `fonts`: the class's suggested Google Fonts pair (`display`, `text`, `label`; `arabic` and `arabicDisplay` only when the page is Arabic). `from: "default"`: look at the hero yourself and say which class it is.
- `type`: the floors only (`body` 16, `bodyArabic` 17, `small` and `data` 14; static: the artboard's, slide 24/26/24, post 47/50/42 on 1080 (shown 368 wide), logo and brand sheet 18/20/18) and `display`, the hero's largest size. Static `radius`: 0 unless the hero shows one; `fonts.weights`: every weight the starter head loads. `craft.spec.typeScale` is the hero's scale, from its craftSpec only; gb-fidelity measures the type axis against it (`--tokens`).
- `density` and `space`, `radius`, `depth` `{ kind, shadow }` (flat, soft, layered or glass), `imagery` `{ kind, notes, ladder }` (photo, render, illustration, product-ui, type; the ladder of playbook `gobanana-draft/pictures`), `material` (only a glass or paper hero; glass values for a glass one).
- `heroRef` (the hero to open large, with `mismatch` when its platform differs), `heroDevices` (glass, gradient-ground, image-ground, float-cards, tilt, hero-figure, soft-shadow, pills, avatars), `craft.refs`, `mechanic`, `why` (which hero colour or words set each value), `taste`, `page`, `platform`, `landing`, `layout`, `adjusted` (what moved to pass the floor), `primaryLanguage`, `languages` (one) and `dir`.
- `heroRef.mismatch` (the hero's platform differs): keep the hero's look; the platform's structure from 2 or 3 same-job refs (`search_references`, rated keep, never craft); never re-run `reconcile_direction` once building started.
- Conflicts (in the reply's `notes`): where the hero differs from the direction's own words (its LOOK says dark, the hero is light), the tokens follow the hero; tell the user each.

The tokens already settle the conflicts. Palette and depth exactly from the tokens; type from `tokens.fonts` or any distinctive pair in the same class that fits the hero better, every face the page uses loaded (core section 2). A token changes only when the user's own words ask, in tokens.json first: gb-measure reads it.

## Glass, when the hero is glass

Panels over the hero's own ground; text on a solid panel, or 4.5:1 at the darkest and lightest point under it. Never glass on glass. Reduced transparency and more contrast: playbook `gobanana-draft/motion-rtl-and-still`.

## Fallbacks, said out loud

- No `tokens` in the answer, or the tool fails: use an existing `tokens.json`. Otherwise look at the hero with `get_snapshot ... detail: true` and write the same shape yourself: its colours as hex, its type class as a Google Fonts pair, its radius and density. Say the tokens are your reading.
- No hero on the direction, or one outside the curated tier: `search_references { heroes: true, directionId, canvasId }`, look at every candidate, rate the one whose structure best carries the direction `craft: true`, `hero: true`, and reconcile again.
