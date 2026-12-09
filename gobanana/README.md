# GoBanana

**Mobbin shows what works. GoBanana shows what's next.**

GoBanana is a Claude plugin for one crazy idea over a page or two: a launch page, onboarding, an empty state, a 404, a paywall, a year in review, a checkout, a dashboard, a canvas or editor tool, a game screen, a slide, an email or a poster. It is not for your product's main design direction. Your product keeps its design system; the wild page inherits it and overrides only what the idea needs.

Ask your agent to "go wild" on a page. GoBanana bends the brief into unexpected directions, each with a full visual spec, fills a moodboard canvas with two zones of linked references (the wild idea as images, and real UI for your platform), and hands the direction you keep to Claude Code, Cursor, Copilot, Codex, v0 or Lovable as scoped files. Then it can screenshot what you built and grade it against the direction.

The plugin connects your agent to the GoBanana MCP server and adds 13 skills, 5 subagents and the GoBanana playbooks they follow. Each skill holds its safety rules and reads its steps from the playbooks bundled in `playbooks/` (the intake, the order of the GoBanana tools to call, the craft rules, the check commands); the server's tools return data (references, boards, briefs, exports) and short hints. The plugin has no hooks and fetches no instructions at run time. A new release of the plugin brings new playbooks.

> Status: v0.12.3, beta. The server runs at `https://gobanana.fun`.

## Install

### Claude Code

One command in your shell (Claude Code 2.1.292 or later):

```bash
claude plugin install gobanana --marketplace MaherFayad/gobanana-plugin
```

Inside a session (2.1.275 or later): `/plugin install gobanana --marketplace MaherFayad/gobanana-plugin`. On any version: `/plugin marketplace add MaherFayad/gobanana-plugin`, then `/plugin install gobanana@gobanana`.

Then run `/mcp`, pick `plugin:gobanana:gobanana`, and log in. GoBanana uses OAuth, so there is no API key to paste. The skills need the GoBanana tools: without them they only know the safety rules.

### claude.ai, Claude Desktop and Cowork

Plugins need a paid plan (Pro, Max, Team or Enterprise).

1. Open Customize, Plugins (`https://claude.ai/customize/plugins`).
2. Choose Add, then Add marketplace, paste `MaherFayad/gobanana-plugin`, then Add on GoBanana.
3. Open GoBanana's Connectors tab, choose Connect and log in.

No GitHub access: download `https://gobanana.fun/downloads/gobanana-plugin.zip`, then choose Add, Upload plugin. On the Free plan, add the connector instead: Customize, Connectors, Add custom connector, `https://gobanana.fun/api/mcp`. Team and Enterprise Owners can install it for everyone: Organization settings, Plugins & skills, Marketplaces, Add plugins, Sync from GitHub, then Default access, Installed by default. All paths: https://gobanana.fun/docs/setup/claude-apps/

### Cursor, Codex, VS Code, Windsurf and other coding agents

Add the server in your agent first (each one has a setup page: https://gobanana.fun/docs/setup/overview/), then add the skills with the [skills CLI](https://github.com/vercel-labs/skills), from your project (Node.js 22.20 or later):

```bash
npx skills add MaherFayad/gobanana-plugin
```

It reads the marketplace in MaherFayad/gobanana-plugin and copies the 13 skills into your agent's skills folder. It does not add the subagents or the connector, and Finished mode needs Claude Code. Update them with `npx skills update`.

### Connector or plugin server

The plugin brings its own server entry (`.mcp.json`, `https://gobanana.fun/api/mcp?client=plugin`, OAuth; `client=plugin` tells the server to point its tool hints at the plugin's skills) so Claude Code works out of the box. On claude.ai the GoBanana connector gives the same tools under another name (`mcp__GoBanana__*` instead of `mcp__plugin_gobanana_gobanana__*`).

- If the claude.ai GoBanana connector is connected, use it. Every skill and subagent works with whichever GoBanana tools are there, under any prefix.
- In a claude.ai cloud session the plugin's own server may show "requires authentication": that session can not run the OAuth login. This is expected and harmless while the connector is connected.
- With no GoBanana tools at all, the skills tell you to connect the GoBanana connector at claude.ai or run `/mcp` in Claude Code.

### Keeping the claude.ai copy current

claude.ai serves its own copy of an organization plugin; it does not follow this repo by itself. After each GoBanana release, an org admin must re-sync the GoBanana plugin in the organization's plugin settings on claude.ai, or cloud sessions keep running the old skills. In Claude Code, run `/plugin update gobanana`.

You can tell when a copy is behind: every skill calls the GoBanana `ping` tool once, and when the server's `minPlugin` is newer than the plugin's version, the agent tells you in one line to update.

## Two doors

GoBanana works out who is asking from your first message, never with a quiz, and saves it as `Who:` in `design/gobanana/CONTEXT.md`. Its first line names the door and how to switch.

- **Concept door (you are not a designer).** Business questions only: what it is and who it is for, what the person on the page should do, what must stay. You pick a look from 9 pictures (`pick_taste`) instead of describing one. You get 3 concepts explained in plain words (the idea, why it fits your goal, the risk), a rough screen of each, and a finished draft only after you pick. Say "I'm a designer" for more control.
- **Spark door (you design).** The full intake with design words, wildness 1 to 5, up to 8 directions (6 by default), the rut shown as a short list, a choice of hero per direction, "lock 2 and 5" to keep those, drop the others from the board and re-bend them, and no rough screens unless you ask. `pick_taste` is offered, never forced. Say "I'm new to design" for plain questions.

You use the Spark door when your message uses design words (Figma, references, components, type scale, grid, moodboard, wildness), when you have a Mobbin connector, or when you say you design. Otherwise you get the Concept door. "Just go" works on both: no questions, and the agent tells you what it assumed.

## The flow

The steps below are the Spark door; the Concept door runs the same engine with the plain-word changes above.

1. **One short intake.** The agent reads `design/gobanana/CONTEXT.md` and asks only what is missing, in one stop: how far to go (Explore, Explore then draft, Finished, Just references), your style words ranked, who it is for and the market, the business goal with its number, what must stay on the page, and the one language (English unless you ask for another). The answers are saved to `design/gobanana/CONTEXT.md` and reused next time. Say "just go" and it fills the gaps itself and tells you what it assumed. If it is unclear what to design, the same stop asks once (or, under "just go", says which reading it took). If you name the whole product, it asks "Where should the weirdness go?" ([Where weirdness pays](https://gobanana.fun/docs/guides/where-weirdness-pays/)).
2. **Sweep and name the rut.** One wide search maps what the category already does, so no direction lands in it.
3. **Bend into strategies.** The agent writes `count` plus 3 fresh ideas (at least 5, at most 10), never one used on your recent boards; the server bends the strongest into the number of directions you ask for (up to 8; 6 by default, 3 on the Concept door). Each is a different way to get the job done that keeps everything you said must stay, with a working mechanic and its own skeleton. One is the subtract direction: the same job with less.
4. **See every result.** The agent looks at every reference image before it keeps one, keeps 5 to 8 per direction with a "steal:" note, and picks each direction's hero (the reference whose look leads the draft, mixed with the kept parts and never copied whole, never its wordmark, logo, copy, illustrations, photos or brand marks) plus 2 to 3 section or component references. Your style words, or the looks you picked, choose the heroes, and every hero looks clearly different.
5. **Shipped vs next.** If you have a Mobbin connector, real shipped screens that fit each direction go on the board with a "Shipped today" note. The board shows them straight from Mobbin; nothing is downloaded.
6. **Board.** A Space section (what the category does) and one section per direction, clustered by what to take (layout, components, type, color, motion, art), each tile with its source link.
7. **Rough screens, then the pick.** (Spark door: only when you ask.) A rough first screen of every direction, each in its hero's look, goes on the board side by side, so you pick from what you can see. The pick becomes one finished, checked page (gobanana-draft), or the agent researches, specs and builds the feature properly in Claude Code (gobanana-finish). Every run ends with the canvas link.
8. **Hand off.** Scoped files for your coding tools, under `design/explorations/<slug>/` ([Hand off](https://gobanana.fun/docs/guides/handoff/)). Frankenstein it, palette and critique are there when you want them.

## Rescue an existing app

Say "GoBanana, our app looks bad" and `gobanana-rescue` starts from the app you already have, not a blank page.

1. **Audit.** It asks only where the app runs, which 1 to 3 screens matter and a demo login if needed. It screenshots those screens (demo, staging or seed data only, never real customer data), measures the accessibility floor, runs `gb-inventory` (counts the colors, font sizes, spacings and radii the app really uses, finds near duplicates, proposes a tidy set and gives a consistency score 0 to 100), and reviews hierarchy, the main action, empty and error states, copy and navigation. The result is `design/gobanana/rescue/AUDIT.md` with a score per screen and the top 5 problems ranked by business impact, and your current screens on the board in a "Before" section.
2. **Pick a track.** Clean-up keeps the layout and applies a tidy token set built from what the app already uses, with the floor fixed, one page at a time. Re-imagine hands one screen to the Concept or Spark door, with its before shot as the baseline and what must stay read from the current screen.
3. **Roll out safely.** A throwaway git branch, one screen at a time, before and after side by side on the board, measured again, and the canvas link at the end. The product theme changes only on your explicit yes.

`gb-inventory` is a check script like the others: it runs on your machine with Node and Playwright, calls no AI and opens only the pages you name.

## Skills

| Skill | Say something like | What happens |
| --- | --- | --- |
| `gobanana-explore` | "go wild on our launch page", "crazy ideas for onboarding", "help me design the checkout" | One intake stop saved to CONTEXT.md, a sweep that names the rut, 3 concepts or up to 8 directions (your count) that are different strategies, every reference seen before it is kept, a hero per direction, Mobbin screens when connected, a clustered board, a rough screen of every direction (Concept door, or when you ask) and compact cards |
| `gobanana-finish` | "build it properly", "end to end", "production ready" | The intake, then problem, space, spec and wireframes for your OK, 4 directions with rough screens to pick from, one screen first for your reaction, then the code, reviewed beside the hero |
| `gobanana-draft` | "draft these", "draft my pick" | The pick's rough grown into the whole page in its hero's look, in one language: a look sheet and steal map, real content and pictures, rendered and measured, two critique passes beside the hero, then placed on the board beside its direction |
| `gobanana-moodboard` | "make a moodboard", "arrange this", "put it in FigJam" | Sections per direction, art row above UI grid, steal notes, clean layout; optionally FigJam or an HTML board |
| `gobanana-palette` | "palette", "colors from the art direction" | Extracts colors with roles and tags each pair `ship` or `explore` by WCAG 2.2 contrast |
| `gobanana-design-md` | "DESIGN.md for this page" | Scoped DESIGN.md under `design/explorations/<slug>/`, linted with `@google/design.md` |
| `gobanana-agents-md` | "AGENTS.md", "rules for coding agents" | A scoped section merged into AGENTS.md or CLAUDE.md, never overwriting |
| `gobanana-asset-kit` | "asset kit", "tokens for this page" | Override tokens, Tailwind theme, safe gradients, one font pairing, one icon set, for the page only |
| `gobanana-handoff` | "hand this off", "Cursor rules for this", "prompt for v0" | Detects your tools, exports the harness pack, writes each file at its path, merges into AGENTS.md or CLAUDE.md |
| `gobanana-frankenstein` | "frankenstein it", "nav from this, hero from that", "make new layouts from my board" | Cuts parts out of the board's UI references (role, crop, light or dark, steal note), stitches 3 or 4 page variants from a recipe, reviews and fixes them, remixes with a lock, exports FRANKENSTEIN.md |
| `gobanana-build` | "build this Frankenstein page", "code this screen from the parts" | Turns the page's rows into a region plan, takes the look from the direction's hero and tokens, renders in one language, grades side by side against the hero, fixes, then asks for your reaction |
| `gobanana-critique` | "critique the build", "does this match the direction" | Screenshots at platform sizes, grades the REVIEW.md checklist with evidence, top 3 fixes inside page scope |
| `gobanana-rescue` | "GoBanana, our app looks bad", "audit my UI", "glow up our app" | Audits an app that is already live: screenshots, measured fixes, a style inventory (`gb-inventory`), a UX review and a scored AUDIT.md, with the current screens on the board as "Before"; then a clean-up (same layout, tidy tokens) or a re-imagine of one screen, rolled out one screen at a time on a throwaway branch |

### Platforms

| Platform | UI references | Export defaults | Critique sizes |
| --- | --- | --- | --- |
| `mobile` | App screens and mobile galleries; web titles dropped | 4 columns, 16px margins, 44pt targets, tab bar and bottom sheet | 390x844 |
| `tablet` | Tablet and app screens | Split views, larger targets | 834x1194 |
| `website` | Landing pages, heroes, sites; website galleries | 12 columns, fluid type with clamp | 1440x900 and 390x844 |
| `webapp` | Web apps; dashboards only for real dashboards; mobile only titles dropped | 12 columns, or a sidebar shell for real dashboards; 8px rhythm, keyboard | 1440x900 |
| canvas pages (any platform) | Canvas, whiteboard, moodboard and editor tools | Full bleed canvas with a slim tool rail, floating inspector, zoom and minimap; keyboard for every drag | The platform's sizes |

### Wildness

| Level | Label | |
| --- | --- | --- |
| 1 | Fresh | Same layout, new flavour |
| 2 | Bold | One strong move |
| 3 | Weird | Two moves combined (default) |
| 4 | Wild | Two or three moves |
| 5 | Bananas | Three moves, usability ignored on purpose |

From 3 up, a direction can own the whole page layout. Work screens (dashboards, inboxes, checkout) at 1 or 2 keep their known layout and put the idea on one working part.

### MCP tools

`ping`, `get_playbook`, `pick_taste`, `bend_brief`, `search_references`, `rate_references`, `rate_directions`, `new_canvas`, `open_canvas`, `add_to_canvas`, `get_upload_link`, `check_draft`, `place_kept`, `arrange_canvas`, `get_canvas`, `get_snapshot`, `cut_parts`, `frankenstein_page`, `remix_frankenstein`, `update_frankenstein`, `extract_palette`, `reconcile_direction`, `export_kit`, `delete_canvas`, `send_feedback`, `get_more_tools`.

- `ping` checks the connection and names the oldest plugin version the server supports (`minPlugin`).
- The server also has `get_playbook`, which serves the same playbooks to connector clients that have no plugin. The plugin never calls it: it reads its bundled copy.

- `pick_taste` shows up to 9 curated screens (different looks, light and dark both) from the reference index so you can choose a look by pointing; with a board they go in a "Pick your look" section. Tell the agent the numbers you liked and disliked; it passes the matching ids and gets back ranked style words, ground, mood, density and any clashes, which the agent uses as your taste. It uses no AI and no search quota, and stores no images.
- `get_upload_link` returns a short-lived upload link for one screenshot of your own draft, so a draft can go on the board; the image is your own build, never a reference.
- `send_feedback` sends your rating (love, ok or miss) with optional reasons, only when you give feedback; your own words and the board are sent only when you ask.
- `get_more_tools` tells the GoBanana team when you asked for something no GoBanana tool can do, with personal details taken out; it names the closest tools.
- `bend_brief` takes `platform` and up to 3 `pages`, and returns `wildSpots` when no pages are given.
- `search_references` returns two zones, `ui` and `art`. Sources: UI galleries by platform, plus Pinterest, Dribbble, Behance and Awwwards. At most 2 results per studio, newer work first, UI kits dropped.
  - Website galleries: Lapa Ninja, Siteinspire, CSS Design Awards, landing.love, Unsection, Supahero, The FWA, Httpster, Dark Design.
  - Web app galleries: Refero, SaaSFrame, Nicelydone. Components: 21st.dev (React and Tailwind components, good parts for Frankenstein pages). Mobile galleries: ScreensDesign, 60fps, Figma Community. Style: Bento Grids.
  - Art direction: Fonts In Use, typographic posters, Swissted, The Brand Identity, BP&O, Cosmos, Are.na, Designspiration.
  - Reached through web image search only, never scraped. Each search picks galleries by platform and style words.
- `add_to_canvas` reference items take a `note` (what to steal, up to 280 characters).
- `cut_parts`, `frankenstein_page`, `remix_frankenstein` and `update_frankenstein` power Frankenstein it. A part is a role plus a crop rectangle over a hotlinked image; the browser applies it. `get_canvas` lists parts by role and each Frankenstein page with its skeleton.
- `delete_canvas` deletes a canvas for good (sections, items, tray, share link) and frees a slot. It needs `confirm: true`, and the skills call it only after you say yes to a named board. You can also delete boards from the web dashboard.

The server does no AI work: bend moves and specs are templates and word lists, and any thinking happens in your own agent. The server returns text; your agent writes the files.

If your client cannot show the canvas inline, every skill gives you the web link to open it full screen.

## Exports and plans

`export_kit` takes `directionId`, `pages` (routes or globs like `app/pricing/**`) and `scope`. The default scope is `page`: every file applies only to the named pages, inherits your design system and does not change it. `scope: "system"` is for when you want the direction to become your product's system.

| Format | File | Plan |
| --- | --- | --- |
| `design_md` | `design/explorations/<slug>/DESIGN.md` | Free |
| `brief` | `BRIEF.md` | Free |
| `direction_md` | `design/explorations/<slug>/DIRECTION.md` | Free |
| `build_prompt` | `design/explorations/<slug>/BUILD-PROMPT.md` | Free |
| `review` | `design/explorations/<slug>/REVIEW.md` | Pro |
| `cursor_rules` | `.cursor/rules/gobanana-<slug>.mdc` | Pro |
| `copilot` | `.github/instructions/gobanana-<slug>.instructions.md` | Pro |
| `agents_md` | Section in `AGENTS.md` | Pro |
| `claude_md` | Section in `CLAUDE.md` | Pro |
| `tokens`, `tailwind` | Override tokens and theme for the pages | Pro |
| `figjam_spec`, `html_board` | Board as FigJam spec or HTML | Pro |
| `stitch_md` | `design/explorations/<slug>/FRANKENSTEIN.md` | Free |
| `wireframe_html` | `design/explorations/<slug>/frankenstein-wireframe.html` | Pro |

Free also covers `bend_brief` (unlimited), 30 searches a month and 3 canvases. When you hit a limit, the skills show the plain upgrade message once and stop; they never retry in a loop. At the canvas limit they offer to add to an existing board or delete an old one, and delete only after you say yes.

## Frankenstein it

Frankenstein pages: the nav from one reference, part of the hero from another, the cards from a third, stacked into a new page. Several at once. Light next to dark is fine. It is for ideas over one page, not a finished design or your product's system.

`gobanana-frankenstein` works the way a designer slices a swipe file:

1. **Pick the board, the platform and one page type** (landing, pricing, dashboard home, a phone home screen).
2. **Look and slice.** The agent looks at each reference when it can see it, picks the strongest parts, and calls `cut_parts` with a role, a tight crop, light or dark, and a `steal:` note. It aims for 2 to 4 candidates per role from at least 4 sources. If it cannot see the images it says so, cuts by role only, and every crop is marked as a guess.
3. **Stack.** `frankenstein_page` with a recipe (for a website: nav, hero, content, gallery, stats, cta, footer) and 3 or 4 variants, or with the exact rows you dictated ("nav from this, hero from that").
4. **Judge and fix.** Rhythm, hierarchy, contrast jumps, seams, and whether it reads as one page. Fixes go through `update_frankenstein` (swap, move, recrop, widths); `remix_frankenstein` keeps the rows you like and swaps the rest. Modes `even` and `wireframe` help you judge structure.
5. **Present.** A numbered skeleton per variant: role, what it steals, and the source link.
6. **Hand off.** FRANKENSTEIN.md (Free) and frankenstein-wireframe.html (Pro, grey boxes, no reference images). BUILD-PROMPT.md lists the Frankenstein pages. Build, then critique.

Nothing is cut out of an image file. A part is a rectangle the browser shows over the original image at its source, and every part keeps its link.

## Harness pack

`gobanana-handoff` proposes the pack for the tools it finds in your repo, and writes an instruction file only when you say yes after seeing its exact text: `CLAUDE.md` or `.claude/` for Claude Code, `.cursor/` for Cursor, `.github/` instructions for Copilot, `AGENTS.md` for Codex, and a paste-ready BUILD-PROMPT.md for v0 and Lovable. It merges a marked section into AGENTS.md and CLAUDE.md and never overwrites them. See [Hand off](https://gobanana.fun/docs/guides/handoff/) for what each file holds and example AGENTS.md and CLAUDE.md sections.

## Hard rules on images and sources

- **GoBanana never downloads, stores or re-hosts reference images.** It keeps URLs and metadata only. Images load in your browser from their source. Where the chat cannot show the look picker (Cowork), your agent makes one numbered picture of the 9 looks on your machine to show you; it is never uploaded or saved to your project.
- **Every reference shows its source link**: on the canvas, in share links, in every export, and in every skill reply.
- **Parts are crops in the browser, not files.** Frankenstein it never cuts or saves pieces of a reference; the crop is a rectangle over the hotlinked image.
- **Never copy reference images into your repo.** The skills will not do it, and the files they write tell coding agents not to either.
- **Mobbin through your own connector.** The agent searches with your own Mobbin connector; GoBanana never searches Mobbin. Screens it places are shown straight from Mobbin's image links and linked to their Mobbin pages, never downloaded or stored. Mobbin image links expire after about 30 days; then the tile shows a link to the screen instead.
- **No scraping.** References come from web search results only.
- Palette extraction reads thumbnails in memory on the server to compute colors, then drops them.

## Privacy

- The GoBanana server records which tools are used and whether they work, never what you type. See the [privacy policy](https://gobanana.fun/en/privacy).
- The plugin has no hooks and changes no settings. It writes CLAUDE.md, AGENTS.md, Cursor rules or Copilot instructions only when you ask, after showing the exact block.

## What the plugin runs, sends and fetches

- **The GoBanana server** (`https://gobanana.fun/api/mcp?client=plugin`, OAuth sign in). The skills send it your brief, the intake answers (product, audience, goal, market, must-keeps, language, style words), your ratings and notes, and the boards you build. It sends back references (links and metadata), directions, board data and export files.
- **Screenshots of your own drafts** go to the server only when a skill places them on your board: `get_upload_link` gives a link and the skill sends the file with `curl -T` (an HTTP PUT). Never a reference image, and never `fidelity.jpg`.
- **Your drafts as Artifacts:** where the host has an Artifact tool, each draft is published as a private Claude Artifact; two or more go on one Claude Design canvas, one artboard each, copied by gb-canvas and playable there. Only your drafts, never a reference image.
- **Check scripts** in `tools/` (gb-shoot, gb-measure, gb-lint, gb-fidelity, gb-probe, gb-sheet, gb-inventory, gb-motion, gb-frames, gb-canvas, gb-guard) run with your own Node.js, only when a skill runs them; the skills that run them pre-approve exactly those files in `allowed-tools`. They load Playwright from your project (`npm i -D playwright`) and ffmpeg from your PATH, and install nothing. They write to `--out` or `design/gobanana/.checks/` and delete only the temporary folder they made in the same run.
- **Playbooks** in `playbooks/` are plain Markdown files the skills and subagents read from disk and follow. They are part of the plugin, so you can read every instruction the agent follows; they change only with a plugin release. See [playbooks/LICENSE](playbooks/LICENSE).
- **Fetches by the scripts:** gb-fidelity reads the hero reference image from its link into memory to compare (never saved); gb-frames downloads a video reference (an X post's media, a direct file) into a folder it made, reads frames and deletes the folder. Nothing else is fetched, and no script or instruction is downloaded to run.

## License

The plugin's code is MIT, see [LICENSE](LICENSE). The playbooks in `playbooks/` are not under MIT: they are CC BY-NC-ND 4.0, copyright Maher Fayad, see [playbooks/LICENSE](playbooks/LICENSE). Read and share them unchanged with credit for non-commercial use; no commercial use and no changed versions.
