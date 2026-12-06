Reference, load on demand: the screen is a dashboard, analytics view, queue or inbox.

# Dashboards, inboxes and settings: the parts

Read for a dashboard, inbox, notification list or settings screen: the parts they carry, on top of playbook `gobanana-draft/work-screens`. Where the two differ, work-screens wins. gb-measure FAILs `colour-only-status` on a status told by colour alone; Finished screens also run `--data worst`.

## Dashboard

- **Order follows the questions:** the one question's block first and biggest, then the next questions.
- **KPI definition:** a label may carry an info tip with the definition; the change is never color alone (sign, arrow or words).
- **One filter bar** for the page, sticky: time presets (Today, 7 days, 30 days, 90 days, Year to date, Custom: اليوم، آخر 7 أيام، آخر 30 يوما، آخر 90 يوما، منذ بداية السنة، نطاق مخصص), segment filters, removable chips. Every widget obeys it. The date range lives at page level or on each card, never both.
- **Freshness:** "Last updated 09:14" with Refresh; under an hour the relative form "Last updated 5 min ago" ("آخر تحديث قبل 5 دقائق", from `Intl.RelativeTimeFormat`: 1 gives قبل دقيقة واحدة, 2 gives قبل دقيقتين, 11 gives قبل 11 دقيقة) Live data refreshes every 15 to 60s and never shifts under a hovering or reading user: pause, or show "New data, refresh".

## Charts: what work-screens does not cover

- No 3D, no dual y axes; more than 3 series become small multiples.
- **Color:** series colors only from the tokens; adjacent marks 3:1 apart (SC 1.4.11) and told apart without color (direct labels, markers, dashes). Tokens short of hues: one series in the accent, the rest in neutrals.
- **RTL:** `dir="ltr"` on the plot only, so time runs left to right. Title, legend, tooltip and axis words stay Arabic, with Western digits from playbook `gobanana-draft/arabic-rtl-details`.
- **Tooltip:** exact value, date and comparison, on hover and on tap.
- **Access:** each chart in a `<figure>` with a one sentence summary of the trend and the peak (caption or `aria-label`) and a "View as table" toggle.

## Inbox and notification list

- Group by time: Today, Yesterday, This week, Older (اليوم، أمس، هذا الأسبوع، قبل ذلك).
- Unread: bold plus a dot plus screen reader text, never tint alone. Tabs (All, Unread, Mentions) with counts.
- Group repeats into one item: "4 new comments on booking RUH-2041 from Sara, Ali and 2 others" (one ICU message; in Arabic `{others, plural, one {وشخص آخر} two {وشخصين آخرين} few {و# أشخاص آخرين} many {و# شخصا آخر} other {و# شخص آخر}}`, names joined with `Intl.ListFormat('ar')`).
- Each item: who, the object, a one line preview, relative time, a menu; the whole item opens the object. "Mark all as read" at the top. Badges 1 to 99, then "99+". Promotions never look like alerts.

## Settings

- Common options first, the rest under "Advanced"; the save model is in work-screens.
- Notifications: a grid of categories by channel (in-app, push, email, SMS or WhatsApp) with sensible defaults (marketing off), a digest choice (daily, weekly), quiet hours, and one "Pause all".
- Push permission, privacy, consent, subscription and cancel rows follow playbook `gobanana-draft/no-dark-patterns` (ask in context, wait 30 days after "Not now").
