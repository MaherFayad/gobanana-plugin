Reference, load on demand: deciding where the draft goes, placing it on the board, or a page made of references (a moodboard or reference gallery).

# Draft output targets

Step 2 of every draft: pick the target from the table below before writing anything, and say it in one line ("Drafting into `drafts/<slug>.html`; there is no app here."), and that nothing in the product changed ("Your <page> is untouched; say apply to put it in."). Every target also ends on the board (On the board, below). A draft goes beside the product. Changing the real screens is a different path, only when the user asks for it (apply-in-place).

**The user's word wins.** When the user names where the draft goes (a file, a route in their app, a link to share), use it and never swap it without asking. When what they named cannot be done here, say so in one line and use the table.

| Where you are | Target |
| --- | --- |
| Inside an app repo (package.json with a framework, or another app stack) | A new route or page in the project's framework, for example `app/drafts/<slug>/page.tsx`, using the project's own components. |
| Claude Code, Cowork or any session with a shell and files, no app repo | ONE self-contained file, `drafts/<slug>.html`. The deliverable is that file plus its uploaded screenshot on the board; `add_to_canvas` `url` may be the screenshot's link. |
| An Artifact tool here, or the user asks for a link to share | The same file, checked, then published as an Artifact (below). |
| claude.ai chat (no shell or file tools) | One HTML artifact, with the same rules as the single file. |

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

Every draft when an Artifact tool is in your tools, on any host, Claude Code included (playbook `gobanana-draft`, step 6); with none, give the file paths. The draft's own `:root` tokens and background win over an Artifact tool's page rules (its theme tokens, dark mode, the design guidance its `quickstart` gives); only the title and the size limit come from them.

- **Any Artifact type counts:** the file is checked before publishing, even when the type says not to verify. After a fix, publish the same file again so the link stays the same.
- **Artifacts load only Google Fonts and `data:` URIs.** The draft's own pictures (free licence photos, drawings) go in as `data:` URIs; never a reference image. A page made of references (below) shows no thumbnails there: the local file stays the deliverable, and the artifact is a companion with one line saying its thumbnails show only in the file.
- **Pictures without file tools** (the Claude app, Cowork): give the image links and credit lines of playbook `gobanana-draft/pictures`; the user downloads them; meanwhile a drawn subject in inline SVG fills the slot (playbook `gobanana-draft/pictures`).
- **In chat (no shell):** keep tokens.json and the mechanic spec as short blocks in the reply instead of files, and check by eye as playbook `gobanana-draft/render-loop` says under Blocked or no browser.

## On the board

Every measured draft goes on the board beside its direction (core section 7). Without gb-shoot: a JPEG of the default view at the primary viewport, quality about 82, 900 KB at most (`get_snapshot` shows up to 900 KB and 2000 px). `get_upload_link({ canvasId, fileName: "<the file's absolute path>" })`, then run the curl command it gives; its `imageUrl` goes in `add_to_canvas` (on a Frankenstein page, `stitchId` instead of `directionId`). No shell (the Claude app, Cowork chat): say so in one line and still give the board link. An upload or `add_to_canvas` refusal: relay its message once and go on.

## Never

- ONLY a static image of the draft: the live HTML (the local file, route or shared link) is the deliverable, plus the screenshot on the board.
- Reference images in the project, or hotlinked as content, except on a page made of references (below), whose real thumbnails hotlink with their source links.

## Pages made of references

When the screen's own content is external references (a moodboard, a reference gallery, a bookmark manager, GoBanana's own canvas), show the board's references themselves: real thumbnails hotlinked from each item's image link (from `get_canvas` without `summary`) at their real crop, the source domain visible on or under each tile, never downloaded, recoloured or redrawn. A thumbnail that does not load keeps its slot with its title and source link in text, never a stand-in drawing.
