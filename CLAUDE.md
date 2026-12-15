# Vision Flow

This repo is the public agency site (GitHub Pages: `index.html`, `work/`, live at https://vision-flow.me/ via a CNAME file on main; the old github.io URL redirects there). The outreach pipelines live in `pipelines/`; read `pipelines/README.md` before running one.

## How we work (owner's standing principle, 3 Dec 2026)
- **The goal is to help businesses, not just to sell.** For every business and every new niche, first understand what they're struggling with, then build what fixes it, in whatever way we can. Sometimes that's a website, sometimes a video, sometimes plain advice (better Google photos, a booking tool) even when there's nothing for us to sell.
- **No generic pitches.** Every lead gets a needs brief (`problem`, `needs`, `fix`, `not_us`) based on their public profile, written before the preview or email. Follow `pipelines/NEEDS.md`. If no real problem is visible, don't make one up: use the default copy, or skip the lead.
- **No static websites (owner, 4 Dec 2026).** Every site and preview we make must feel alive, like vision-flow.me and our portfolio: motion on scroll, hover and tilt, a moving hero, and at least one real interaction that fits the business (an order or appointment builder that types out a WhatsApp message, live open/closed hours, an FAQ that opens smoothly). Build it with `pipelines/website-previews/life.py` (`add_life`); all templates already call it. Screenshots for emails switch to a still frame automatically.
- **Templates are never finished.** Track reply rates by style and niche (`metrics_by_style()`, `metrics_by_cat()`), review every 50 pitches, retire what doesn't work, and add new styles from the owner's references. Record what changed in the NEEDS.md change log.

## Strategy (approved 2 Dec 2026)
- **Websites are the way in, videos are the upsell.** Website pitches cost almost nothing. Video pitches start with a cheap still frame, and the full video is made only for brands that reply YES.
- **Pricing (India):**
  - Website (owner, 15 Dec 2026): fixed ₹12,000 one-time for gym and preschool sites; bigger sites from ₹15,000, quoted by scope. No GST, no monthly fee for the site. 50% advance, 50% after the client approves the live site. Deals already quoted keep their price (Momo And More ₹5,000, SS Home Bake ₹6,000).
  - Enquiry desk (owner, 15 Dec 2026; replaces the ₹1,000/₹2,000 Care plan for new clients), optional: ₹2,000/month. Pays for monthly work: site changes within 48 hours, Google Business Profile upkeep, a weekly check for unanswered enquiries, follow-up messages written for the client, a monthly report on WhatsApp. Leads are stored in Zoho Bigin in the client's name; Bigin Express (2 users) is included in the ₹2,000 and paid to Zoho monthly. No lock-in. Founding clients (first three): price locked for 12 months. Full terms and the call playbook: owner's `visionflow-brand/planning/`.
  - Video: trial ₹2,999; monthly pack of 4 for ₹14,999.
  - US video: $200 per video, $650 for 4.
- **Weekly budget cap:** ₹1,000 of Higgsfield credits (~150) + $5 on the Composio wallet. Check the balance before spending and stop at the cap.
- **AI UGC videos on hold (owner, 15 Dec 2026):** removed from vision-flow.me and not pitched until the owner restarts them. Don't run the video-ads pipeline or spend Higgsfield credits on new pitches.
- **Focus (planning session, 15 Dec 2026):** one offer (website + optional enquiry desk), two niches (independent gyms and preschools in Bengaluru with good Google reviews and no website or an old one), sold by phone then a 10-minute WhatsApp video demo, then a day-2 and day-5 follow-up.
- **Who to target:**
  - Video: brands with 5–30 active Meta ads, products ₹500+, their own store site.
  - Website: Instagram brands with 2k+ followers, or cafes with 200+ Google reviews. Skip hobby accounts.
- **Channels** (track positive replies per 100 for each channel separately):
  - Email for D2C brands that list one.
  - Instagram DM from @visionflow.blr for Instagram-only brands with no email (2k+ followers, no website). The owner sends these by hand, about 10 a day, with the preview attached. No DM automation.
  - WhatsApp for cafes (by hand).
  - Walk-ins: cafes and weekend flea markets in Bengaluru, with the printed card (`visionflow-brand/print/walkin-card.pdf`).
- **Every email** gets a day-4 nudge and a day-10 final note unless the lead replied, bounced or opted out.
- **Change-course rule:** if 100 website pitches bring fewer than 3 positive replies, change the offer, not the volume.

## Standing rules for outreach
- Public contacts only: visionflow.in@gmail.com (the sending Gmail), +91 7383933606, Instagram @visionflow.blr. Never put the owner's personal account email in code, emails or requests.
- Label AI work honestly. Videos say "AI-generated spec sample" and are watermarked. Website previews say "concept preview, images are placeholders".
- No fake testimonials or reviews, and no health or skin claims.
- Every cold email offers a "reply no and I won't email again" opt-out. Never email anyone who said no.
- Quality check before sending: the owner watches each video, or it gets checked with Higgsfield video analysis. Spot-check website previews.
- Lead lists, business emails and brand mockups stay **out of this public repo**. They live in the Composio workbench (`/mnt/files/...`) and in the owner's local `visionflow-brand/leads/` folder.
