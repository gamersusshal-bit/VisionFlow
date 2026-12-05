# Website-preview template v2 (Composio workbench). Editorial D2C look: big display type, arch/blob photo
# shapes, wavy ribbon, round sticker badge, colour-block panel, giant wordmark footer.
# Uses the category photos from template.py (IMGS / fetch_category_images); no new generations needed.
# page_v2(b, style=None, imgdir=WP+'/img', live=True) -> html. live adds life.py (motion + interactions); optional b['wa'] (published number), b['maps'], b['hours_json']. Reads the needs brief (b['needs'], b['fix']) from pipelines/NEEDS.md.  style: one of STYLES (default: picked from the slug).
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
                    visit='Come say hi.', visit_p='Find {name} in {area}. Directions, hours and the full menu, all on one page.',
                    ask='Order in ten seconds.', ask_p='Tap what you want, add a date, and your order lands on WhatsApp already typed out. No back-and-forth in DMs.',
                    when='Date or time (optional)', note='Anything else? Flavour, size, message', hello='Hi! What would you like today?',
                    want='I would like to order:', want0='I would like to place an order.', when_l='For'),
    'gym': dict(nav=['Plans', 'Classes', 'Visit'], h2='Train with us', more='See plans', pill='Details',
                visit='Come train.', visit_p='Find {name} in {area}. Timings, plans and directions, all on one page.',
                ask='Book a trial visit.', ask_p='Pick what you are interested in and a time that suits you. The request lands on WhatsApp already typed out.',
                when='Preferred day or time', note='Your goal, or any question', hello='Hi! What are you looking for?',
                want='I am interested in:', want0='I would like to book a trial visit.', when_l='Preferred time'),
    'clinic': dict(nav=['Services', 'Doctors', 'Visit'], h2='Services', more='See services', pill='Details',
                   visit='Visit the clinic.', visit_p='{name}, {area}. Timings, directions and appointment requests, all on one page.',
                   ask='Request an appointment.', ask_p='Choose a service and a time that suits you. The clinic confirms the slot on WhatsApp.',
                   when='Preferred day or time', note='Anything the clinic should know', hello='Hello! How can we help?',
                   want='I would like an appointment for:', want0='I would like to book an appointment.', when_l='Preferred time'),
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


def page_v2(b, style=None, imgdir=None, live=True):
    """live=True adds the life layer (life.py): motion, hover, a working enquiry builder. Never ship a static page."""
    imgdir = imgdir or f'{WP}/img'
    style = style or pick_style(b)
    bg, ink, acc, soft, onacc, hspec, bspec, shape = STYLES[style]
    hf, bf = _font(hspec), _font(bspec)
    fams = '&'.join('family=' + s.replace(' ', '+') for s in (hspec, bspec))
    cat = b['cat']
    L = LABELS[LABEL_OF.get(cat, 'default')]
    nav_html = ''.join(f'<li><a href="#{h}">{x}</a></li>' for x, h in zip(L['nav'], ('offer', 'ask', 'visit')))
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
    jname = name.replace("'", "\\'")
    short_area = area.split(',')[0] if len(area) > 28 else area
    items = b['items']
    ribbon_txt = ('  ✦  '.join(items + [short_area]) + '  ✦  ') * 6
    badge_txt = (f'{name} · {short_area} · ').upper()
    wm_size = max(90, min(250, int(1160 / (max(len(name), 4) * (0.62 if style in ('bake', 'volt') else 0.48 if style == 'iron' else 0.56)))))
    tag = b['tag']
    # real links: the business's own published WhatsApp number if we have it, else the button shows a demo note
    wa_num = ''.join(ch for ch in str(b.get('wa', '')) if ch.isdigit())
    maps = b.get('maps') or 'https://www.google.com/maps/search/?api=1&query=' + (name + ' ' + area).replace('&', 'and').replace(' ', '+')
    cards = ''.join(f'''<a class="card" href="#ask" data-item="{it}"><div class="cw"><div class="cimg" style="background-image:url({src});background-position:{pos};background-size:{zoom}%"></div></div>
<div class="num">0{i+1}</div><h3>{it}</h3><span class="pill">{L['pill']} →</span></a>''' for i, (it, (src, pos, zoom)) in enumerate(zip(items, cards_src)))
    feats = ''.join(f'<div class="feat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">{ICONS[k]}</svg><span>{t}</span></div>'
                    for k, t in (b.get('needs') or DEFAULT_NEEDS)[:4])  # needs brief, see pipelines/NEEDS.md
    chips = ''.join(f'<button type="button" class="chip" aria-pressed="false">{it}</button>' for it in items)
    hours = f"<span data-hours='{b['hours_json']}'></span>" if b.get('hours_json') else ''
    html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{name}</title>
<link href="https://fonts.googleapis.com/css2?{fams}&display=swap" rel="stylesheet"><style>
*{{box-sizing:border-box;margin:0;padding:0}}
a{{color:inherit;text-decoration:none}} button{{font:inherit;color:inherit;cursor:pointer}}
body{{background:{bg};color:{ink};font-family:'{bf}',sans-serif;overflow-x:hidden}}
.top{{background:{ink};color:{bg};font:600 12px/1 '{bf}';letter-spacing:.14em;text-transform:uppercase;white-space:nowrap;overflow:hidden;padding:11px 0}}
nav{{position:sticky;top:0;z-index:50;background:{bg};display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:20px 64px}}
nav ul{{display:flex;gap:30px;list-style:none;font-size:13px;letter-spacing:.12em;text-transform:uppercase;font-weight:600}}
nav ul a{{background:linear-gradient({acc},{acc}) 0 100%/0 2px no-repeat;padding-bottom:4px;transition:background-size .35s}} nav ul a:hover{{background-size:100% 2px}}
.logo{{font-family:'{hf}';font-size:34px;line-height:1;text-align:center}}
.navr{{justify-self:end}}
.btn{{display:inline-flex;align-items:center;gap:10px;background:{acc};color:{onacc};padding:15px 28px;border-radius:999px;font-weight:600;font-size:15px;letter-spacing:.02em;border:0}}
.btn2{{display:inline-flex;padding:14px 26px;border-radius:999px;border:1.6px solid {ink};font-weight:600;font-size:15px;margin-left:12px;transition:background .3s,color .3s}}
.btn2:hover{{background:{ink};color:{bg}}}
.hero{{display:grid;grid-template-columns:1fr 1.02fr;gap:40px;align-items:center;padding:26px 64px 64px}}
.eyebrow{{font-size:13px;letter-spacing:.2em;text-transform:uppercase;font-weight:600;color:{acc};display:flex;gap:14px;flex-wrap:wrap;align-items:center}}
.eyebrow .life-hours{{letter-spacing:.06em;text-transform:none;color:{ink}}}
h1{{font-family:'{hf}';font-size:{86 if len(tag) < 40 else 70}px;line-height:.98;margin:18px 0 18px;letter-spacing:-.01em}}
.squig{{display:block;margin:0 0 22px}} .squig path{{stroke-dasharray:240;stroke-dashoffset:0}}
.life-on .squig path{{animation:draw 1.6s .9s cubic-bezier(.6,0,.2,1) both}} @keyframes draw{{from{{stroke-dashoffset:240}}}}
.hero p{{font-size:19px;line-height:1.55;opacity:.8;max-width:470px;margin-bottom:30px}}
.himgw{{position:relative;height:560px}}
.hclip{{position:absolute;inset:0;border-radius:{radius};overflow:hidden;box-shadow:0 40px 80px -40px rgba(0,0,0,.5)}}
.himg{{position:absolute;inset:-6% 0;background:url({img(cat)}) 50% 55%/cover}}
.badge{{position:absolute;left:-46px;bottom:34px;width:150px;height:150px;border-radius:50%;background:{soft};color:{ink};display:grid;place-items:center;transform:rotate(-12deg)}}
.badge svg{{position:absolute;inset:0}} .badge b{{font-family:'{hf}';font-size:30px;color:{acc}}}
.wave{{display:block;width:100%;height:120px;margin:-10px 0 10px}}
.sec{{padding:30px 64px 70px}}
.h2{{font-family:'{hf}';font-size:58px;line-height:1;text-align:center;margin-bottom:40px}}
.grid{{display:grid;grid-template-columns:repeat(3,1fr);gap:30px}}
.card{{position:relative;text-align:center;display:block}}
.cw{{border-radius:{card_r};overflow:hidden}}
.cimg{{height:380px;background-repeat:no-repeat;transition:transform .9s cubic-bezier(.2,.7,.2,1)}}
.card:hover .cimg{{transform:scale(1.06)}}
.num{{position:absolute;top:18px;right:18px;width:74px;height:74px;border-radius:50%;background:{soft};display:grid;place-items:center;font-family:'{hf}';font-size:26px;color:{ink};transition:transform .5s cubic-bezier(.3,1.6,.5,1)}}
.card:hover .num{{transform:rotate(-12deg) scale(1.08)}}
.card h3{{font-size:15px;letter-spacing:.16em;text-transform:uppercase;margin:22px 0 12px;font-weight:600}}
.pill{{display:inline-block;background:{acc};color:{onacc};font-size:12px;letter-spacing:.14em;text-transform:uppercase;padding:9px 22px;border-radius:999px;font-weight:600;transition:letter-spacing .3s}}
.card:hover .pill{{letter-spacing:.2em}}
.split{{display:grid;grid-template-columns:1.55fr 1fr;gap:16px;padding:0 16px 16px}}
.sclip{{height:520px;border-radius:22px;overflow:hidden}}
.simg{{height:118%;margin-top:-9%;background:url({split_src[0]}) {split_src[1]}/cover}}
.spanel{{border-radius:22px;background:{acc};color:{onacc};display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:40px}}
.spanel h2{{font-family:'{hf}';font-size:54px;line-height:1;margin-bottom:20px}}
.spanel p{{font-size:17px;line-height:1.6;opacity:.9;max-width:330px;margin-bottom:28px}}
.spanel .btn{{background:{onacc};color:{acc}}}
.ask{{display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:center;padding:80px 64px}}
.ask h2{{font-family:'{hf}';font-size:54px;line-height:1;margin-bottom:16px}}
.ask .lead{{font-size:17px;line-height:1.6;opacity:.8;max-width:440px;margin-bottom:26px}}
.chips{{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:18px}}
.chip{{border:1.6px solid {ink};background:transparent;border-radius:999px;padding:10px 18px;font-weight:600;font-size:14px;transition:background .25s,color .25s,transform .25s}}
.chip:hover{{transform:translateY(-2px)}} .chip[aria-pressed=true]{{background:{ink};color:{bg}}}
.chip[aria-pressed=true]::before{{content:"✓ "}}
.row2{{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:18px}}
.ask input{{width:100%;font:inherit;font-size:15px;color:{ink};background:transparent;border:0;border-bottom:1.6px solid {ink};padding:10px 2px;outline:0;transition:border-color .3s}}
.ask input::placeholder{{color:{ink};opacity:.55}} .ask input:focus{{border-color:{acc}}}
.phone{{justify-self:center;width:340px;border-radius:38px;background:{ink};padding:14px;box-shadow:0 40px 80px -40px rgba(0,0,0,.55)}}
.scr{{border-radius:26px;background:#e9e2d6;min-height:400px;padding:18px 14px;display:flex;flex-direction:column;gap:10px;color:#1b1b1b;font:14px/1.45 system-ui,sans-serif}}
.scr .who{{font-weight:700;font-size:13px;color:#3d3d3d;text-align:center;padding-bottom:8px;border-bottom:1px solid rgba(0,0,0,.08)}}
.bub{{align-self:flex-end;background:#d9fdd3;border-radius:14px 14px 4px 14px;padding:10px 12px;max-width:88%;white-space:pre-wrap;box-shadow:0 1px 1px rgba(0,0,0,.08);transition:opacity .2s}}
.bub.typing{{opacity:.5}}
.bub2{{align-self:flex-start;background:#fff;border-radius:14px 14px 14px 4px;padding:10px 12px;max-width:80%;box-shadow:0 1px 1px rgba(0,0,0,.08)}}
.feats{{background:{soft};color:{ink};display:grid;grid-template-columns:repeat(4,1fr);padding:34px 64px}}
.feat{{display:flex;align-items:center;gap:14px;font-size:15px;font-weight:600;padding:0 18px;border-left:1.5px solid rgba(0,0,0,.18)}}
.feat:first-child{{border-left:0}} .feat svg{{width:40px;height:40px;flex:none;color:{acc};transition:transform .5s cubic-bezier(.3,1.6,.5,1)}}
.feat:hover svg{{transform:scale(1.15) rotate(-8deg)}}
.wm{{font-family:'{hf}';color:{acc};font-size:{wm_size}px;line-height:1;text-align:center;white-space:nowrap;padding:70px 0 10px;display:block;width:max-content;max-width:none;overflow:visible;margin:0 auto;letter-spacing:-.01em}}
footer{{display:flex;justify-content:space-between;gap:12px;padding:22px 64px 34px;font-size:13px;letter-spacing:.1em;text-transform:uppercase;opacity:.75}}
@media (max-width:820px){{
 nav{{grid-template-columns:1fr auto;padding:14px 18px}} nav ul{{display:none}} .logo{{font-size:24px;text-align:left}} .navr .btn{{padding:11px 16px;font-size:13px}}
 .hero,.ask{{grid-template-columns:1fr;padding:18px 18px 40px;gap:28px}} h1{{font-size:46px}} .hero p{{font-size:17px}}
 .himgw{{height:380px}} .badge{{left:auto;right:10px;bottom:-30px;width:112px;height:112px}} .btn2{{margin:12px 0 0}}
 .sec{{padding:20px 18px 50px}} .h2,.ask h2,.spanel h2{{font-size:40px}} .grid{{grid-template-columns:1fr;gap:34px}} .cimg{{height:300px}}
 .split{{grid-template-columns:1fr;padding:0 10px 10px}} .sclip{{height:300px}} .phone{{width:100%;max-width:340px}}
 .feats{{grid-template-columns:1fr 1fr;gap:18px;padding:26px 18px}} .feat{{border:0;padding:0}} .row2{{grid-template-columns:1fr}}
 footer{{flex-direction:column;padding:18px}} .wave{{height:70px}}
}}
</style></head><body>
<div class="top">&nbsp; Concept preview by Vision Flow for {name} &nbsp;·&nbsp; photos are placeholders &nbsp;·&nbsp; {short_area} &nbsp;·&nbsp; Concept preview by Vision Flow for {name} &nbsp;·&nbsp; photos are placeholders &nbsp;·&nbsp; {short_area} &nbsp;·&nbsp;</div>
<nav><ul>{nav_html}</ul><a class="logo" href="#">{name}</a><div class="navr"><a class="btn" href="#ask">{b['cta']} →</a></div></nav>
<section class="hero"><div>
<div class="eyebrow"><span>{area}</span>{hours}</div><h1>{tag}</h1>
<svg class="squig" width="150" height="14" viewBox="0 0 150 14"><path d="M2 7c9-8 18 8 27 0s18 8 27 0 18 8 27 0 18 8 27 0 18 8 27 0" fill="none" stroke="{acc}" stroke-width="3" stroke-linecap="round"/></svg>
<p>{b.get('fix') or f"Everything about {name} in one place: what's on offer, where to find you, and a one-tap WhatsApp button."}</p>
<a class="btn" href="#ask">{b['cta']} →</a><a class="btn2" href="#offer">{L['more']}</a></div>
<div class="himgw"><div class="hclip"><div class="himg"></div></div><div class="badge"><svg viewBox="0 0 150 150"><defs><path id="c" d="M75 75m-56 0a56 56 0 1 1 112 0a56 56 0 1 1 -112 0"/></defs>
<text font-family="{bf}" font-size="12.5" font-weight="600" letter-spacing="2.6" fill="{ink}"><textPath id="bt" href="#c" data-one="{badge_txt}">{badge_txt}{badge_txt}</textPath></text></svg><b>✦</b></div></div>
</section>
<svg class="wave" viewBox="0 0 1280 120" preserveAspectRatio="none"><path id="w" d="M-20 60 C 140 0, 300 120, 460 60 S 780 0, 940 60 S 1180 120, 1320 50" fill="none" stroke="{ink}" stroke-width="44" opacity=".96"/>
<text font-family="{bf}" font-size="17" font-weight="600" letter-spacing="1.5" fill="{bg}" dy="6"><textPath id="wt" href="#w">{ribbon_txt}</textPath></text></svg>
<section class="sec" id="offer"><div class="h2">{L['h2']}</div><div class="grid">{cards}</div></section>
<section class="ask" id="ask"><div>
<h2>{L['ask']}</h2><p class="lead">{L['ask_p']}</p>
<div class="chips">{chips}</div>
<div class="row2"><input id="q-name" placeholder="Your name" autocomplete="name"><input id="q-when" placeholder="{L['when']}"></div>
<input id="q-note" placeholder="{L['note']}" style="margin-bottom:24px">
<button class="btn" id="q-send" type="button">Send on WhatsApp →</button></div>
<div class="phone"><div class="scr"><div class="who">{name}</div><div class="bub2">{L['hello']}</div><div class="bub" id="q-bub"></div></div></div>
</section>
<section class="split" id="visit"><div class="sclip"><div class="simg"></div></div><div class="spanel"><h2>{L['visit']}</h2><p>{visit_p}</p><a class="btn" href="{maps}" target="_blank" rel="noopener">Get directions →</a></div></section>
<div class="feats">{feats}</div>
<div class="wm">{name}</div>
<footer><span>Instagram · WhatsApp · Google Maps</span><span>Concept preview · vision-flow.me</span></footer>
<script>
(()=>{{const fit=()=>{{const w=document.querySelector('.wm');if(!w)return;const max=Math.min(1180,document.documentElement.clientWidth-36);let f=260;w.style.fontSize=f+'px';for(let i=0;i<4;i++){{const cw=w.getBoundingClientRect().width/((new DOMMatrix(getComputedStyle(w).transform)).a||1);if(cw<=max)break;f=Math.max(28,Math.floor(f*max/cw)-1);w.style.fontSize=f+'px'}}document.body.dataset.ready=1}};fit();document.fonts.ready.then(fit);document.fonts.addEventListener&&document.fonts.addEventListener('loadingdone',fit);addEventListener('load',fit);addEventListener('resize',fit)}})();
(function(){{
 var WA='{wa_num}',picked=[],bub=document.getElementById('q-bub'),N=document.getElementById('q-name'),W=document.getElementById('q-when'),T=document.getElementById('q-note'),tm;
 function msg(){{var m='Hi {jname}! '+(picked.length?'{L['want']} '+picked.join(', ')+'.':'{L['want0']}');
   if(W.value.trim())m+='\\n{L['when_l']}: '+W.value.trim();if(T.value.trim())m+='\\n'+T.value.trim();if(N.value.trim())m+='\\n- '+N.value.trim();return m}}
 function upd(){{bub.classList.add('typing');clearTimeout(tm);tm=setTimeout(function(){{bub.textContent=msg();bub.classList.remove('typing')}},180)}}
 var chips=[].slice.call(document.querySelectorAll('.chip'));
 chips.forEach(function(c){{c.addEventListener('click',function(){{var on=c.getAttribute('aria-pressed')!=='true',t=c.dataset.t||(c.dataset.t=c.textContent);c.setAttribute('aria-pressed',on);
   picked=on?picked.concat(t):picked.filter(function(x){{return x!==t}});upd()}})}});
 document.querySelectorAll('.card[data-item]').forEach(function(a){{a.addEventListener('click',function(){{chips.forEach(function(c){{if(c.textContent===a.dataset.item&&c.getAttribute('aria-pressed')!=='true')c.click()}})}})}});
 [N,W,T].forEach(function(i){{i.addEventListener('input',upd)}});
 document.getElementById('q-send').addEventListener('click',function(){{if(WA){{var w=window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(msg()),'_blank');if(w)w.opener=null}}
   else if(window.lifeSay)lifeSay('Concept preview: on your site this opens WhatsApp to {jname} with this message ready to send.')}});
 bub.textContent=msg();
 /* round badge: repeat the name as often as it fits, then space it to close the circle exactly (no overlap) */
 (function(){{var bt=document.getElementById('bt');if(!bt)return;var fit=function(){{var one=bt.getAttribute('data-one');bt.textContent=one;
   var L=bt.getComputedTextLength(),C=2*Math.PI*56-2,n=Math.max(1,Math.floor(C/L));bt.textContent=Array(n+1).join(one);
   bt.setAttribute('textLength',C.toFixed(1));bt.setAttribute('lengthAdjust','spacing')}};fit();document.fonts&&document.fonts.ready.then(fit)}})();
 /* moving ribbon: scroll exactly one repeat of the text so the loop is seamless. Checks motion settings itself
    (this script runs before life.py adds .life-on, so testing that class here meant the ribbon never moved). */
 if(!(matchMedia('(prefers-reduced-motion: reduce)').matches||navigator.webdriver||/[?&]still/.test(location.search))){{
  var wt=document.getElementById('wt'),go=function(){{var per=Math.round(wt.getNumberOfChars()/6),w=per>0?wt.getSubStringLength(0,per):600,x=0,last=0;
   (function step(ts){{if(last)x=(x+(ts-last)*0.045)%w;last=ts;wt.setAttribute('startOffset',(-x).toFixed(1));requestAnimationFrame(step)}})(0)}};
  document.fonts&&document.fonts.ready?document.fonts.ready.then(go):go()}}
}})();
</script>
</body></html>'''
    if not live:
        return html
    life = globals().get('add_life')  # in the workbench, exec life.py into the same namespace first
    if life is None:
        from life import add_life as life
    return life(html, accent=acc, reveal='.h2,.card,.ask>div,.phone,.sclip,.spanel,.feat,.wm', words='h1', tilt='.card,.phone',
                    magnet='.btn', parallax='.himg,.simg', zoom='.himg', nav='nav', spin='.badge svg', marquee='.top', float='.num')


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
