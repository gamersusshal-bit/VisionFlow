# Website-preview template v2 (Composio workbench). Editorial D2C look: big display type, arch/blob photo
# shapes, wavy ribbon, round sticker badge, colour-block panel, giant wordmark footer.
# Uses the category photos from template.py (IMGS / fetch_category_images); no new generations needed.
# page_v2(b, style=None, imgdir=WP+'/img') -> html. Reads the needs brief (b['needs'], b['fix']) from pipelines/NEEDS.md.  style: one of STYLES (default: picked from the slug).
import hashlib

STYLES = {
    # name: bg, ink, accent, soft (secondary block), on-accent text, display font (google spec), body font, photo shape
    'wash':     ('#f6ecdf', '#33331c', '#c4532b', '#cdbfe0', '#fff8ef', 'Fraunces:opsz,wght@9..144,800', 'DM Sans:wght@400;600', 'blob'),
    'bake':     ('#fbf1d9', '#8f1d1d', '#8f1d1d', '#f3c5a8', '#fbf1d9', 'Bagel Fat One', 'Space Grotesk:wght@400;600', 'round'),
    'verdure':  ('#fbf8ef', '#1f2a17', '#4a5a2a', '#d6d9a8', '#fbf8ef', 'DM Serif Display', 'Jost:wght@400;600', 'arch'),
    'sunny':    ('#fff3d1', '#3b2410', '#d9480f', '#ffd36b', '#fff3d1', 'Shrikhand', 'Nunito:wght@400;700', 'blob'),
    'espresso': ('#1f1713', '#f4e9dc', '#d39a5c', '#3a2b23', '#1f1713', 'Playfair Display:ital,wght@1,800', 'Inter:wght@400;600', 'arch'),
    # gyms: bold, high-contrast
    'iron':     ('#121212', '#f2f2ee', '#d4ff3a', '#2a2a2a', '#121212', 'Anton', 'Inter:wght@400;600', 'round'),
    'volt':     ('#f1efe9', '#141414', '#ff4d1c', '#ffd8c9', '#ffffff', 'Archivo Black', 'Archivo:wght@400;600', 'round'),
    # clinics: calm, clean, trustworthy (no loud display fonts)
    'calm':     ('#f5f9f8', '#16333a', '#1f7a74', '#cfe6e1', '#ffffff', 'DM Serif Display', 'Inter:wght@400;600', 'arch'),
    'linen':    ('#faf7f2', '#24313d', '#3d6b8e', '#dbe6ef', '#ffffff', 'Fraunces:opsz,wght@9..144,600', 'DM Sans:wght@400;600', 'round'),
}
# Which styles suit a category (default: the five food/craft styles).
CAT_STYLES = {'gym': ['iron', 'volt'], 'dental': ['calm', 'linen'], 'physio': ['calm', 'linen']}
FOOD_STYLES = ['wash', 'bake', 'verdure', 'sunny', 'espresso']
# Words that change by business type. Clinic copy stays informational (NMC: no claims, no testimonials).
LABELS = {
    'default': dict(nav=['Menu', 'About', 'Visit'], h2='On the menu', more='See the menu', pill='View',
                    visit='Come say hi.', visit_p='Find {name} in {area}. Directions, hours and the full menu, all on one page.'),
    'gym': dict(nav=['Plans', 'Classes', 'Visit'], h2='Train with us', more='See plans', pill='Details',
                visit='Come train.', visit_p='Find {name} in {area}. Timings, plans and directions, all on one page.'),
    'clinic': dict(nav=['Services', 'Doctors', 'Visit'], h2='Services', more='See services', pill='Details',
                   visit='Visit the clinic.', visit_p='{name}, {area}. Timings, directions and appointment requests, all on one page.'),
}
LABEL_OF = {'gym': 'gym', 'dental': 'clinic', 'physio': 'clinic'}
# Extra photos that fit a category's cards (only where they are honestly the same kind of product).
COMPANIONS = {'cafe': ['dessert', 'snack'], 'cake': ['dessert'], 'dessert': ['cake', 'choc'], 'choc': ['dessert'],
              'snack': ['dessert'], 'crochet': ['craft'], 'craft': ['crochet'],
              # gym/clinic photos are free stock (Pexels), saved as img/gym.jpg, gym2.jpg, gym3.jpg etc.
              'gym': ['gym2', 'gym3'], 'dental': ['dental2', 'dental3'], 'physio': ['physio2', 'physio3']}
ICONS = {  # simple 24px line icons
    'clock': '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    'tag': '<path d="M3.5 12.5V4.5h8l9 9-8 8z"/><circle cx="8" cy="9" r="1.5"/>',
    'user': '<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c.8-3.8 3.6-5.6 7-5.6s6.2 1.8 7 5.6"/>',
    'wa': '<path d="M4 20l1.3-3.8A8 8 0 1 1 8 19z"/><path d="M9 9.5c.5 2 2 3.6 4.5 4.5l1.2-1.2 2 1-.4 1.6c-3.6.4-8-3.8-7.6-7.4l1.6-.4 1 2z"/>',
    'pin': '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
    'menu': '<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>',
    'cam': '<rect x="3.5" y="6.5" width="17" height="13" rx="3"/><circle cx="12" cy="13" r="3.4"/><path d="M8.5 6.5l1.5-2.5h4l1.5 2.5"/>',
    'cal': '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    'box': '<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',
    'form': '<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M8.5 8.5h7M8.5 12h7"/><rect x="8.5" y="15" width="4" height="2.5" rx=".5"/>',
    'star': '<path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z"/>',
}
DEFAULT_NEEDS = [('wa', 'Order on WhatsApp in one tap'), ('pin', 'Directions on Google Maps'),
                 ('menu', 'A menu that is easy to update'), ('cam', 'Photos of everything you make')]


def _font(spec):
    return spec.split(':')[0]


def pick_style(b):
    opts = CAT_STYLES.get(b.get('cat'), FOOD_STYLES)
    return b.get('style') or opts[int(hashlib.md5(b.get('slug', b['name']).encode()).hexdigest(), 16) % len(opts)]


def page_v2(b, style=None, imgdir=None):
    imgdir = imgdir or f'{WP}/img'
    style = style or pick_style(b)
    bg, ink, acc, soft, onacc, hspec, bspec, shape = STYLES[style]
    hf, bf = _font(hspec), _font(bspec)
    fams = '&'.join('family=' + s.replace(' ', '+') for s in (hspec, bspec))
    cat = b['cat']
    L = LABELS[LABEL_OF.get(cat, 'default')]
    nav_html = ''.join(f'<li>{x}</li>' for x in L['nav'])
    visit_p = L['visit_p'].format(name=b['name'], area=b['area'].split(',')[0])
    img = lambda c: f'file://{imgdir}/{c}.jpg'
    comp = [c for c in COMPANIONS.get(cat, [])][:2]
    # (image, position, zoom) for: hero, 3 cards, split panel
    cards_src = [(img(cat), '30% 60%', 230), (img(comp[0]) if comp else img(cat), '50% 50%' if comp else '75% 40%', 150 if comp else 260),
                 (img(comp[1]) if len(comp) > 1 else img(cat), '50% 50%' if len(comp) > 1 else '55% 85%', 150 if len(comp) > 1 else 240)]
    split_src = (img(comp[0]) if comp else img(cat), '50% 60%')
    radius = {'blob': '58% 42% 46% 54% / 48% 56% 44% 52%', 'arch': '320px 320px 28px 28px', 'round': '36px'}[shape]
    card_r = {'blob': '200px 200px 24px 24px', 'arch': '200px 200px 24px 24px', 'round': '28px'}[shape]
    name, area = b['name'], b['area']
    short_area = area.split(',')[0] if len(area) > 28 else area
    items = b['items']
    ribbon_txt = ('  ✦  '.join(items + [short_area]) + '  ✦  ') * 6
    badge_txt = (f'{name} · {short_area} · ').upper()
    wm_size = max(90, min(250, int(1160 / (max(len(name), 4) * (0.62 if style in ('bake', 'volt') else 0.48 if style == 'iron' else 0.56)))))
    tag = b['tag']
    cards = ''.join(f'''<div class="card"><div class="cimg" style="background-image:url({src});background-position:{pos};background-size:{zoom}%"></div>
<div class="num">0{i+1}</div><h3>{it}</h3><span class="pill">{L['pill']}</span></div>''' for i, (it, (src, pos, zoom)) in enumerate(zip(items, cards_src)))
    feats = ''.join(f'<div class="feat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">{ICONS[k]}</svg><span>{t}</span></div>'
                    for k, t in (b.get('needs') or DEFAULT_NEEDS)[:4])  # needs brief, see pipelines/NEEDS.md
    return f'''<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?{fams}&display=swap" rel="stylesheet"><style>
*{{box-sizing:border-box;margin:0;padding:0}}
body{{background:{bg};color:{ink};font-family:'{bf}',sans-serif;width:1280px;overflow-x:hidden}}
.top{{background:{ink};color:{bg};font:600 12px/1 '{bf}';letter-spacing:.14em;text-transform:uppercase;white-space:nowrap;overflow:hidden;padding:11px 0}}
nav{{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:22px 64px}}
nav ul{{display:flex;gap:30px;list-style:none;font-size:13px;letter-spacing:.12em;text-transform:uppercase;font-weight:600}}
.logo{{font-family:'{hf}';font-size:34px;line-height:1;text-align:center}}
.navr{{justify-self:end}}
.btn{{display:inline-flex;align-items:center;gap:10px;background:{acc};color:{onacc};padding:15px 28px;border-radius:999px;font-weight:600;font-size:15px;letter-spacing:.02em}}
.btn2{{display:inline-flex;padding:14px 26px;border-radius:999px;border:1.6px solid {ink};font-weight:600;font-size:15px;margin-left:12px}}
.hero{{display:grid;grid-template-columns:1fr 1.02fr;gap:40px;align-items:center;padding:26px 64px 64px}}
.eyebrow{{font-size:13px;letter-spacing:.2em;text-transform:uppercase;font-weight:600;color:{acc}}}
h1{{font-family:'{hf}';font-size:{86 if len(tag) < 40 else 70}px;line-height:.98;margin:18px 0 18px;letter-spacing:-.01em}}
.squig{{display:block;margin:0 0 22px}}
.hero p{{font-size:19px;line-height:1.55;opacity:.8;max-width:470px;margin-bottom:30px}}
.himgw{{position:relative;height:560px}}
.himg{{position:absolute;inset:0;border-radius:{radius};background:url({img(cat)}) 50% 55%/cover;box-shadow:0 40px 80px -40px rgba(0,0,0,.5)}}
.badge{{position:absolute;left:-46px;bottom:34px;width:150px;height:150px;border-radius:50%;background:{soft};color:{ink};display:grid;place-items:center;transform:rotate(-12deg)}}
.badge svg{{position:absolute;inset:0}} .badge b{{font-family:'{hf}';font-size:30px;color:{acc}}}
.wave{{display:block;width:100%;height:120px;margin:-10px 0 10px}}
.sec{{padding:30px 64px 70px}}
.h2{{font-family:'{hf}';font-size:58px;line-height:1;text-align:center;margin-bottom:40px}}
.grid{{display:grid;grid-template-columns:repeat(3,1fr);gap:30px}}
.card{{position:relative;text-align:center}}
.cimg{{height:380px;border-radius:{card_r};background-repeat:no-repeat}}
.num{{position:absolute;top:18px;right:18px;width:74px;height:74px;border-radius:50%;background:{soft};display:grid;place-items:center;font-family:'{hf}';font-size:26px;color:{ink}}}
.card h3{{font-size:15px;letter-spacing:.16em;text-transform:uppercase;margin:22px 0 12px;font-weight:600}}
.pill{{display:inline-block;background:{acc};color:{onacc};font-size:12px;letter-spacing:.14em;text-transform:uppercase;padding:9px 22px;border-radius:999px;font-weight:600}}
.split{{display:grid;grid-template-columns:1.55fr 1fr;gap:16px;padding:0 16px 16px}}
.simg{{height:520px;border-radius:22px;background:url({split_src[0]}) {split_src[1]}/cover}}
.spanel{{border-radius:22px;background:{acc};color:{onacc};display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:40px}}
.spanel h2{{font-family:'{hf}';font-size:54px;line-height:1;margin-bottom:20px}}
.spanel p{{font-size:17px;line-height:1.6;opacity:.9;max-width:330px;margin-bottom:28px}}
.spanel .btn{{background:{onacc};color:{acc}}}
.feats{{background:{soft};color:{ink};display:grid;grid-template-columns:repeat(4,1fr);padding:34px 64px}}
.feat{{display:flex;align-items:center;gap:14px;font-size:15px;font-weight:600;padding:0 18px;border-left:1.5px solid rgba(0,0,0,.18)}}
.feat:first-child{{border-left:0}} .feat svg{{width:40px;height:40px;flex:none;color:{acc}}}
.wm{{font-family:'{hf}';color:{acc};font-size:{wm_size}px;line-height:1;text-align:center;white-space:nowrap;padding:70px 0 10px;display:block;width:max-content;max-width:none;margin:0 auto;letter-spacing:-.01em}}
footer{{display:flex;justify-content:space-between;padding:22px 64px 34px;font-size:13px;letter-spacing:.1em;text-transform:uppercase;opacity:.75}}
</style></head><body>
<div class="top">&nbsp; Concept preview by Vision Flow for {name} &nbsp;·&nbsp; photos are placeholders &nbsp;·&nbsp; {short_area} &nbsp;·&nbsp; Concept preview by Vision Flow for {name} &nbsp;·&nbsp; photos are placeholders &nbsp;·&nbsp; {short_area}</div>
<nav><ul>{nav_html}</ul><div class="logo">{name}</div><div class="navr"><span class="btn">{b['cta']} →</span></div></nav>
<section class="hero"><div>
<div class="eyebrow">{area}</div><h1>{tag}</h1>
<svg class="squig" width="150" height="14" viewBox="0 0 150 14"><path d="M2 7c9-8 18 8 27 0s18 8 27 0 18 8 27 0 18 8 27 0 18 8 27 0" fill="none" stroke="{acc}" stroke-width="3" stroke-linecap="round"/></svg>
<p>{b.get('fix') or f"Everything about {name} in one place: what's on offer, where to find you, and a one-tap WhatsApp button."}</p>
<span class="btn">{b['cta']} →</span><span class="btn2">{L['more']}</span></div>
<div class="himgw"><div class="himg"></div><div class="badge"><svg viewBox="0 0 150 150"><defs><path id="c" d="M75 75m-56 0a56 56 0 1 1 112 0a56 56 0 1 1 -112 0"/></defs>
<text font-family="{bf}" font-size="12.5" font-weight="600" letter-spacing="2.6" fill="{ink}"><textPath href="#c">{badge_txt}{badge_txt}</textPath></text></svg><b>✦</b></div></div>
</section>
<svg class="wave" viewBox="0 0 1280 120" preserveAspectRatio="none"><path id="w" d="M-20 60 C 140 0, 300 120, 460 60 S 780 0, 940 60 S 1180 120, 1320 50" fill="none" stroke="{ink}" stroke-width="44" opacity=".96"/>
<text font-family="{bf}" font-size="17" font-weight="600" letter-spacing="1.5" fill="{bg}" dy="6"><textPath href="#w">{ribbon_txt}</textPath></text></svg>
<section class="sec"><div class="h2">{L['h2']}</div><div class="grid">{cards}</div></section>
<section class="split"><div class="simg"></div><div class="spanel"><h2>{L['visit']}</h2><p>{visit_p}</p><span class="btn">Get directions →</span></div></section>
<div class="feats">{feats}</div>
<div class="wm">{name}</div>
<script>document.fonts.ready.then(()=>{{const w=document.querySelector('.wm');let f=260;w.style.fontSize=f+'px';while(w.scrollWidth>1180&&f>60){{f-=4;w.style.fontSize=f+'px'}}document.body.dataset.ready=1}})</script>
<footer><span>Instagram · WhatsApp · Google Maps</span><span>Concept preview · vision-flow.me</span></footer>
</body></html>'''


def write_all_html_v2():
    """Like template.py's write_all_html, with v2 pages. Load template.py first (photos, slugify, RENDER_PY).
    Stores each brand's style in brands.json so send.py can log which style got replies."""
    import json, os
    for d in ('html', 'out'):
        os.makedirs(f'{WP}/{d}', exist_ok=True)
    brands = json.load(open(f'{WP}/brands.json'))
    for b in brands:
        b.setdefault('slug', slugify(b['name']))
        b['style'] = pick_style(b)
        open(f"{WP}/html/{b['slug']}.html", 'w').write(page_v2(b, b['style']))
    json.dump(brands, open(f'{WP}/brands.json', 'w'))
    # wait until the page has fitted its wordmark (body[data-ready]) before the screenshot
    open(f'{WP}/render.py', 'w').write(RENDER_PY.replace("pg.wait_for_timeout(1200)",
        "pg.wait_for_selector('body[data-ready]', timeout=15000); pg.wait_for_timeout(600)")
        .replace('p.chromium.launch()', "p.chromium.launch(args=['--no-sandbox'])"))
    return len(brands)
