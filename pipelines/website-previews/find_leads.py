# Lead finding for the website-preview pipeline (Composio workbench, instant tools bill the Composio wallet).
import re, json, collections
from concurrent.futures import ThreadPoolExecutor

AREAS = ["Indiranagar", "Koramangala", "HSR Layout", "Jayanagar", "JP Nagar", "Whitefield", "Malleshwaram",
         "Basavanagudi", "BTM Layout", "Banashankari", "Rajajinagar", "Hebbal", "Yelahanka", "Electronic City",
         "Marathahalli", "Bellandur", "Sarjapur Road", "RT Nagar", "Frazer Town", "Kammanahalli"]
NICHES = ["home baker", "homemade cookies", "brownies", "cheesecake", "granola", "pickles", "homemade chocolates",
          "scented candles", "handmade jewellery", "crochet", "resin art", "handloom sarees", "kurtis", "pet treats",
          "cloud kitchen", "pottery", "embroidery", "macrame", "waffles", "momos", "tiramisu", "custom cakes"]
NOT_A_SITE = ['instagram.com', 'facebook.com', 'zomato', 'swiggy', 'linktr', 'wa.me', 'business.site', 'magicpin', 'dotpe']
KNOWN_CHAINS = ['third wave', 'starbucks', 'blue tokai', 'chaayos', 'cafe coffee day', 'glens', 'lazy suzy',
                'corner house', 'theobroma', 'chai point', 'dyu', 'matteo', 'truffles', 'iyengar', 'mtr', 'araku',
                'subko', 'smoor', 'keventers', 'dunkin', 'costa', 'barista', 'marcopolo', 'belgian waffle', 'waffcha']
FM = ("places.id,places.displayName,places.formattedAddress,places.websiteUri,places.nationalPhoneNumber,"
      "places.rating,places.userRatingCount,places.businessStatus,places.googleMapsUri,places.primaryType")
EMAIL_RE = re.compile(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.(?:com|in|co|net|org)\b')


def _maps(q):
    r, e = run_composio_tool('GOOGLE_MAPS_TEXT_SEARCH', {'textQuery': q, 'fieldMask': FM, 'maxResultCount': 20})
    return [] if e else (r.get('data', {}).get('places') or [])


def _norm(n):
    n = re.sub(r'[^a-z0-9 ]', '', n.lower())
    return ' '.join(re.split(r' - | in | at ', n)[0].split()[:2])


def maps_sweep(city='Bengaluru', areas=AREAS, kinds=('cafe', 'bakery cafe'), min_reviews=30, max_reviews=3000):
    """Independent places with no real website. Each query costs ~$0.035."""
    qs = [f'{k} in {a} {city}' for k in kinds for a in areas]
    places = {}
    with ThreadPoolExecutor(6) as ex:
        for ps in ex.map(_maps, qs):
            for p in ps:
                places[p['id']] = p
    cnt = collections.Counter(_norm(p['displayName']['text']) for p in places.values())
    out = []
    for p in places.values():
        site = p.get('websiteUri') or ''
        name = p['displayName']['text']
        if p.get('businessStatus', 'OPERATIONAL') != 'OPERATIONAL': continue
        if site and not any(k in site for k in NOT_A_SITE): continue
        if cnt[_norm(name)] > 1 or any(c in name.lower() for c in KNOWN_CHAINS): continue
        if min_reviews <= (p.get('userRatingCount') or 0) <= max_reviews:
            out.append(p)
    json.dump(out, open('/mnt/files/maps_no_site.json', 'w'))
    return sorted(out, key=lambda p: -(p.get('userRatingCount') or 0))


def _search(q, limit=20):
    r, e = run_composio_tool('FIRECRAWL_SEARCH', {'q': q, 'limit': limit})
    if e: return []
    d = r.get('data', r)
    items = d.get('web') or d.get('data') or []
    if isinstance(items, dict): items = items.get('web', [])
    return [it for it in items if isinstance(it, dict)]


def _ig_hits(q):
    out = []
    for it in _search(q):
        u = it.get('url', '').split('?')[0]
        m = re.match(r'https?://(?:www\.)?instagram\.com/([A-Za-z0-9._]+)/?$', u)
        if not m or m.group(1) in ('p', 'reel', 'explore', 'reels'): continue
        text = f"{it.get('title', '')} {it.get('description', '')} {(it.get('markdown') or '')[:1500]}"
        emails = [x.lower() for x in EMAIL_RE.findall(text)]
        if emails:
            out.append({'handle': m.group(1), 'title': it.get('title', ''), 'email': emails[0], 'bio': text[:300]})
    return out


def cafe_dm_list(places, min_reviews=200, limit=40, exclude_names=()):
    """WhatsApp outreach list for cafes with a phone number but no website. The owner sends these by hand.
    exclude_names: cafes found to own a domain (e.g. a non-gmail email on their own domain)."""
    from urllib.parse import quote
    rows = []
    for p in places:
        text = (p.get('nationalPhoneNumber') or '').strip()
        if not text or (p.get('userRatingCount') or 0) < min_reviews:
            continue
        # Maps formats Indian mobiles as "0XXXXX XXXXX" (6+5) and landlines with an STD code,
        # e.g. "080 4736 0546" for Bengaluru. Landlines can't get WhatsApp, so keep mobiles only.
        m = re.fullmatch(r'0?([6-9]\d{4})\s?(\d{5})', text)
        if not m:
            continue
        phone = m.group(1) + m.group(2)
        name = re.split(r' - | \| ', p['displayName']['text'])[0]
        if any(x.lower() in name.lower() for x in exclude_names):
            continue
        msg = (f"Hi {name} team! I'm Susshal from Vision Flow, a small web studio in Bengaluru. I noticed you don't "
               f"have a website yet, so I'd love to make you a free preview of one: menu, photos, Google Maps and "
               f"WhatsApp ordering. If you like it, it's ₹12,000 + ₹800/month, and you pay only after you approve it. "
               f"Shall I send the preview?")
        rows.append({'name': name, 'phone': '+91 ' + phone, 'reviews': p.get('userRatingCount'),
                     'address': p.get('formattedAddress', ''), 'maps': p.get('googleMapsUri', ''),
                     'whatsapp': f'https://wa.me/91{phone}?text={quote(msg)}'})
    return sorted(rows, key=lambda r: -(r['reviews'] or 0))[:limit]


def instagram_email_sweep(city='bangalore', niches=NICHES):
    """Instagram-only brands whose bio shows an email. Review the output by hand before using it."""
    qs = [f'site:instagram.com {city} {n} "@gmail.com"' for n in niches]
    found = {}
    with ThreadPoolExecutor(8) as ex:
        for hits in ex.map(_ig_hits, qs):
            for h in hits:
                found.setdefault(h['handle'], h)
    json.dump(found, open('/mnt/files/ig_brands.json', 'w'))
    return found
