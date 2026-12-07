Reference, load on demand: step 2 of a draft (apply the business): the subject, sample names and pictures, every draft.

# Pictures: the subject and the ladder

**The subject, decided before step 1:** one line from the brief: what the page must show, whatever the product is about (people, the thing sold, a place, food, a vehicle). Every picture slot holds it at the hero's size and crop, even on an all-type hero (avatars, thumbnails, card faces): never initials, a letter or a line face. A visual product with no subject picture is a defect. Start its ladder step in the background while you compose.

**The picture kit, one per draft:** one style line from `tokens.imagery` and the hero (light, lens, grade, palette, setting) and up to 4 prompts or stock queries, one per slot.

**The picture limit:** a rough screen keeps its stand-ins. A draft: at most 4 from an image tool, only after a yes (step 2).

## The ladder: take the first step that works

1. **The user's own images:** project assets, brand photos, product shots in the repo or the brief.
2. **The user's image tool,** when one is connected with credits (`generate_image` after any prefix, `mcp__Higgsfield__generate_image`), only after a yes, one question before the first build: "Up to <N> pictures from <tool> (your credits)", "Free stock photos" or "Drawn pictures". No yes (just go, a subagent): step 3. A builder: its packet's "Image tool:" line. A credit or quota error (check its balance tool when it has one): step 3. Higgsfield: `generate_image`, then `jobs_wait` (timeout 15s or less), within `max_credits`. Each prompt is a kit prompt plus "no text, no logos". Never feed it a reference, moodboard or Mobbin image, a named artist's or brand's style, or an identifiable face. Save to `drafts/img/` (an app: `public/images/`); one `CREDITS.md` line each: "Generated with <tool>, prompt: <prompt>".
3. **Free licence stock,** by your own web search (never `search_references` or the board): Pexels (Pexels License) first, by its file link `images.pexels.com/photos/<id>/pexels-photo-<id>.jpeg`; Unsplash downloads need an API key. Look at each, download it into `drafts/img/` (an app: `public/images/`), never hotlink; one `CREDITS.md` line each: title, photographer ("to confirm" when not shown), page URL, licence. Use the kit's queries and grade to its line. Report each as "sample image: confirm or replace".
4. **Drawn:** when picked, or steps 2 and 3 fail or are barred (say why under To confirm): the subject as inline SVG in the hero's line weight and palette, marked `data-sample-image`, one at 120px or more in the hero's biggest picture or card slot. A ramen post with no image tool and no stock still shows a drawn bowl.

**Never:** stock still life piles ("Pinterest still life"), people at laptops, isometric clip art, labels or cards on top of photos, a different light in every picture. A "to confirm" note for sensitive subjects: holy sites, flags, royal images, and real faces as endorsers (PDPL: an identifiable face is personal data). A stock face is a sample person, listed as one under To confirm, never presented as a real user.

`loading="lazy"` on every `<img>` but the first.
