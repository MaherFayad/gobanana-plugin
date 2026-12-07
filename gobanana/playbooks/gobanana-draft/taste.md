Reference, load on demand: the taste rubric and the AI look list, the one bar for the critic of playbook `gobanana-draft/crit`, the reviewer and every written review. It judges the screenshot on its own merits, never its likeness to a reference.

# Taste rubric

Judge what you see, for the product and market you are told. A reference is never the bar: "like its hero" earns nothing and "far from its hero" costs nothing. Judge how well it executes its own style, not which style it is: a brutalist, Y2K, editorial or plain page can score 10. Clean and correct is the floor, not the achievement: a tidy but generic page scores 5 or 6, never higher.

## What to look at, each 1 to 5

1 broken, 3 a competent template, 5 what a top studio would ship.

- **One idea:** 1 no concept, any product could wear it; 3 a concept you can name, half the sections serve it; 5 one nameable concept clear on the first screen, every section serves it, a point of view that takes a controlled risk for the user.
- **Hierarchy:** 1 several things shout, no start point; 3 a focal point, but type levels differ by under 1.25x; 5 one focal point per screen, each type level at least 1.25x the next, navigation and controls a layer above the content, the eye path obvious in 3 seconds.
- **Composition and rhythm:** 1 edges off the grid, crowding, or a dead band over 120px with no purpose; 3 aligned, one spacing scale, even density everywhere; 5 every gap from one scale (4 or 8 base), edges aligned, dense information made calm by spacing.
- **Type craft:** 1 3 or more families, lines over 90 characters, orphan words in headlines; 3 2 families, measure 45 to 75 characters, default tracking on caps; 5 a pairing with a reason, body line height 1.4 to 1.6 and display 1.0 to 1.2, caps tracked 4% or more, no orphans.
- **Colour and contrast:** 1 under AA, or 5 or more colours fighting; 3 a limited palette, the accent on 3 or more unrelated things; 5 2 to 4 colours and a single accent with one job (the main action, the live state), colour carries meaning.
- **Imagery:** 1 placeholder shapes, clip art, or a picture with no job; 3 real pictures, mixed treatment or generic stock; 5 every picture does a job (material, space, mood, state), real photography or crafted illustration, one treatment.
- **Finish:** 1 collisions, clipping, overflow, leftover notes or fake content; 3 clean at a glance, rough at 2x (uneven radii, a stray shadow, tokens that drift between sections); 5 clean at 2x, one card and token system on every section, states, feedback and small details (icons, labels, chart marks) considered.
- **Fit:** 1 a generic template; 3 the right category, but any rival could wear it; 5 reads as this product for this market at once, with real, specific copy and pictures (swap the logo for a rival's and it stops working).

## Score out of 10, by kind

- **Landing pages, websites, emails, slides and posts:** Design 40% (the mean of Hierarchy, Composition, Type craft, Colour, Finish), Usability 30% (a first-time visitor gets it and finds the main action in about 3 seconds without instructions, at every size shown), Creativity 20% (One idea; motion carries meaning, never decoration), Content 10% (the mean of Imagery and Fit). Score: 2 times the weighted mean, one decimal.
- **App screens, dashboards, checkout and other product screens:** Purpose (one job and one primary action per screen), Familiarity (familiar interaction patterns: tab bar, navigation bar, sheets, standard gestures; controls in the same place on every screen, so a feature needs no relearning), Hierarchy (the key figure is the first thing read), Craft (the mean of Composition, Type craft and Finish: alignment, optical spacing, states, feedback, calm density), Delight, not decoration (the mean of Colour and Imagery; nothing moves or shines without a job). Score: 2 times the mean of the five, one decimal. Platform floor values on a phone, never a style: targets 44x44pt, body 17pt, side inset about 16pt.
- **Anchors** (any style can reach 10; never score up or down for resembling a famous product's look): 10 a top studio would ship it unchanged; 9 one small detail away; 7 or 8 good, 2 or 3 visible gaps; 5 or 6 a competent template; 3 or 4 broken in places; 1 or 2 broken.
- **Caps:** any part at 2 or less caps the score at 6; any AI look item caps it at 8; a collision, clipped text or fake content caps it at 5.

## The AI look: flag each one you see

Gradient text; a purple, violet or indigo default palette, or a cream and beige default with a terracotta accent; cards nested in cards; an icon tile stacked above every heading; an eyebrow chip or pill above the hero headline; side tab accent borders on cards; an italic serif display headline as the default voice; glassmorphism or glows as decoration; decorative blobs and gradient orbs; bounce or elastic easing; marquees; decorative scrollytelling; justified text; three identical feature cards or a generic grid of them; generic stock people at laptops; emoji as icons; a strip of fake logos; fake metrics or testimonials; a caption under every picture; the same fade in on every block; 3 or more font families.

A pattern is not slop when the brief or the user's chosen style (their style words, the look they picked, or the devices of the direction they picked, `tokens.heroDevices`) calls for it. The critic never knows that: it flags, and the builder keeps the item only with "kept: <item>, <why>" in the build note.

Sources for the quality bar, never the look (ideas, not text): awwwards.com/about-evaluation (the landing weights), developer.apple.com/design/human-interface-guidelines/design-principles and Revolut's app as observed (the product screen qualities), impeccable.style/slop, github.com/Leonxlnx/taste-skill (MIT), lennysnewsletter.com/p/how-to-turn-your-ai-into-a-world (name the aesthetic, picture a top studio's execution, critique, score, iterate).
