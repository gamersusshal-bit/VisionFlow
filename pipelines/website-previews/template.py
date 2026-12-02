# Homepage-mockup template + renderer setup for the website-preview pipeline (Composio workbench).
import os, io, json, re, requests

WP = '/mnt/files/wp'
# cat: (background, ink, accent, heading font, body font)
THEMES = {
    'cake': ('#fbf3ee', '#3b2420', '#c9776b', 'Playfair Display', 'DM Sans'),
    'dessert': ('#f7efe6', '#2d1d14', '#a8643a', 'Fraunces', 'Inter'),
    'choc': ('#1e1411', '#f5e9df', '#c8975a', 'Cormorant Garamond', 'Inter'),
    'crochet': ('#fdf4f6', '#3a2b3f', '#d97a9b', 'Fredoka', 'Nunito'),
    'resin': ('#f2f7f8', '#16323a', '#2c9aa8', 'Cormorant Garamond', 'Inter'),
    'ethnic': ('#fbf5ec', '#3a1418', '#9e2a3a', 'Cormorant Garamond', 'Lato'),
    'pet': ('#fff8ec', '#2e2a1f', '#e08a2b', 'Fredoka', 'Nunito'),
    'pickle': ('#fff6e8', '#3b1c0c', '#c4401c', 'Yeseva One', 'Lato'),
    'candle': ('#f6f0e8', '#2f2620', '#b9824a', 'Cormorant Garamond', 'Inter'),
    'jewel': ('#f7f5f2', '#1f1f22', '#8a7a63', 'Cormorant Garamond', 'Inter'),
    'meal': ('#fbf8ef', '#1f2a17', '#4f7a2c', 'Yeseva One', 'Lato'),
    'craft': ('#f6f2ea', '#2b2a25', '#b06a3b', 'Fraunces', 'Inter'),
    'snack': ('#fff4e0', '#2a1a0a', '#e2582b', 'Fredoka', 'Nunito'),
    'cafe': ('#f3eee7', '#22201c', '#7a5a3a', 'Fraunces', 'Inter'),
}
IMGS = {  # see category_images.md
    'dessert': 'ee116543-72a3-406e-8af3-938054a6fdf1_230927', 'choc': '663e0e28-b3e2-47f6-9d05-7d5d2d364cd3_230927',
    'pickle': 'b0ba49db-d553-49e6-8669-9b18c2ba2a93_230927', 'jewel': '3f627858-1bc6-4c64-af24-cb0fe5200520_230927',
    'cake': '7c7b6677-f675-452c-968a-4b6621b3d2e8_231033', 'crochet': 'a9ce22d1-db5e-4a48-b7d5-ea2e373150c0_231034',
    'resin': 'a3823a17-ae54-4499-97b6-6dd4d2e83a2c_231034', 'ethnic': '491759b4-eddc-4cf2-aeb7-7b4afbc87d1e_231034',
    'pet': '7d6028f1-5b98-4ae4-8b1f-b77b5580ad2c_231119', 'candle': '0cf9e896-1d25-4002-84eb-fd23286d5017_231118',
    'meal': 'f1d17f21-b19a-4af9-88d9-25db1aa8eed2_231119', 'craft': '726f2cfd-a4f1-4e3b-b6fa-f395782d2b11_231118',
    'cafe': 'feb46b38-f157-49a5-b32f-8ccd0924f7c0_231158', 'snack': '2b03f02e-b314-45b2-baaf-95529a397ba3_231158',
}
# The account-specific CDN base is kept out of this public repo, in the workbench:
# /mnt/files/wp/cdn_base.txt holds 'https://<cloudfront host>/<higgsfield user id>/'
def _cdn():
    return open(f'{WP}/cdn_base.txt').read().strip() + 'hf_20261202_{t}_{jid}.png'


def fetch_category_images():
    from PIL import Image
    os.makedirs(f'{WP}/img', exist_ok=True)
    for cat, v in IMGS.items():
        jid, t = v.split('_')
        im = Image.open(io.BytesIO(requests.get(_cdn().format(t=t, jid=jid), timeout=60).content)).convert('RGB')
        im.thumbnail((1600, 1600))
        im.save(f'{WP}/img/{cat}.jpg', quality=85)


def slugify(name):
    return re.sub(r'[^A-Za-z0-9]+', '', name)


def page(b, img):
    bg, ink, acc, hf, bf = THEMES[b['cat']]
    cards = ''.join(
        f'<div class="card"><div class="ph" style="background-image:url({img});background-position:{p}"></div>'
        f'<h3>{it}</h3><a>View details →</a></div>'
        for it, p in zip(b['items'], ['20% 50%', '55% 40%', '85% 60%']))
    fam = 'family=' + hf.replace(' ', '+') + ':wght@500;700&family=' + bf.replace(' ', '+') + ':wght@400;600'
    return f'''<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?{fam}&display=swap" rel="stylesheet"><style>
*{{box-sizing:border-box;margin:0}}body{{background:{bg};color:{ink};font-family:'{bf}',sans-serif;width:1280px}}
nav{{display:flex;justify-content:space-between;align-items:center;padding:26px 72px}}.logo{{font-family:'{hf}';font-size:26px;font-weight:700}}
nav ul{{display:flex;gap:34px;list-style:none;font-size:15px;opacity:.8}}.btn{{background:{acc};color:#fff;padding:13px 26px;border-radius:999px;font-weight:600;font-size:15px;display:inline-block}}
.hero{{display:grid;grid-template-columns:1fr 1.1fr;gap:56px;align-items:center;padding:30px 72px 70px}}
.eyebrow{{text-transform:uppercase;letter-spacing:.18em;font-size:13px;color:{acc};font-weight:600}}
h1{{font-family:'{hf}';font-size:62px;line-height:1.05;margin:16px 0 20px;font-weight:700}}.hero p{{font-size:19px;opacity:.75;line-height:1.55;margin-bottom:30px;max-width:470px}}
.himg{{height:470px;border-radius:28px;background:url({img}) center/cover;box-shadow:0 30px 60px -30px rgba(0,0,0,.45)}}
.ghost{{margin-left:14px;border:1.5px solid {ink};padding:12px 24px;border-radius:999px;font-weight:600;font-size:15px;display:inline-block}}
section{{padding:30px 72px 70px}}h2{{font-family:'{hf}';font-size:40px;margin-bottom:28px}}
.grid{{display:grid;grid-template-columns:repeat(3,1fr);gap:26px}}.card{{background:rgba(255,255,255,.55);border-radius:22px;padding:14px 14px 22px}}
.ph{{height:210px;border-radius:16px;background-size:300%}}.card h3{{font-family:'{hf}';font-size:22px;margin:16px 6px 8px}}.card a{{margin:0 6px;color:{acc};font-weight:600;font-size:14px}}
.band{{margin:0 72px 60px;background:{acc};color:#fff;border-radius:28px;padding:46px 56px;display:flex;justify-content:space-between;align-items:center}}
.band h2{{color:#fff;margin:0;font-size:36px}}.band .btn{{background:#fff;color:{acc}}}.band p{{opacity:.9;margin-top:8px}}
footer{{padding:0 72px 40px;display:flex;justify-content:space-between;font-size:14px;opacity:.65}}
.ribbon{{position:fixed;top:0;left:0;right:0;background:#111;color:#fff;font:600 13px Inter,sans-serif;text-align:center;padding:8px;letter-spacing:.04em}}
</style></head><body><div class="ribbon">CONCEPT PREVIEW · designed by Vision Flow for {b['name']} · images are placeholders</div><div style="height:34px"></div>
<nav><div class="logo">{b['name']}</div><ul><li>Home</li><li>Menu & Shop</li><li>About</li><li>Contact</li></ul><span class="btn">{b['cta']}</span></nav>
<div class="hero"><div><div class="eyebrow">{b['area']}</div><h1>{b['tag']}</h1><p>Browse everything in one place, see what's available this week, and order in a couple of taps on WhatsApp or online.</p><span class="btn">{b['cta']}</span><span class="ghost">See the full menu</span></div><div class="himg"></div></div>
<section><h2>What we make</h2><div class="grid">{cards}</div></section>
<div class="band"><div><h2>Order directly, no DMs needed</h2><p>WhatsApp ordering · Instagram feed · Google Maps location · works great on mobile</p></div><span class="btn">{b['cta']}</span></div>
<footer><span>© {b['name']} · {b['area']}</span><span>Instagram · WhatsApp · Email</span></footer></body></html>'''


RENDER_PY = r'''
import json, sys
from playwright.sync_api import sync_playwright
from PIL import Image
bs = json.load(open('/mnt/files/wp/brands.json'))
only = sys.argv[1:]
with sync_playwright() as p:
    br = p.chromium.launch()
    pg = br.new_page(viewport={'width': 1280, 'height': 900}, device_scale_factor=1)
    for b in bs:
        if only and b['slug'] not in only: continue
        pg.goto('file:///mnt/files/wp/html/' + b['slug'] + '.html'); pg.wait_for_timeout(1200)
        out = '/mnt/files/wp/out/' + b['slug'] + '.png'
        pg.screenshot(path=out, full_page=True)
        Image.open(out).convert('RGB').save(out.replace('.png', '.jpg'), quality=88)
    br.close()
'''


def write_all_html():
    """Writes html/<slug>.html for every brand in brands.json, plus render.py."""
    for d in ('html', 'out'):
        os.makedirs(f'{WP}/{d}', exist_ok=True)
    brands = json.load(open(f'{WP}/brands.json'))
    for b in brands:
        b.setdefault('slug', slugify(b['name']))
        open(f"{WP}/html/{b['slug']}.html", 'w').write(page(b, f"file://{WP}/img/{b['cat']}.jpg"))
    json.dump(brands, open(f'{WP}/brands.json', 'w'))
    open(f'{WP}/render.py', 'w').write(RENDER_PY)
    return len(brands)
