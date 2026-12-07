Reference, load on demand: access questions while building: focus, names, targets, reduced motion.

# Access pass: WCAG 2.2 AA beyond contrast

Read on every draft: the WCAG 2.2 AA failures that still ship on pages that pass contrast, target size and visible focus. Build them in; the access probe checks them. gb-measure FAILs what it can reach (`focus-visible`, `target-size`, `alt-missing`, `reduced-motion-hidden`); gb-probe adds the rest on a review the user asked for.

## Structure (SC 1.3.1, 2.4.1, 2.4.6)

- Native landmarks (`<header>`, `<nav>` with `aria-label` when there are two, one `<main>`, `<footer>`); one `<h1>`, levels one step at a time.
- A skip link is the first focusable element ("Skip to content" / "الانتقال إلى المحتوى"), visible on focus. Hide it with `transform: translateY(-150%)` inside the header frame, at the content's start margin; never `left: -9999px` (the scripts read that as a margin or reflow failure).
- `lang` and `dir` on `<html>`. An English phrase inside Arabic copy gets `lang="en"`.

## Keyboard (SC 2.1.1, 2.1.2, 2.4.3)

- Tab order follows the visual order in the page's language; no positive `tabindex`; arrows move inside tabs, radios, menus and listboxes; Escape closes; no trap outside an open modal.

## Focus not obscured (SC 2.4.11)

- `scroll-padding-top` (header height plus 8px) under a sticky header, `scroll-padding-bottom` over a bottom bar, nav or cookie banner, and page padding so the last item clears it. A focused element is never fully under a sticky bar, a toast or a chat bubble.

## Dialogs

- Native `<dialog>` with `showModal()` and `aria-labelledby`; focus the first field (the safe button in a destructive confirm); Escape and a visible close button (44px at 390) close it and focus returns to the opener. Never open one on page load.

## Status messages (SC 4.1.3)

- One page level polite live region (`role="status"`), in the HTML from the start; components that announce their own changes (toasts, counters) keep their own. Put text into it when something changes: "Saved", "3 results", an updated total, an item added to the cart.
- `role="alert"` only for errors that block the task. The mechanic's changing values (a fare total, a seat count) go through the live region.

## Size, zoom and spacing

- Reflow (SC 1.4.10): at 320px wide there is no horizontal scroll and nothing is cut off. Data tables, maps and code may scroll inside their own box. `overflow-x: hidden` on the body hides the failure; it does not fix it.
- Zoom (SC 1.4.4): never `maximum-scale=1` or `user-scalable=no`. Sizes in rem, so 200% text works.
- Text spacing (SC 1.4.12): under line height 1.5, paragraph spacing 2em, word spacing 0.16em and letter spacing 0.12em (Arabic too: the joins may look broken, nothing may clip), no text is clipped; use `min-height`, not fixed heights.
- Content on hover or focus (SC 1.4.13): tooltips and popovers close with Escape, can be hovered, and stay until dismissed.

## Pointer (SC 2.5.1, 2.5.3, 2.5.7, 2.5.8)

- Every drag (reorder, slider, map pin, sheet) also works with a single tap (SC 2.5.7); every swipe or pinch has a button too (SC 2.5.1).
- The visible label is part of the accessible name. A button showing "Book" may be named "Book flight RUH to JED", never "Reserve" (SC 2.5.3).
- A target under 24px needs clear space around it, so that a 24px circle centered on it does not intersect another target or another small target's circle (SC 2.5.8).

## Errors and sign in (SC 3.3.1 to 3.3.4, 3.3.7, 3.3.8)

- Errors are named in text, next to the field, with a fix (as in forms).
- Payments, bookings and deletions get a review step, an undo or a confirm; never ask twice in one flow; sign in and one-time codes allow paste; no puzzle without another way in.

## Color and motion

- Color is never the only signal: errors have an icon and text, required fields have `*`, links in text are underlined, chart series have labels.
- Under `prefers-reduced-motion`, keep a still version that still shows the change (an opacity fade of 150 to 200ms or a check mark), not no feedback at all.
- Nothing flashes more than 3 times a second. Nothing plays sound by itself.
