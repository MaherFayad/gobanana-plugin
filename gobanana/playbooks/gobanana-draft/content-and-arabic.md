Reference, load on demand: writing copy and Arabic words, or turning real data from logs and tools into content.

# Content and Arabic

Every screen, in its one language: where real content comes from, and the Arabic copy rules for when the user asked for Arabic. The code for numbers, plurals and bidi is in playbook `gobanana-draft/arabic-rtl-details`.

## Real content

- Use the product's real names, prices, routes, dates, labels and copy from `design/gobanana/CONTEXT.md`, the repo (copy files, existing screens, i18n files) and the user's words.
- Never lorem ipsum, grey bars standing in for text, "Item 1", "User name", or a letter in a circle for an icon.
- A fact you do not have becomes sample data in the product's own kind of content, labelled as sample. Never invent customers, prices or capabilities as fact. No real looking VAT numbers or ZATCA QR codes.
- Every kind of work shows its own preview: a post its image and caption, a document its page, a flight its route and times.

## Real data from logs and tools

When the user hands real data (session logs, git output, JSON, a database export, "the same real data"), turn it into the product's content once, before any layout, and build every screen from that.
- Each record becomes the product's own noun with one plain sentence in the page's language: "Launch post waits for your approval" / «منشور الإطلاق بانتظار موافقتك», never the line it came from.
- Times become relative or local ("12 minutes ago", «قبل 12 دقيقة»), counts become the number the user decides on.
- IDs, hashes, file names and branch names stay quiet secondary metadata in mono, or go.
- Never shell commands, flags, file paths, commit hashes or raw log lines as copy. A log the user wants to read sits in its own labelled panel, a `<pre data-log>` with a heading.
- Untranslated English sentences never sit on the Arabic page; a brand or product name stays Latin inside `<bdi>`.

## Arabic (only when the user asked for it)

- Modern Standard Arabic, written for the Gulf (GCC conventions), never word for word from English. No English idioms carried over word for word: "below the fold" is never "تحت الطي"; say what is meant ("أسفل الصفحة").
- Never dialect, whatever language the user chats in: عشان، مستني، دلوقتي، كده، مش، الحين، ايش، ليش. Write لأن، بانتظار، الآن، هكذا، ليس، لماذا. gb-measure and the plugin hooks fail these (`ar-register`).
- Never English spelled in Arabic letters (كونسبت، ديزاين، تاسك، ريفيو): use المفهوم، التصميم، المهمة، المراجعة (`ar-loanword`).
- Labels as nouns: الدفع, not ادفع الآن. الحجز, not احجز الآن.
- No diacritics anywhere, and never in status copy.
- Western digits (0 to 9) for prices, dates, times and counts, set in the Arabic face on an Arabic page or artboard, never a Latin face.
- Latin codes stay Latin: RUH, JED, SAR, SV.
- Arabic body line height 1.5 to 1.7 in `tokens.fonts.arabic`; Arabic headings in `tokens.fonts.arabicDisplay`, loaded in the hero's display weights (a light hero: 300 or 400, not only 700).
- Counts use the six Arabic plural forms (in arabic-rtl-details), never a fixed suffix.
- **Number and noun agree, and the noun is never dropped after a number.** 1: the noun then واحد (مخرج واحد، مهمة واحدة); 2: the dual (مخرجان، مهمتان); 3 to 10: the plural (6 مخرجات، 3 مهام); 11 to 99: the singular with a bare alif for a masculine noun (12 مخرجا، 15 مهمة); 100 and up: the singular (100 مخرج). An adjective follows the counted noun and agrees with it.

| Write | Never | Why |
| --- | --- | --- |
| 6 مخرجات أخرى معتمدة اليوم | 6 أخرى معتمدة اليوم | the counted noun after the number |
| ومخرج آخر | ومخرج واحد أخرى | آخر for a masculine singular, أخرى for a feminine or a plural of things |
| 3 مهام بانتظارك | 3 مهمة بانتظارك | 3 to 10 take the plural |
| 14 مخرجا بانتظار مراجعتك | 14 مخرجات بانتظار مراجعتك | 11 to 99 take the singular, a bare alif, no tanween mark |
- Banned in Arabic copy (the GoBanana Arabic cookbook): تم plus a noun, قم بـ، يرجى، بنجاح، الخاص بك (use a suffix: حسابك), and نحن verbs (اخترنا، أرسلنا). Make the thing the subject or go nominal: كل التغييرات محفوظة، وصل طلبك.
- A word that reads two ways without diacritics gets swapped, never marked: مولد (born or generated), حفظت، سيحذف، أقدم. Diacritic free passives misread: recast with the thing or the action as the subject.
- و joins straight onto a Latin name: Claude وChatGPT. `Intl.ListFormat('ar')` does this for lists.

## Language

- ONE language: the one the intake confirmed, English by default; an Arabic market alone does not make the page Arabic. Two only when the user asked; then every visible string in both, in one dictionary.
- RTL-safe code either way; mirror and do not mirror: the icon list in arabic-rtl-details.

## Icons and images

- The project's icon set, or inline SVG from an open set (Lucide).
- A missing picture follows the ladder of playbook `gobanana-draft/pictures`. Never a reference image (except on a page made of references, playbook `gobanana-draft/output-targets`), a broken path or a small grey box.
- A ticket, boarding pass or payment code is a designed placeholder labelled as sample: dark on its own white card even in a dark theme (`color-scheme: only light`), a 4 module quiet zone, the booking ref as text under it.

## Microcopy in the page's language

The noun rule covers labels, buttons, tabs, menu items, headings and column heads; errors, hints and empty or success text are full MSA sentences.

- **Buttons name the exact action.** English starts with a verb. Arabic uses the verbal noun plus its object. Never a generic word on its own.
- **Sentences avoid addressing a gender.** Prefer nominal or impersonal forms: تعذر، لا توجد، يتكون، محفوظ. Let the button label carry the fix.
- **Errors, empty, loading, success:** what happened and the way out; no codes, blame or jokes (examples in the table).
- **Confirm:** the title names the action and the object, the body says what will happen, the buttons repeat the action. Never Yes and No, or OK and Cancel.
- **Counts:** "Bookings: 3" / "الحجوزات: 3" avoids the plural forms; inside a sentence use all six.

| Element | English | Arabic | Never |
| --- | --- | --- | --- |
| Submit an order | Place order | إتمام الطلب | Submit, إرسال |
| Save | Save changes | حفظ التغييرات | OK, موافق |
| Book | Book flight | حجز الرحلة | احجز الآن |
| Retry | Try again | إعادة المحاولة | حاول مرة أخرى |
| Confirm title | Delete this project? | حذف المشروع؟ | Are you sure? / هل أنت متأكد؟ |
| Confirm body | "Marketing Q4" and its 12 files will be deleted. This can't be undone. | يحذف هذا الإجراء مشروع «تسويق الربع الرابع» و12 ملفا فيه نهائيا، ولا يمكن التراجع عنه. | |
| Confirm buttons | Delete project / Cancel | حذف المشروع / إلغاء | Yes / No, نعم / لا |
| Empty, first use | No bookings yet. Your trips will show here. [New booking] | لا توجد حجوزات بعد. ستظهر رحلاتك هنا. [حجز جديد] | Nothing here |
| No results | No flights match "RUH to AHB, Friday". [Show all times] | لا توجد رحلات تطابق «RUH إلى AHB، الجمعة». [عرض كل الأوقات] | No results |
| Loading | Finding flights | جار البحث عن الرحلات | Loading..., jokes |
| Field error | Enter a mobile number with 10 digits, like 05X XXX XXXX | يتكون رقم الجوال من 10 أرقام ويبدأ بالرقم 05 | Invalid input, خطأ |
| System error | We couldn't load your bookings. [Try again] | تعذر تحميل الحجوزات. [إعادة المحاولة] | Error 500 |
| Success | Booking confirmed. Ticket sent to sara@example.com | الحجز مؤكد، والتذكرة في طريقها إلى sara@example.com (the email in `<bdi>`) | Success! |
| Optional field | Phone (optional) | الجوال (اختياري) | |
| Step | Step 2 of 4 | الخطوة 2 من 4 | |

Source: szilu/ux-designer-skill (MIT), reference 09. The Arabic is GoBanana's.
