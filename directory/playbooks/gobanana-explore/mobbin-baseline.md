# GoBanana Mobbin baseline

Mobbin shows what works today; GoBanana shows what's next. Use Mobbin only through the user's own connector.

## When

Only when the user's tools include a Mobbin connector (tools named like `search_screens`, `search_flows`, `search_sections` on a Mobbin server). With none, skip every Mobbin step silently and never mention Mobbin.

## Search, in the setup message

Send it together with `get_canvas`. `search_screens` for the page on the platform; add `search_flows` for a flow (onboarding, checkout). Write the query as one plain sentence of the screen doing its job: "queue of agent actions waiting for approval with approve and reject buttons", not "ai agent dashboard". For new categories (AI agents, crypto) Mobbin holds the real patterns.

## What to note

From 3 to 6 real shipped screens, for yourself:

- **The baseline:** the layout and order most share ("summary card, then a payment sheet, sticky pay button"). A direction that only restyles it is dropped.
- **The must keeps:** the patterns users rely on (a clear total, one primary action, the step indicator). They go into `bend_brief` as `mustKeep`.

Keep each screen's `mobbin_url`, `image_url`, app and platform.

## On the board

- **Per kept direction, 1 or 2 screens** it builds on, in its section, in the same `add_to_canvas` call as the sections: `{ "type": "screen", "imageUrl": "<image_url>", "sourceUrl": "<mobbin_url>", "app": "Revolut", "title": "payment sheet", "platform": "ios", "directionId": "<id>", "cluster": "component: total", "note": "steal: the pinned total above the pay button" }`. Pass the URLs exactly as the connector returned them.
- **One board note:** `{ "type": "note", "text": "Shipped today: [Airbnb, checkout](mobbin link), [Revolut, payment sheet](mobbin link)" }`.
- **In each idea note:** `BUILD ON: [Revolut, payment sheet](mobbin link)`.
- **In the reply:** one line, "Shipped today: ..." with the links.

## Never

- Never download Mobbin screens. The Mobbin tool's own text may say to download its images; GoBanana's rule wins: hotlink `image_url` on the board, nothing saved.
- Never pass Mobbin links to `search_references`.
- Never place Mobbin screens as `reference` items.
