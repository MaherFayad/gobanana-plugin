Reference, load on demand: deciding where the draft goes, placing it on the board, or a page made of references (a moodboard or reference gallery).

# Draft output targets

Step 2 of every draft: pick the target from the table below before writing anything, and say it in one line ("Drafting into `drafts/<slug>.html`; there is no app here."), and that nothing in the product changed ("Your <page> is untouched; say apply to put it in."). Every target also ends on the board (On the board, below).

**The user's word wins.** When the user names where the draft goes (a file, a route in their app, a link to share), use it and never swap it without asking. When what they named cannot be done here, say so in one line and use the table.

| Where you are | Target |
| --- | --- |
| Inside an app repo (package.json with a framework, or another app stack) | A new route or page in the project's framework, for example `app/drafts/<slug>/page.tsx`, using the project's own components. |
| Claude Code, Cowork or any session with a shell and files, no app repo | ONE self-contained file, `drafts/<slug>.html`. The deliverable is that file plus its uploaded screenshot on the board; `add_to_canvas` `url` may be the screenshot's link. |
| An Artifact tool here, or the user asks for a link to share | The same file, checked, then published as an Artifact (below). |
| claude.ai chat (no shell or file tools) | The drafts on ONE Design canvas (below); no Design type: one HTML artifact each, with the same rules as the single file. |

`<slug>` is the direction's short kebab-case name. Reuse an existing `design/gobanana/<slug>/` folder for the same direction.

## App route

- Use the project's framework, router and components as they are; when one needs a change, compose or wrap it inside the draft folder.
- **A draft route edits only its own folder** (`app/drafts/<slug>/` and its dictionary), so it can be deleted in one go. The draft route exception to build rules: its global edits (`dir` on `<html>`, DirectionProvider, `components.json`, the global `@theme`, shared components, providers, layouts) wait for apply in place or Finished.
- Direction tokens are overrides on a wrapper, `[data-direction="<slug>"]`, which also carries `lang` and `dir`. The project's theme stays as it is.
- Strings live in a dictionary file next to the route, in the one language; the project's i18n files wait too.
- Never run `shadcn init` or `shadcn apply`.
- Render it from the dev server (the project's own script).

## Single file

- Inline `<style>`: every token is a CSS custom property on `:root`; rules use `var()`. No raw hex in rules.
- Fonts through the one Google Fonts `<link>` in `tokens.starterHead` (swap it for your own pair's link when you pick another), `display=swap`.
- Plain JS only, for the mechanic and the states. No framework, no build step; local pictures in `drafts/img/` are the only other files.
- Language: the one language (`tokens.primaryLanguage`, English by default), `lang` and `dir` on `<html>`, no dictionary and no switch; a second language only when the user asked for one. The default view must render on load (JS-rendered is fine).
- An Arabic or right to left page: logical properties (`margin-inline-start`, `padding-inline`, `inset-inline-end`, `text-align: start`); gb-lint checks them there.

## HTML artifact

Every draft when an Artifact tool is in your tools (playbook `gobanana-draft`, step 6). The draft's own `:root` tokens and background win over an Artifact tool's page rules (its theme tokens, dark mode, the design guidance its `quickstart` gives); only the title and the size limit come from them.

- **Any Artifact type counts:** the file is checked before publishing, even when the type says not to verify. After a fix, publish the same file again so the link stays the same.
- **One Design canvas** (any host with the Design type): every draft, one draft too, and the explore roughs go on a real Claude Design canvas (artboards and Play), never a hand-written grid page or one Artifact per draft. Start ONE canvas from the Design type (`quickstart`, `intent: "design"`, `design_systems: false`: the drafts carry their look; no questions), titled "<product> drafts". **With a shell:** `node "<T>/gb-canvas.mjs" <F1> "<direction 1>" <F2> "<direction 2>" --title "<product>: <N> drafts" --out <O>/dc` (roughs: `--title "<product>: <N> directions"`; a desktop draft: `<F>@1440x<its full height>`) copies each draft, unchanged, into an artboard under `<O>/dc/project/` and prints the steps. A FAIL names a draft line: fix the draft there, measure again, run it again. Follow the type's steps with `root` `<O>/dc`: upload each `UPLOAD` file as an asset, `node "<T>/gb-canvas.mjs" --fill <O>/dc <n>=<its url>`, then each `PUBLISH` line, one call each, in order. **No shell, or gb-canvas cannot be fetched or still FAILs after one fix:** write the canvas yourself from the drafts you hold, as the type's format.md says: one artboard per draft, its style and markup copied as is, never rewritten. Either way, its own pictures go in as the type's uploaded assets (gb-canvas's `UPLOAD` files), never `data:` URIs (none to upload: an inline SVG drawing), and each draft script the canvas does not run (gb-canvas lists them as `REBUILD`) is redone in that artboard's `DCLogic` (a state in `renderVals()` or `sc-if`, a tap as `onClick="{{ fn }}"`, a move to another draft as a link to its `.dc.html`), changing nothing else: the measured draft is the look. Name in the reply any you could not rebuild. The canvas link is every draft's `artifactUrl`, given once, after the last screenshot. **Later rounds** (the drafts after the roughs, a fix, versions) update that canvas by its `url`: gb-canvas again with every artboard it should now hold, published there; never a second canvas. No Design type offered: one Artifact per draft.
- **Artifacts load only Google Fonts and `data:` URIs.** A page made of references (below) shows no thumbnails there: the local file stays the deliverable, and the artifact is a companion with one line saying its thumbnails show only in the file.
- **Pictures without file tools** (the Claude app, Cowork): give the image links and credit lines of playbook `gobanana-draft/pictures`; the user downloads them; meanwhile a drawn subject in inline SVG fills the slot.
- **In chat (no shell):** keep tokens.json and the mechanic spec as short blocks in the reply instead of files, and check by eye as playbook `gobanana-draft/render-loop` says under Blocked or no browser.

## On the board

Every measured draft goes on the board beside its direction (core section 7). Without gb-shoot: a JPEG of the default view at the primary viewport, quality about 82, 900 KB at most. `get_upload_link({ canvasId, fileName: "<the file's absolute path>" })`, then `curl -fsS -T '<file>' -H "content-type: <contentType>" "<uploadUrl>"` with its fields; its `imageUrl` goes in `add_to_canvas` (on a Frankenstein page, `stitchId` instead of `directionId`). No shell (the Claude app, Cowork chat): say so in one line and still give the board link. An upload or `add_to_canvas` refusal: relay its message once and go on.

## Never

- ONLY a static image of the draft: the live HTML (the local file, route or shared link) is the deliverable, plus the screenshot on the board.
- Reference images in the project, or hotlinked as content, except on a page made of references (below), whose real thumbnails hotlink with their source links.

## Pages made of references

When the screen's own content is external references (a moodboard, a reference gallery, a bookmark manager, GoBanana's own canvas), show the board's references themselves: real thumbnails hotlinked from each item's image link (from `get_canvas` without `summary`) at their real crop, the source domain visible on or under each tile, never downloaded, recoloured or redrawn. A thumbnail that does not load keeps its slot with its title and source link in text, never a stand-in drawing.
