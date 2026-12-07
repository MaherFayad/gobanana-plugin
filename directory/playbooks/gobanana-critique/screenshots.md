# Critique: screenshots

Step 4 of a critique: screenshot the user's page at the sizes below, viewport and full page, and look at each one before grading.

## Screenshot at the brief's sizes

The sizes are `tokens.viewports` from `reconcile_direction`, set by the brief:

| The page | Sizes |
| --- | --- |
| A phone app | 390x844 |
| A tablet app | 834x1194 |
| A desktop web app or a wall screen | 1440x900 |
| A landing or marketing page | 390x844 and 1440x900 |

Take the page's one language; when the page has two, take every size in both (a `?lang=` parameter or the locale route). Look at each screenshot before you grade from it.

Use the first tool you have:

1. **Playwright MCP:** resize the browser to the size, navigate, take a viewport screenshot and a full page one. Repeat per size.
2. **Chrome tools** (Claude in Chrome or similar): resize the window, open the page, screenshot.
3. **CLI, when the project has Playwright** (`node_modules/.bin/playwright`): `node_modules/.bin/playwright screenshot --viewport-size=390,844 <url> <tmp>/mobile.png`, then again with `--full-page`. None installed: ask the user to install it in their project (`npm i -D playwright`, then `node_modules/.bin/playwright install chromium`); never install it yourself.

Judge sticky bars on viewport shots only: a full page shot puts them mid page.
4. **None works:** ask the user for screenshots at those sizes, and grade from the code for the rest.

For motion items, also check with reduced motion on when the tool allows it (Playwright: `reducedMotion: "reduce"`), and read the CSS or animation code. Run the motion lint (playbook `gobanana-draft/motion-lint`) on the page's CSS: it finds `transition: all`, `ease-in`, ungated hover, `100vh` and a missing still version in seconds. When the page reads `?state=`, screenshot every state too. When it reads `?data=worst`, screenshot that at 390 and 1440 and run the measure script on it; without one, the worst case is not checked: no worst case switch.
