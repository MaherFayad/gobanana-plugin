Reference, load on demand: how to set type, colour and layout well once the hero's look is chosen. The hero decides sizes, colours and rhythm; this is technique, not a house style.

# Setting type, colour and layout

## Read the hero's scale

Measure the hero before you set a size: its largest type against its body (a 96px display over 17px body is a ratio of about 5.6), its line heights, its tracking, its margins and section gaps. Rebuild that ratio and rhythm for this product at 1440 and 390. Never fall back to a template scale of near duplicates (16, 18, 20, 24, 28).

## Latin type

- Large display: line height 0.9 to 1.05, tracking tighter as size grows (about -0.02 to -0.05em), `text-wrap: balance`, a max width in `ch` so lines break where you choose, `hyphens: none`.
- All capitals: tracking 0 to +0.03em at display size, 0.02 to 0.06em small.
- Body: `text-wrap: pretty`, line height 1.45 to 1.6, 45 to 75 characters a line; never centre more than three lines.
- Secondary text: the same face in `muted`, never a lighter weight. Light text on a dark ground: one weight step lighter.
- `font-variant-numeric: tabular-nums` on prices, tables, times and anything that updates; right-align figures in tables.
- Fields at 16px or more (it stops the iOS zoom).

## Arabic type (only when the page is Arabic)

- `letter-spacing: 0` under `:lang(ar)`: tracking breaks the joins.
- No capitals and no true italics; emphasis by weight or size.
- Headings line height 1.3 or more; body about 1.6; Arabic usually needs one size step more than Latin for the same role.

## Colour

- Every colour a CSS variable from `tokens.colors` and `tokens.palette`; text pairs checked at 4.5:1, UI parts and large text 3:1 (the contrast one-liner in playbook `gobanana-draft/render-loop`).
- Colour fields (whole sections in one colour) meet edge to edge, each with its own ink.
- Dark pages: `color-scheme: dark`, not pure white text on pure black.
- Text over a photo: a calm area, or a scrim over the text area only.

## Layout

- One pair of equal outer margins at every width; the header sits on them. Never under 16px on the phone.
- Space inside a group is smaller than space between groups; section gaps clearly larger than any gap inside one.
- The phone is its own composition: re-author line breaks, re-crop pictures, main action 44px tall.
- A fixed bar never covers content at any scroll position.
- Work screens: the grid fills the canvas (columns in `fr`) or a capped canvas sits centred; cards in one row share a bottom edge.

Source: distilled from taste-skill references/type.md, colour.md, layout.md (MIT, github.com/Leonxlnx/taste-skill). Arabic rules are GoBanana's.
