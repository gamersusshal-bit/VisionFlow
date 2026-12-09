# Website-preview outreach pipeline

**Goal:** small businesses with no website get a homepage mockup built for them, emailed 10 a day.

## 1. Find leads (Composio workbench; needs Composio wallet credit)
```python
load('website-previews/find_leads.py')
cafes = maps_sweep(city='Bengaluru', areas=AREAS)        # ~$0.035 per search
ig = instagram_email_sweep(city='bangalore', niches=NICHES)
```
- **Google Maps:** find places with no website, or whose only "website" is Instagram, Zomato, Linktree and so on. Drop chains (same name in several places, or on the known-chains list). Keep places with 30–3000 reviews. Finding emails for cafes rarely works; use their phone numbers for WhatsApp instead.
- **Instagram:** search `site:instagram.com <city> <niche> "@gmail.com"` and keep profile URLs whose snippet contains an email. Then **review the results by hand**. Drop influencers, vloggers, franchises, other cities, and emails that don't match the brand.

## 2. Understand the business, then write copy (needs brief)
Open their profile or listing and read the bio, highlights, recent posts and reviews. Then add an entry to `brands.json` (workbench `/mnt/files/wp/brands.json`):
`{name, cat, tag, items[3], area, cta, email, handle, slug, problem, needs, fix, not_us}`
- `tag`, `items` and `area` come from **their own bio**: no invented prices, reviews or claims.
- `problem`, `needs`, `fix`, `not_us` make up the **needs brief**: see [`../NEEDS.md`](../NEEDS.md) for what to look for in each niche. The preview's feature row and hero line, and the email's middle paragraph, are built from it. Leave `problem` empty rather than guess.
- If their real gap isn't a website, note it in `not_us` and tell the owner instead of pitching.
- `cat` is one of: cake, dessert, choc, crochet, resin, ethnic, pet, pickle, candle, jewel, meal, craft, snack, cafe.

## 3. Category photos (Higgsfield MCP, one-time)
14 `seedream_5_5` 16:9 images at 1.5 credits each, reused across brands. The prompts and job ids are in `category_images.md`. Download them to `/mnt/files/wp/img/<cat>.jpg` with `fetch_category_images()` in `template.py`. Submit at most 4 Higgsfield jobs at a time.

## 4. Render
```python
load('website-previews/template.py'); load('website-previews/template_v2.py'); write_all_html_v2()   # v1: write_all_html()
ensure_playwright_background()   # first time only, then poll the log
subprocess.Popen('cd /mnt/files/wp && python render.py > r.log 2>&1; echo FIN >> r.log', shell=True)
```
`template.py` writes `render.py` to `/mnt/files/wp/`. It takes about 5s per brand. Always run it in the background, because the client times out after 60s.

## 5. Daily run (10:35 IST scheduled task, "Website preview outreach")
```python
load('website-previews/send.py')
check_replies()                 # marks replied / bounced / "no" -> opt-out; report real replies to the owner
run_followups('2026-12-06')     # day-4 nudge, day-10 final note, sent in the same thread
run_daily('2026-12-06', 10)     # first emails to the next 10 queued leads
metrics()                       # queued / sent / replied / bounced / optout / follow-ups
metrics_by_style(); metrics_by_cat()   # learning loop: review every 50 pitches (NEEDS.md)
```

## Email
Subject: `A website idea for {name}`. The body:
- says where we found them and that they don't have a website
- notes the preview is a concept with placeholder photos
- explains the benefit: found on Google, everything in one place, WhatsApp ordering
- **price**: as on vision-flow.me: Starter site ₹8,000 to ₹13,000, Business site ₹15,000 to ₹30,000, no GST, no monthly fee; 50% advance, 50% on delivery
- **Care plan line** (only when the brief sets `auto`, see NEEDS.md): one sentence offering that automation for ₹1,000 a month, setup included, stop any time
- **one clear yes**: "Reply YES and I'll start"
- opt-out line and portfolio link

## Cafes: DM instead of email
Cafes rarely publish an email. `cafe_dm_list()` in `find_leads.py` builds a list for the owner to send by hand: name, phone, a WhatsApp link with the message pre-filled, and the Maps link.

## Instagram DMs (Instagram-only brands with no email)
Composio's own search tool was retired on 3 Dec 2026. Use GetAnyAPI on the Composio instant account instead:
- `GETANYAPI_INSTAGRAM_SEARCH` (about $0.0013 per search, `type: user`, e.g. "bangalore custom cakes")
- `GETANYAPI_GET_INSTAGRAM_PROFILE` (about $0.0004 per profile: bio, followers, bio links)

Both need `max_cost_usd` and an `idempotency_key`. Keep profiles with 2k+ followers, not private, and no real website in the bio links (Linktree, wa.me and forms don't count as a website). Write the needs brief from the bio (NEEDS.md), render with `page_v2`, and give the owner the list. The list stays local in `visionflow-brand/leads/instagram-dm-list.csv`, never in git. The owner sends the DMs by hand from @visionflow.blr, about 10 a day.
