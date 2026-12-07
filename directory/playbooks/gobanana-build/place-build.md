# Place the build next to its Frankenstein page

Put a screenshot of the build on the board for side by side review. Shoot it at 1440x900 as JPEG, 900 KB at most (gb-shoot's `upload-<lang>-1440.jpg`; `get_snapshot` shows nothing bigger), call `get_upload_link({ canvasId, fileName })` with the file's path, send the file with core section 7's upload command, and use the `imageUrl` it answers:

```json
{ "name": "add_to_canvas", "arguments": { "canvasId": "...", "items": [{ "type": "build", "imageUrl": "<imageUrl from the upload>", "url": "<live page, or the imageUrl for a local file>", "stitchId": "st_...", "title": "Build 1", "measure": { "fails": 0, "textElements": 48, "bodyPx": 17, "languages": ["en"] }, "fidelity": <fidelity.json as is>, "refsUsed": [{ "part": "hero", "itemId": "img_..." }, { "part": "list row", "itemId": "img_..." }, { "part": "nav", "itemId": "img_..." }] }] } }
```

Copy the `measure` object from measure.json (not measure-data-worst.json) unchanged (playbook `gobanana-draft/measure-script`); the numbers above are only an example. `fidelity` and `refsUsed` as playbook `gobanana-draft/core` section 7 says (here the hero and the region plan's parts). FAILs still standing go in `measure.openFails`; never edit the numbers. After the critic loop, add `measure.scores` (the last critic score times 10, eyeballed; the rounds run) and `measure.colorDelta` from fidelity.json as playbook `gobanana-draft/crit` says.

- It goes to the right of the Frankenstein page, the same size, with a Build chip, and links to the live page.
- The live page stays the deliverable. The board item is only a review picture; never turn the build into a static canvas artboard.
- Pass the uploaded https link, never image bytes in the tool call.
- With no shell to run curl, skip this step and say so in one line.

Then report: where the build is and how to open it, the checklist with failing or not checked items first (each number marked measured or eyeballed, as playbook `gobanana-draft/crit` says), the craft refs and every part with its source link, the tokens path and each of `tokens.conflicts` (the tokens already settle them), and the board link from the `add_to_canvas` result.
