# Meta Ad Library keyword sweep (Composio workbench). Needs the Firecrawl instant tool (Composio wallet).
import re
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import quote

ADV_RE = re.compile(r'\[([^\]]{2,60})\]\((https://www\.facebook\.com/[^)]+)\)\s*\n+\*\*Sponsored\*\*')


def adlib_url(q, exact=False):
    st = 'keyword_exact_phrase' if exact else 'keyword_unordered'
    return ('https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=IN'
            f'&q={quote(q)}&search_type={st}&media_type=all')


def scrape(url, wait=6000):
    r, e = run_composio_tool('FIRECRAWL_SCRAPE', {'url': url, 'formats': ['markdown'], 'waitFor': wait})
    if e:
        return '', e
    d = r.get('data', {})
    md = d.get('markdown') or d.get('data', {}).get('markdown') or ''
    return md, None


def advertisers_for(keyword):
    md, e = scrape(adlib_url(keyword))
    counts = {}
    for name, page in ADV_RE.findall(md):
        counts.setdefault((name.strip(), page), 0)
        counts[(name.strip(), page)] += 1
    return keyword, counts, e


def sweep(keywords, workers=5):
    """Returns {(advertiser, fb_page): ads_seen} merged across keywords."""
    total = {}
    with ThreadPoolExecutor(workers) as ex:
        for kw, counts, e in ex.map(advertisers_for, keywords):
            for k, v in counts.items():
                total[k] = total.get(k, 0) + v
    return dict(sorted(total.items(), key=lambda x: -x[1]))


def shopify_products(domain):
    import requests
    r = requests.get(f'https://{domain}/products.json?limit=50', timeout=20)
    return [{'title': p['title'], 'handle': p['handle'],
             'image': (p.get('images') or [{}])[0].get('src')} for p in r.json().get('products', [])]
