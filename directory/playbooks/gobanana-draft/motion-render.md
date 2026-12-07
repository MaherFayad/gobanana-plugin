Reference, load on demand: a static kind's still is placed and motion is offered or asked for: logo reveal, animated post or story, slide builds, rendered to video.

# Rendered motion for static kinds

On a GoBanana board, motion follows this playbook, never another animation skill's intake or gates; files stay in `drafts/<slug>/`. The shared rules are in playbook `gobanana-draft/motion`.

## 1. When

Offer it once, after the static draft is placed and shown: "Want it moving? A <1 to 3 s logo reveal | 6 to 15 s story loop | slide builds>." Build only on a yes, or when the brief asked for motion. The still stays the deliverable.

## 2. Plan as stills first

1. **Traits:** 2 to 3 motion words from the direction ("precise, calm, one spark") and the register: productive (quick, plain) with one expressive moment per piece (IBM Carbon).
2. **Key poses:** 3 to 5 stills on one 1920x1080 artboard: start, the hero beat, the end. Critique them as stills before any timing.
3. **Timing chart:** one row per element: start, duration, easing, in ms.
4. **Directions:** when you offer more than one, they differ in at least two of: what drives it (time, scroll, a key press), its purpose, the moving subject, the key poses, the camera path; never only speed or colour.

## 3. Tokens

Durations from the Carbon and Fluent ranges: 70, 110, 150, 240, 400, 700ms; brand moments up to 1000ms. Entrances decelerate (`cubic-bezier(0, 0, 0.3, 1)`), exits accelerate (`cubic-bezier(0.2, 0, 1, 0.9)`) and run shorter than the entrance; moves on screen use `cubic-bezier(0.2, 0, 0.38, 0.9)`. Never `linear` on movement (progress and draw-on strokes may). Overshoot on one element at most, on a playful brand only. Stagger 30 to 80ms; the lead element first; hold 0.5 to 1 s after the hero beat. Springs in JS as closed form presets (stiffness/damping): snappy 320/30, smooth 170/26, heavy 90/19, playful 260/14 (cth9191/animate, MIT).

Banned defaults: a centred title on a gradient, everything fading in at once, particle bursts.

## 4. Recipes

**Logo reveal:** 1 to 3 s, most of the motion in the first second; one pattern taken from how the mark is built: draw-on (stroke-dashoffset), a mask wipe, a build from its parts, a morph from a simpler shape, or a kinetic wordmark. The last frame equals the static lockup exactly and holds 1 s. Never stretch or skew the mark at rest.

**Animated post or story:** 1080x1920 or 1080x1350, a 6 to 15 s loop. Frame 0 is finished and high contrast (the hook), the brand shows by 2 s, every word is also a caption for sound off, text stays out of the safe zones of playbook `gobanana-draft/craft-post`. Each caption holds at least max(1.25 s, characters / 15 s) and at most 3.5 words a second. The last frame equals the first.

**Slide builds:** one transition style for the whole deck, 200 to 400ms. Builds wait for the presenter: in the Artifact, Right arrow or Space steps forward, Left steps back, never on a timer.

**Brand motion tokens:** export_kit writes them (`brand-kit.json` `motion`, DESIGN.md's Motion section) on the easings above; render with them. After the render, export again with `made.motion` (`what`, `easing`, `durationMs` from the timing chart) so the kit names the move as rendered.

**Scroll scenes** (a page asks for one): read it backwards too, every scrub frame works as a still, and readable text stays live in the DOM, never baked into video.

## 5. Deterministic code

- One timeline exposed as `window.seek(t)` (seconds), set only after `document.fonts.load` for every face and `img.decode()` for every picture. Every frame is a pure function of `t`: no `Math.random` (a seeded one), no `Date.now`, no free-running `requestAnimationFrame`; physics replays in fixed steps from 0 to `t`; three.js scenes are posed from `t`.
- `prefers-reduced-motion: reduce`: a crossfade between the key poses, or the still.
- A loop over 5 s has a visible pause button in the Artifact (section 6); no more than 3 flashes a second (WCAG 2.3.1).
- Never name a file, function or class `animate`.

## 6. Render and check

Before the full render, render beat one (about 1.5 s) at real size with `--preview` (no duration FAIL) and look at it. Then:

```bash
node "<T>/gb-motion.mjs" <file.html> --size WxH --fps 30 --duration S --out <O>/<slug>/<name> [--kind logo|post|story|slide] [--loop] [--lockup PNG] [--reduced] [--fast] [--preview]
```

It writes `motion.mp4`, `motion-share.mp4`, `motion.gif`, `poster.jpg`, `strip.jpg`, `preview.html` and `motion.json`; no ffmpeg: exit 2, frames kept. Mark the brand with `data-brand` (text, or the outlined svg, path or img of a logo), captions with `data-caption`, and the pause button with `data-pause` (a loop over 5 s needs one, WCAG 2.2.2). `--fast` renders every 6th frame and prints its fps: a draft check, never the shipped render. `--kind slide` skips caption hold and the blank first frame. `poster.jpg` is the lockup for a logo, the finished build for a slide, the hook otherwise. A story's `motion.json` reports `checks.safeZone`, `checks.captionHold` and `checks.brandBy`. Each FAIL is a fix, once, then rerun.

## 7. Show and place it

In the chat: `poster.jpg` and `motion.gif` (or `strip.jpg`) with the host's image tool. A play link: an Artifact page with `motion-share.mp4` and `poster.jpg` in its files, `<video src="motion-share.mp4" controls loop muted playsinline poster="poster.jpg">`. A local host: open `preview.html`. Never upload the video to GoBanana.

Place it beside the still: `add_to_canvas { type: "build", imageUrl, directionId, motion: { kind: logo_reveal|post_loop|slide_builds, duration, url, result }, refsUsed }`: `imageUrl` `poster.jpg` via `get_upload_link`, `duration` in seconds, `url` that Artifact's link, `result` motion.json as is, `refsUsed` the hero. No `measure` or `fidelity`: the still beside it carries them.
