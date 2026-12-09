# Needs playbook: understand the business before building anything

Vision Flow's job is to spot what a business is struggling with and fix it. A website or a video is only one way to do that. Before any preview, video or pitch is made, write a short **needs brief** for that business. Base it on what they post publicly (bio, highlights, recent posts, Google reviews, Maps listing). Never guess or invent facts about them.

## The needs brief (one per lead, stored in `brands.json`, not in git)

| Field | What goes in it | Example |
|---|---|---|
| `problem` | One sentence about a problem you can actually see on their profile. Leave it empty if you can't see one: no guessing. | "Orders come in through DMs, and the menu only lives in a story highlight." |
| `needs` | 3–4 features that fix it, picked from the niche list below. Each is `[icon, text]`; icon is one of `wa`, `pin`, `menu`, `cam`, `cal`, `box`, `form`, `star`. | `[["form","Custom cake enquiry form"],["cal","Pick your delivery date"],["wa","Confirm on WhatsApp"]]` |
| `fix` | One line for the preview's hero text, describing what the site does for *them*. | "Take custom cake orders with the date, flavour and message in one go, no DM back-and-forth." |
| `auto` | Optional. The one Care-plan automation (list below) that fits a problem you can see, as its id. Leave it empty if nothing visible calls for one. | `"reviews"` |
| `not_us` | Anything they need that a website won't fix. Mention it to the owner, and to the business if it's useful advice. | "Google listing has no photos; adding 10 would help more than anything." |

If what they need isn't a website (they already have a good one, or their real gap is photos, Google reviews or a booking tool), say so in the report and pitch the thing that helps, or skip them.

## Care plan: automations we sell with the website (owner, 9 Dec 2026)

Websites are a one-time sale. The Care plan adds a small monthly fee for keeping the business running smoothly online, built on free tools (WhatsApp Business app, Google Business Profile, Google Sheets with Apps Script). No GoHighLevel or paid APIs until we have about 10 paying Care clients.

- **Care, ₹1,000/month:** site updates (menu, prices, hours, photos), plus **one** automation below set up and kept running.
- **Care Plus, ₹2,000/month:** site updates, up to **three** automations, and a short monthly summary on WhatsApp (enquiries, new reviews, what changed).
- Setup is included in the first month. No lock-in: cancel any time. The website itself still has no monthly fee; Care is optional.

| id | Automation | What we set up | Look for this on their profile |
|---|---|---|---|
| `reviews` | Google review kit | Short review link, a QR card for the counter, a WhatsApp message staff send after a visit or order, and reply drafts for new reviews each month | Far fewer reviews than nearby rivals, or reviews (especially 1★) left without a reply |
| `wa_business` | WhatsApp Business setup | Greeting and away message with the hours, quick replies for price, menu and location, a catalogue | "DM for price", orders and questions handled one chat at a time |
| `enquiry_log` | Never lose an enquiry | The site's order or booking builder also writes each enquiry to a Google Sheet and emails the owner, with a monthly count | Custom orders, bookings or bulk enquiries through DMs or calls |
| `gbp` | Google profile upkeep | Hours kept right, new photos, a weekly post, menu or services kept current | Listing with few photos, missing or wrong hours, no posts |

Rules:
- Pick an automation only from something visible on their profile, like the rest of the brief. No generic upsell.
- Don't sell what we can't run for free. Missed-call SMS, appointment reminders and WhatsApp API broadcasts need paid numbers or APIs, so they're not offered yet.
- **Clinics (NMC):** no `reviews` automation (no asking patients for reviews or testimonials). `gbp` and `enquiry_log` are fine.

## Niche notes (keep adding as we learn)

Each row: what to look for on their profile → what we build.

| Niche (`cat`) | Problems to look for | What to build (`needs`) |
|---|---|---|
| **cafe** | Menu only as a photo on Zomato or in highlights; hours missing or out of date on Maps; "DM for reservations"; no event info | Menu page that's easy to update · hours and directions · table booking or WhatsApp booking · events or specials board. Care: `reviews` or `gbp` |
| **cake** | Custom orders handled in long DM threads; "book 3 days in advance" buried in the bio; no price guide | Custom-cake enquiry form (date, flavour, size, message) · lead-time and price guide · gallery by occasion · WhatsApp confirm |
| **dessert** | Weekend-only pre-orders announced in stories; drops sell out with no waitlist | Pre-order form with a cut-off · "this week's menu" section · WhatsApp order button · notify-me list |
| **choc** | Festive hampers only as posts; corporate gifting enquiries through DMs | Hamper catalogue · bulk/corporate enquiry form · gift message option |
| **meal** (cloud kitchen) | Daily menu posted as a story; subscriptions handled by hand | Today's menu · weekly/monthly meal plans · delivery areas · WhatsApp order |
| **snack** (waffles, momos) | Long menu in highlights; party orders through DMs | Full menu with photos · party-order form · location and hours |
| **pickle** | Ships pan-India but checkout is "DM to order"; no shipping info | Simple product catalogue with sizes · shipping and delivery-time info · WhatsApp or UPI checkout |
| **crochet / resin / craft** | Custom orders with no brief; long wait times not stated; prices only in DMs | Custom-order form with reference photos · made-to-order timeline · price-from guide · gallery |
| **ethnic** (sarees, kurtis) | "DM for price"; video-call shopping arranged by hand | Catalogue with prices · book a video-call slot · size guide · WhatsApp |
| **jewel** | "DM for price"; store location hard to find | Catalogue · store location and hours · WhatsApp enquiry |
| **candle** | Wholesale and festive orders through DMs | Shop with scents · wholesale enquiry form · festive collection |
| **pet** | Ingredient questions answered one DM at a time | Product pages with ingredients · treat boxes · WhatsApp order |
| **gym** (independent gyms, studios) | No website on the Maps listing, so plans, prices and timings are only available by phone; "DM for fees"; trial visits arranged by calling | Plans and prices · book a trial visit · timings · trainers · join on WhatsApp. Care: `enquiry_log` (trial bookings) or `reviews` |
| **dental / physio** (clinics, doctors) | No website on the Maps listing; booking only by phone; services and doctor details not online | Doctor and qualifications · services list · timings · appointment request form · directions. **NMC rules:** information only. No patient testimonials or reviews on the site, no before/after photos, no outcome or "best/painless" claims, no discounts. Pitch to the doctor as admin help (fewer booking calls), not as marketing. |
| **D2C video brands** | Same ad creative running for weeks; only static ads; no UGC-style video | Fresh AI UGC-style ads to test (video pipeline), still frame first |

## Learning loop (templates must keep improving)

- Every sent preview records its `style`, `cat` and the `needs` used in `state.json`. `metrics_by_style()` and `metrics_by_cat()` in `send.py` show reply rates.
- **Every 50 pitches**, review: which styles and niches get replies, and what did people ask about when they replied? Retire the worst style, add a new one, and update the niche rows above with what you learned. Note the change at the bottom of this file.
- When a reply asks for something we didn't show (online payment, booking, Hindi/Kannada text), add it to that niche's row.
- New design references from the owner go into new `STYLES` in `website-previews/template_v2.py`.

## Change log
- 3 Dec 2026: playbook created; template v2 with 5 styles (wash, bake, verdure, sunny, espresso).
- 3 Dec 2026: Instagram DM channel added. First batch: 10 brands (cakes, desserts, resin, crochet). The most common problem was orders and enquiries arriving by DM or WhatsApp with no menu, prices or form to fill in first.
- 3 Dec 2026: gyms and clinics added (Google Maps search via SerpApi). New styles `iron`/`volt` (gym) and `calm`/`linen` (clinic), free Pexels photos instead of AI images. First batch: 6 gyms and 6 clinics with 100–1,350 Maps reviews and no website on the listing.
- **3 Dec 2026 (later):** Added two clinic templates from the owner's dental references: `clinic_blue.py` (big headline, blue photo panel, numbered cards) and `clinic_bright.py` (navy/blue, appointment-request bar). Both NMC-safe: the references' patient counts, star ratings and satisfaction/success percentages are replaced with plain facts. First batch: 10 clinics (Fresh Breath, Bangalore Dental Clinic, 8 more). Track replies by template.
- **4 Dec 2026:** Owner rule: no static websites. Added `website-previews/life.py`, a shared motion and interaction layer: word-by-word headline, hero zoom and parallax, scroll reveals, tilt cards, magnetic buttons, floating tags, a turning badge, a marquee, count-ups, a hide-on-scroll nav, live open/closed hours, and a toast for demo actions. `template_v2` gained a working "order in ten seconds" builder (pick items, add a date, see the WhatsApp message being typed, send) plus real links and a mobile layout. `clinic_blue` and `clinic_bright` use the same layer. Email screenshots stay still because Playwright sets `navigator.webdriver`. `inline_images()` makes a single HTML file that can be shared as a live link. Also on 4 Dec: 13 of the 16 queued leads were skipped for being under 2k followers (or already having a site), so we need fresh leads that meet the target.
- **8 Dec 2026:** Owner price change: Starter site ₹8,000 to ₹13,000, Business site ₹15,000 to ₹30,000 (quote within the range by scope). Updated vision-flow.me (price card and estimator), the cold email and WhatsApp copy. Deals already quoted keep their price.
- **9 Dec 2026:** Added the Care plan (₹1,000/month for one automation, ₹2,000/month for up to three, setup included, no lock-in): Google review kit, WhatsApp Business setup, enquiry log to Google Sheets, Google profile upkeep. Built on free tools, no GoHighLevel yet. New optional brief field `auto`; when set, the first email adds one line offering it.
