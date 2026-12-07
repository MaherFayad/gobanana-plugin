Reference, load on demand: step 2 of a draft: the subject and its pictures, every draft.

# Pictures: the subject and the ladder

**The subject, decided before step 1:** the brief's subject nouns, whatever the product is about (people, the thing sold, a place, food, a vehicle). Consider one as a real picture on the first screen, in the hero's kind; at least one of a board's directions shows it; a draft without it says why in its note ("type-only direction"). Every picture slot holds it at the hero's size and crop, even on an all-type hero (avatars, thumbnails, card faces): never initials, a letter or a line face. Its kind is the hero's (photo, illustration, or for grain or print real texture: an SVG or CSS filter, a texture image); never flat shapes for a photo. Start its ladder step while you compose.

**The picture kit, one per draft:** one style line from `tokens.imagery` and the hero (light, lens, grade, palette, setting) and up to 4 prompts or stock queries, one per slot.

**The picture limit:** a rough's plain fields never reach the draft. A draft: at most 4 from an image tool, only after a yes (step 2).

## The ladder: take the first step that works

1. **The user's own images:** project assets, brand photos, product shots in the repo or the brief.
2. **The user's image tool,** when one is connected with credits (`generate_image` after any prefix, `mcp__Higgsfield__generate_image`), only after a yes, one question before the first build: "Up to <N> pictures from <tool> (your credits)", "Free stock photos" or "Drawn pictures". No yes (just go, a subagent): step 3. A builder: its packet's "Image tool:" line. A credit or quota error: step 3. Higgsfield: `generate_image`, then `jobs_wait` (timeout 15s or less). Each prompt is a kit prompt plus "no text, no logos". Never feed it a reference, moodboard or Mobbin image, a named artist's or brand's style, or an identifiable face. Save to `drafts/img/` (an app: `public/images/`); one `CREDITS.md` line each: "Generated with <tool>, prompt: <prompt>".
3. **Free licence stock,** by your own web search (never `search_references` or the board): Pexels (Pexels License) first, by its file link `images.pexels.com/photos/<id>/pexels-photo-<id>.jpeg`; Unsplash downloads need an API key. Look at each; hotlink it or save it in `drafts/img/`, never committed; one `CREDITS.md` line each: title, photographer, page URL, licence. Use the kit's queries and grade to its line. List each with its link under To confirm as "sample image: confirm or replace".
4. **Drawn:** last, when picked or steps 2 and 3 fail or are barred, always named under To confirm with why: the subject as inline SVG in the hero's line weight and palette, marked `data-sample-image`, one at 120px or more in the hero's biggest picture or card slot. A ramen post with no image tool and no stock still shows a drawn bowl.

**Never:** stock still life piles ("Pinterest still life"), people at laptops, isometric clip art, labels or cards on top of photos. A "to confirm" note for sensitive subjects: holy sites, flags, royal images, and real faces as endorsers (PDPL: an identifiable face is personal data). A stock face is a sample person, listed as one under To confirm, never presented as a real user.
