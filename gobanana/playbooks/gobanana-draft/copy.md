Reference, load on demand: writing headlines, buttons, errors and empty states.

# Copy

Read on every draft: write the screen as plain text before any markup. A headline that needs four lines cannot be saved by type. gb-measure reads this copy in the render: `placeholder`, `stock-copy`, `vague-action`, `emoji`, `dash` and `raw-telemetry` are FAILs (playbook `gobanana-draft/measure-script`); the critic grades the rest on the Copy and honesty axis.

## The argument first

One line each, in a scratch note: who reads this and what they know; what this is, said the way its maker would say it to a friend; the one thing the reader should believe after one screen; what proves it (the thing itself, a number, a name, a demonstration); what they do next. Then one claim per section, each with its proof. A section with no claim is filler: cut it.

## Headlines

- Two lines or fewer at 390 and 1440, in the page's language. Section headings two to five words.
- Budget it: characters per line is about line width / (font size x k), k about 0.40 condensed, 0.50 most faces, 0.58 wide or capitals; a 390 phone at 44px holds about 32 characters in two lines. For Arabic, render one line to measure k.
- Author the break (`<br>` or `max-width` in `ch` plus `text-wrap: balance`). No orphan word on line two; cut a word instead.
- Never fix a long headline only by shrinking it: five words at 64px beat nine at 28px.
- Shapes to avoid: the mad-lib ("The AI-powered platform for modern teams"); the tricolon ("Fast. Simple. Secure."); the correction ("Not just a tool, it's a workflow", "More than a"); "X, reimagined"; "Welcome to"; "Meet"; a question nobody asked; "Name: what it does"; one word styled differently (unless that word is the signature element).
- A big sentence is not a headline. A statement or quote set large is a `<p>` or `<blockquote>` of about 25 words at 36px or less (32px tablet, 24px phone), three lines at most.
- Sentence case; no full stop unless the voice uses them everywhere.

## Supporting line, body, buttons, navigation

- Supporting line: one sentence, at most about 22 words, that says what it is and for whom. Never the headline again in other words.
- Body: the specific noun and the real number ("ships in a week", not "fast delivery"). Ask of each sentence: could a competitor print it unchanged? Then sharpen or cut.
- Buttons: name the action or the thing, one to three words ("Book a seat", "See the fares"). The primary action keeps one name everywhere. One primary button per screen; a second action is a text link. One primary action per item in the dominant list is fine, all in one filled style. At most one arrow glyph, on the primary action.
- Navigation on a page: up to five links, single nouns, plus one action (app navigation: 5 to 7, as in laws-and-mobile).
- Use the number of items the content has. Three features, three stats, three steps everywhere is a tell.

## Generated-sounding copy (cut on sight)

- Genre verbs and adjectives: unlock, unleash, supercharge, elevate, empower, streamline, seamless, effortless, robust, cutting-edge, next-generation, world-class, all-in-one, blazing fast, reimagined, game-changing.
- Labels pretending to be editorial: "Field notes", "The details", "Our philosophy". A heading can simply be "Pricing".
- Furniture text: "Est. 2024", coordinates, version stamps, "Scroll to explore", status dots like "Available for work", strings of words split by middle dots or slashes. Fine only when listed under Deliberate devices.
- Vague buttons: Learn more, Get started, Click here, Read more, Discover more, Submit.

## Proof and sample detail

- Never invent customers, named quotes, press logos, user counts, ratings or benchmarks.
- Sample detail is expected: where the brief gives the shape but not every fact, write a full plausible set in the product's own kind of content (each fare with its time, each room with its rate) and label it as sample. Show 3 to 6 with the real count ("+12 more").

## Micro-typography

- Curly quotes and apostrophes, a real ellipsis, ranges with words ("10:00 to 12:00", "من 10:00 إلى 12:00"). No em or en dashes.
- A non-breaking space between a number and its unit, and before a short last word that would orphan.
- Arabic: the Arabic comma and question mark (، ؟), Western digits, Latin codes stay Latin (RUH, SAR), noun labels, no diacritics.

Source: distilled from taste-skill references/copy.md and research.md §4 (MIT, github.com/Leonxlnx/taste-skill).
