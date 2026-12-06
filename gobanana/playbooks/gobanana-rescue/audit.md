Reference, load on demand: the audit step of playbook `gobanana-rescue`; screens, measures, the style inventory, the UX review, before shots on the board, AUDIT.md.

# Rescue audit

Evidence for every claim: a shot at a named size, a number, or a file and line. Anything you could not check is "not checked" with the reason.

## Steps

1. **Board.** `new_canvas` with `title` (the app's name plus "rescue") and `context` `{ product, audience, goal, market, languages, mustKeep, assumed }` from the intake (`mustKeep` may be empty here). Reuse a board only if the user named it or one is in this conversation.
2. **Scripts and screens.** The scripts, gb-inventory included, are in `<T>` (playbook `gobanana-draft/core`, section 5). Run the app, or use the live address. Each run is ONE literal command, paths written out (core section 5). For each screen in scope, at the app's primary size (390x844 phone app, 1440x900 web app; both when both matter), in the app's language, in one message:
   - `node "<T>/gb-shoot.mjs" <url> [more urls] --out <O>/rescue --viewport <size> --no-worst`: the shots and their `upload-*.jpg`.
   - `node "<T>/gb-measure.mjs" <url> --viewport <size> --taste-allows mechanic-missing --out <O>/rescue/<screen>`: the floor FAILs and WARNs (playbook `gobanana-draft/measure-script`). This exact command, flag included, is the one the rollout repeats for the after, so an app is never failed for a mechanic it never had.
   - `node "<T>/gb-inventory.mjs" <url> [more urls] --viewport <size> --out <O>/rescue/inventory` (public screens only): `inventory.json` and `inventory.md`: counts of colors, font sizes, spacings and radii in use, near duplicates, a proposed tidy set and a consistency score 0 to 100.
   - A screen behind a login: gb-shoot, gb-measure and gb-inventory cannot sign in, and on a gated address they would silently read the login page. Run them only on public screens or ones served locally without a login. For a gated screen the user signs in themselves in the host's browser tool (with the demo account; never ask for or save a password in a file), and you shoot and measure there as the Playwright MCP line of playbook `gobanana-draft/measure-script` says, saying the shots came from a host tool. Say in AUDIT.md which gated screens the inventory does not cover.
3. **Look at every shot,** then the code for the screens in scope (framework, styling method, component library, routes).
4. **Before shots on the board.** For each safe shot: `get_upload_link({ canvasId, fileName: "<abs path of upload-*.jpg>" })`, send it with the upload command of playbook `gobanana-draft/core` section 7, then one `add_to_canvas` with the items in screen order (`imageUrl` is always that upload link, never another address): `{ "type": "build", "before": true, "imageUrl": "<imageUrl>", "shot": "host-tool" (only for a screen shot in the host browser tool), "title": "Before: <screen>", "url": "<the app address>", "measure": <that screen's measure object> }`. The server puts them in a "Before" section. (`before` is the only place this field is named; if the server renames it, change it here.) A server refusal: relay it once and go on.
5. **UX review.** Per screen, five areas, each `pass`, `partial` or `fail` with one line of evidence:
   - **Hierarchy:** one clear first thing to read; sizes and weights that rank.
   - **The main action:** visible without scrolling, clearly the strongest control, a specific label.
   - **Empty and error states:** each reachable state exists and says what to do next; trigger them with demo data, else read the code, else "not checked".
   - **Copy:** specific, no placeholders or stock phrases, one voice.
   - **Navigation:** where am I, how do I get back, the next step is obvious.
6. **Score each screen 0 to 100:** 40 minus 5 per distinct measure FAIL id (minimum 0), plus 12 per area `pass`, 6 per `partial`. Show the inventory's consistency score beside them as the app-wide number. Never invent a number; copy the scripts' numbers as they are.
7. **Write `design/gobanana/rescue/AUDIT.md`** (the folder is yours; never touch the project's own docs):
   - Date, address, which data the shots show (demo, staging or seed).
   - A table: screen, score, FAIL count, five area results.
   - The inventory table (`inventory.md`) and the consistency score.
   - **Top 5 problems, ranked by business impact:** a problem on the path to the main action of the most important screen ranks first; then by how many people meet it; then by how sure the evidence is. Each: the problem, the screen, the evidence, what it costs the business in one sentence, the fix, and its track (clean-up or re-imagine).
   - Not checked, with reasons.
8. **Show:** the board link (`open_canvas` once), the scores in one line each, the top 5 in plain words, the file path, then the track question of playbook `gobanana-rescue` step 3.
