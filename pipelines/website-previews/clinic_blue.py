"""Clinic template "blue" (added 3 Dec 2026, from the owner's medical-site reference).

Layout: hero card with a big headline + blue photo panel, statement band,
numbered service cards, "why choose us", doctor, FAQ, visit.

NMC-safe by design (see pipelines/NEEDS.md, dental/physio row):
- no testimonials, star ratings, before/after or "best/painless" wording
- facts only from the clinic's own public listing or site
- every photo is a labelled placeholder

Usage: html = clinic_blue(data, imgs) where imgs maps 'hero','thumb','why',
'doctor','wide' to image URLs or data: URIs. Lead data never lives in this repo.
"""
import html as _h

E = _h.escape

ICON = {
    'tooth': '<path d="M7 3c-2.5 0-4 2-4 4.5 0 3 1.5 4.5 2 7.5.4 2.6 1 6 2.6 6 1.8 0 1.6-5 4.4-5s2.6 5 4.4 5c1.6 0 2.2-3.4 2.6-6 .5-3 2-4.5 2-7.5C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3z"/>',
    'phone': '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    'chat': '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    'pin': '<path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    'arrow': '<path d="M5 12h14M13 6l6 6-6 6"/>',
    'cal': '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    'user': '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    'menu': '<path d="M4 8h16M4 16h16"/>',
    'scan': '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16"/>',
    'plus': '<path d="M12 5v14M5 12h14"/>',
    'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
}


def ic(name, size=18, sw=1.8):
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" '
            f'stroke="currentColor" stroke-width="{sw}" stroke-linecap="round" '
            f'stroke-linejoin="round" aria-hidden="true">{ICON[name]}</svg>')


CSS = r"""
:root{--bg:#e8eef9;--card:#fff;--ink:#0b0e14;--blue:#2259ff;--blue2:#5a86ff;--soft:#eef3ff;
--muted:#657089;--line:#dfe6f3;--r:28px}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{background:var(--bg);color:var(--ink);font:16px/1.55 'Manrope',system-ui,sans-serif;-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}
img{display:block;max-width:100%}
.wrap{width:min(1240px,100% - 32px);margin:16px auto;display:grid;gap:16px}
.card{background:var(--card);border-radius:var(--r);position:relative;overflow:hidden}
h1,h2,h3,.disp{font-family:'Outfit',sans-serif;font-weight:400;letter-spacing:-.035em;line-height:.95}
.pill{display:inline-flex;align-items:center;gap:10px;border-radius:999px;font-weight:600;font-size:14px;white-space:nowrap}
.btn{background:var(--blue);color:#fff;padding:6px 6px 6px 22px;box-shadow:0 10px 24px -10px rgba(34,89,255,.7)}
.btn .dot{width:38px;height:38px;border-radius:50%;background:#fff;color:var(--blue);display:grid;place-items:center}
.ph{position:absolute;font:600 10px/1 'Manrope';letter-spacing:.06em;text-transform:uppercase;background:rgba(11,14,20,.55);color:#fff;padding:6px 9px;border-radius:999px;backdrop-filter:blur(6px);z-index:3}
.orb{display:inline-block;width:.74em;height:.74em;border-radius:50%;vertical-align:-.02em;margin:0 .02em;
background:radial-gradient(circle at 32% 28%,#fff 0 6%,#9fbaff 14%,#3d6dff 42%,#0a2fd1 78%,#071f94);box-shadow:0 .08em .25em rgba(34,89,255,.45)}
/* hero */
.hero{display:grid;grid-template-columns:1.02fr 1fr;min-height:640px}
.hl{padding:22px 28px 28px;display:flex;flex-direction:column}
nav{display:flex;align-items:center;gap:18px}
.logo{display:flex;align-items:center;gap:10px;font:600 16px 'Outfit';letter-spacing:-.01em;white-space:nowrap}
.logo i{width:34px;height:34px;border-radius:50%;background:var(--blue);color:#fff;display:grid;place-items:center}
.nav{display:flex;gap:6px;margin-left:auto}
.nav a{border:1px solid var(--line);padding:9px 16px;font-size:13px;font-weight:600;border-radius:999px;background:#fff}
.nav a.c{background:var(--ink);color:#fff;border-color:var(--ink)}
.hero h1{font-size:clamp(58px,8.4vw,116px);margin:auto 0 0;padding-top:48px}
.sub{display:flex;gap:28px;align-items:flex-end;margin-top:18px}
.sub p{font-size:14.5px;color:var(--muted);max-width:330px}
.sub p b{color:var(--ink)}
.stats{margin-top:28px;display:grid;grid-template-columns:170px 1fr;gap:14px;background:var(--soft);border-radius:22px;padding:10px}
.thumb{border-radius:16px;overflow:hidden;position:relative;min-height:118px;background:#cfdbf5 center/cover}
.thumb .lbl{position:absolute;left:10px;bottom:10px;color:#fff;font-size:12px;font-weight:700;text-shadow:0 1px 8px rgba(0,0,0,.5)}
.nums{display:grid;grid-template-columns:repeat(3,1fr);align-items:center;padding:8px 8px 8px 0}
.nums small{grid-column:1/-1;font-size:12px;color:var(--muted);margin-bottom:6px}
.n b{display:block;font:400 38px/1 'Outfit';color:var(--blue);letter-spacing:-.03em}
.n span{font-size:12px;color:var(--muted);line-height:1.3;display:block;margin-top:6px}
.hr{margin:10px;border-radius:24px;background:var(--blue) center/cover;color:#fff;position:relative;overflow:hidden;min-height:560px}
.hr::before{content:"";position:absolute;inset:0;background:linear-gradient(200deg,rgba(34,89,255,.94) 0%,rgba(34,89,255,.55) 38%,rgba(34,89,255,0) 70%),linear-gradient(0deg,rgba(10,30,120,.45),transparent 40%)}
.hrtop{position:relative;z-index:2}.hr .tag,.hr .hrtxt,.hr .hrfoot{z-index:2}
.hrtop{display:flex;justify-content:space-between;align-items:flex-start;padding:22px 22px 0}
.addr{display:flex;gap:8px;font-size:13px;line-height:1.35;max-width:220px;opacity:.95}
.circles{display:flex;gap:8px}
.circles a{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:var(--ink)}
.circles a.l{background:rgba(255,255,255,.25);backdrop-filter:blur(8px)}
.hrtxt{position:absolute;right:28px;top:120px;max-width:300px;text-align:left}
.hrtxt h3{font-size:34px;line-height:1;margin-bottom:12px}
.hrtxt p{font-size:13.5px;opacity:.9}
.tag{position:absolute;display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.88);color:var(--ink);font-size:13px;font-weight:600;padding:8px 14px 8px 8px;border-radius:999px;backdrop-filter:blur(8px);box-shadow:0 8px 24px -12px rgba(0,0,0,.4)}
.tag i{width:8px;height:8px;border-radius:50%;background:var(--ink);margin-left:6px}
.hrfoot{position:absolute;left:22px;right:22px;bottom:20px;display:flex;justify-content:space-between;align-items:flex-end;font-size:12.5px}
.hrfoot .hours{background:rgba(255,255,255,.16);backdrop-filter:blur(10px);border-radius:16px;padding:10px 14px;line-height:1.4}
/* statement */
.state{text-align:center;padding:84px 24px 76px;background:#fff radial-gradient(circle at 50% 0,#f2f6ff,transparent 60%)}
.state .k{font-size:12px;color:var(--muted);letter-spacing:.08em;text-transform:uppercase}
.state h2{font-size:clamp(30px,3.6vw,48px);max-width:960px;margin:18px auto 0;line-height:1.08;letter-spacing:-.03em}
.state h2 b{font-weight:600}
.chip{display:inline-flex;vertical-align:middle;align-items:center;justify-content:center;width:1.7em;height:1em;border-radius:999px;background:var(--soft);color:var(--blue);margin:0 .12em}
.state p{max-width:520px;margin:22px auto 26px;font-size:14.5px;color:var(--muted)}
/* services */
.svc{padding:36px 28px 28px}
.svh{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;margin-bottom:24px}
.svh h2{font-size:clamp(36px,4vw,54px)}
.svh h2 small{font:500 13px 'Manrope';letter-spacing:0;color:var(--muted);margin-left:8px;vertical-align:middle}
.svh p{max-width:340px;font-size:14px;color:var(--muted)}
.svh p a{display:block;margin-top:8px;color:var(--blue);font-weight:700;text-decoration:underline}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.s{background:#fff;border:1px solid var(--line);border-radius:22px;padding:18px;min-height:220px;display:flex;flex-direction:column;position:relative;overflow:hidden}
.s .num{font:200 72px/1 'Outfit';color:transparent;-webkit-text-stroke:1.2px #b9c8ea;letter-spacing:-.04em}
.s h3{font:600 16px 'Manrope';letter-spacing:0;display:flex;gap:8px;align-items:center;margin-top:18px}
.s h3 svg{color:var(--blue)}
.s p{font-size:13px;color:var(--muted);margin-top:8px}
.s .row{margin-top:auto;padding-top:14px;display:flex;justify-content:space-between;font-size:12.5px;font-weight:700}
.s .row a:first-child{color:var(--blue);text-decoration:underline}
.promo{background:var(--blue);color:#fff;border:0;background-image:radial-gradient(circle at 78% 78%,#7fa2ff 0 9%,transparent 9.5%),radial-gradient(circle at 46% 92%,#5c86ff 0 13%,transparent 13.5%),radial-gradient(circle at 92% 40%,#4a78ff 0 7%,transparent 7.5%),radial-gradient(circle at 20% 110%,#3b6bff 0 22%,transparent 22.5%)}
.promo .disp{font-size:34px;color:transparent;-webkit-text-stroke:1px rgba(255,255,255,.85)}
.promo p{color:rgba(255,255,255,.85);max-width:190px}
.photo{grid-column:span 2;background:#cfdbf5 center/cover;padding:0;min-height:220px;border:0}
.also{margin-top:14px;font-size:13.5px;color:var(--muted)}
.also b{color:var(--ink)}
/* why */
.why{display:grid;grid-template-columns:1fr 1fr;gap:16px;background:transparent;overflow:visible}
.wl{background:var(--blue) center/cover;border-radius:var(--r);min-height:520px;color:#fff;position:relative;overflow:hidden}
.wl::before{content:"";position:absolute;inset:0;background:linear-gradient(160deg,rgba(34,89,255,.95) 0%,rgba(34,89,255,.5) 34%,rgba(34,89,255,0) 62%)}
.wl h2,.wl .by{position:relative;z-index:2}.wl .tag,.wl .ph{z-index:2}
.wl h2{font-size:56px;padding:30px 30px 0}
.wl .by{font-size:11px;letter-spacing:.08em;text-transform:uppercase;padding:10px 30px;opacity:.9}
.wr{background:#fff;border-radius:var(--r);padding:30px;display:grid;grid-template-columns:1fr 1fr;gap:30px 24px;align-content:start}
.wr .k{grid-column:1/-1;font-size:12px;color:var(--muted)}
.st b{display:block;font:300 64px/1 'Outfit';letter-spacing:-.04em}
.st b em{font-style:normal;color:var(--blue)}
.st h4{font-size:14px;margin:10px 0 6px}
.st p{font-size:13px;color:var(--muted)}
.fact{grid-column:1/-1;border-top:1px solid var(--line);padding-top:18px;font-size:13.5px;color:var(--muted)}
.fact b{color:var(--ink)}
/* doctor + faq */
.duo{display:grid;grid-template-columns:.9fr 1.1fr;gap:16px;background:transparent;overflow:visible}
.doc{background:#fff;border-radius:var(--r);padding:12px;display:grid;grid-template-columns:200px 1fr;gap:22px;align-items:center}
.doc .pic{border-radius:20px;min-height:250px;background:#cfdbf5 center/cover;position:relative;overflow:hidden}
.doc h3{font-size:34px}
.doc .q{font-size:12px;color:var(--blue);font-weight:700;letter-spacing:.06em;text-transform:uppercase;margin-bottom:10px}
.doc p{font-size:14px;color:var(--muted);margin-top:12px;padding-right:16px}
.faq{background:#fff;border-radius:var(--r);padding:26px 28px}
.faq h3{font-size:34px;margin-bottom:12px}
details{border-top:1px solid var(--line);padding:14px 0}
details:last-child{border-bottom:1px solid var(--line)}
summary{list-style:none;display:flex;justify-content:space-between;gap:16px;font-weight:700;font-size:15px;cursor:pointer}
summary::-webkit-details-marker{display:none}
summary span{color:var(--blue);flex:none}
details p{font-size:14px;color:var(--muted);margin-top:8px}
/* visit */
.visit{background:var(--ink);color:#fff;display:grid;grid-template-columns:1.2fr 1fr;gap:28px;padding:40px}
.visit h2{font-size:clamp(44px,5.4vw,76px)}
.visit .lead{color:#aab4cc;margin:16px 0 26px;max-width:460px;font-size:15px}
.acts{display:flex;flex-wrap:wrap;gap:10px}
.ghost{border:1px solid #39425a;padding:14px 20px}
.hrs{background:#151a26;border-radius:22px;padding:22px}
.hrs div{display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid #252c3d;font-size:14px}
.hrs div:last-child{border:0}
.hrs .a{color:#aab4cc;font-size:13.5px;margin-top:12px;display:flex;gap:8px;line-height:1.45}
footer{font-size:12px;color:var(--muted);text-align:center;padding:6px 16px 26px;line-height:1.6}
footer b{color:var(--ink)}
@media (max-width:980px){
.hero,.why,.duo,.visit{grid-template-columns:1fr}
.hr{min-height:520px}
.grid{grid-template-columns:1fr 1fr}
.nav a:not(.c){display:none}
}
@media (max-width:620px){
.wrap{width:calc(100% - 20px);margin:10px auto;gap:10px}
.hl{padding:16px 16px 18px}
.hero h1{padding-top:30px;font-size:clamp(50px,15vw,70px)}
.sub{flex-direction:column;align-items:flex-start;gap:16px}
.stats{grid-template-columns:1fr}
.thumb{min-height:130px}
.n b{font-size:30px}
.hr{margin:8px;min-height:500px}
.hrtxt{left:20px;right:20px;top:96px}
.hrtxt h3{font-size:28px}
.tag{font-size:12px}
.hr .t0{left:20px!important;top:250px!important}.hr .t1{right:20px!important;left:auto!important;top:300px!important}.hr .t2{display:none}
.hrfoot{flex-direction:column;align-items:flex-start;gap:10px}.hrfoot .hours{white-space:nowrap}
.grid{grid-template-columns:1fr}
.photo{grid-column:auto}
.svc{padding:26px 16px 16px}
.svh{flex-direction:column;align-items:flex-start}
.wr{grid-template-columns:1fr 1fr;padding:22px;gap:22px 16px}
.st b{font-size:46px}
.wl h2{font-size:44px;padding:24px 22px 0}.wl .by{padding:8px 22px}
.doc{grid-template-columns:1fr}
.doc .pic{min-height:280px}
.doc .txt{padding:0 8px 10px}
.faq{padding:22px 18px}
.visit{padding:28px 20px}
.state{padding:56px 18px 50px}
}
"""


def _live(html, **cfg):
    """Adds the life layer (life.py). In the workbench, exec life.py into the same namespace first."""
    life = globals().get('add_life')
    if life is None:
        from life import add_life as life
    return life(html, **cfg)


def clinic_blue(d, imgs):
    """d keys: name, short, headline (with '{o}' where the orb goes), intro,
    addr_short, addr, phone, wa (digits), maps, hours[list of (days, time)],
    stats[list of (num, label)], panel_title, panel_text, tags[3],
    statement (html allowed: <b>, {chip}), statement_p, services[list of
    (icon, title, text)], also, why_title, why_by, why_tags[3], why[list of
    (num, suffix, title, text)], fact, doctor{name, quals, text}, faq[list of (q, a)]."""
    wa = f"https://wa.me/{d['wa']}?text=" + "Hi%2C%20I%27d%20like%20to%20book%20an%20appointment"
    tel = 'tel:+' + d['wa']
    bg = lambda k: f"background-image:url('{imgs[k]}')" if imgs.get(k) else ''
    PH = '<span class="ph" style="{pos}">Placeholder photo</span>'

    stats = ''.join(f'<div class="n"><b>{E(a)}</b><span>{E(b)}</span></div>' for a, b in d['stats'])
    tagpos = ['left:26px;top:300px', 'right:40px;top:380px', 'left:90px;top:440px']
    tags = ''.join(f'<div class="tag t{i}" style="{p}"><i></i>{E(t)}</div>' for i, (t, p) in enumerate(zip(d['tags'], tagpos)))
    hours_short = '<br>'.join(f'{E(a)} · {E(b)}' for a, b in d['hours'])

    cards, n = [], 0
    for i, (icon, title, text) in enumerate(d['services']):
        if i == 1:
            cards.append(f'<div class="s promo"><div class="disp">{E(d["short"])}</div>'
                         f'<p>{E(d.get("promo", "Everything from a routine check-up to full-mouth implant planning, in one clinic."))}</p></div>')
        n += 1
        cards.append(f'<div class="s"><div class="num">{n:02d}</div><h3>{ic(icon,17)}{E(title)}</h3>'
                     f'<p>{E(text)}</p><div class="row"><a href="{wa}">Ask on WhatsApp</a><a href="#visit">Visit</a></div></div>')
    cards.append(f'<div class="s photo" style="{bg("wide")}">{PH.format(pos="right:12px;top:12px")}</div>')

    wtags = ['left:30px;top:250px', 'right:34px;top:330px', 'left:70px;bottom:70px']
    why_tags = ''.join(f'<div class="tag" style="{p}"><i></i>{E(t)}</div>' for t, p in zip(d['why_tags'], wtags))
    why = ''.join(f'<div class="st"><b>{E(a)}<em>{E(s)}</em></b><h4>{E(t)}</h4><p>{E(x)}</p></div>' for a, s, t, x in d['why'])
    faq = ''.join(f'<details{" open" if i == 0 else ""}><summary>{E(q)}<span>{ic("plus",18)}</span></summary><p>{E(a)}</p></details>'
                  for i, (q, a) in enumerate(d['faq']))
    hrs = ''.join(f'<div><span>{E(a)}</span><span>{E(b)}</span></div>' for a, b in d['hours'])
    doc = d['doctor']
    headline = E(d['headline']).replace('{o}', '<span class="orb"></span>').replace('\n', '<br>')
    statement = d['statement'].replace('{chip}', f'<span class="chip">{ic("scan",16)}</span>')

    html = f"""<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(d['name'])} · {E(d.get('area', 'Kalyan Nagar'))}, Bengaluru (concept preview)</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@200;300;400;500;600&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>{CSS}</style></head><body>
<div class="wrap">

<section class="card hero">
 <div class="hl">
  <nav><a class="logo" href="#"><i>{ic('tooth',17)}</i>{E(d['name'])}</a>
   <div class="nav"><a href="#services">Treatments</a><a href="#doctor">Doctor</a><a href="#faq">FAQ</a><a class="c" href="#visit">Contact</a></div></nav>
  <h1>{headline}</h1>
  <div class="sub"><a class="pill btn" href="{wa}">Book an appointment<span class="dot">{ic('cal',17)}</span></a>
   <p>{d['intro']}</p></div>
  <div class="stats"><div class="thumb" style="{bg('thumb')}"><span class="lbl">Inside the clinic</span>{PH.format(pos="left:8px;top:8px")}</div>
   <div class="nums"><small>A few facts about us</small>{stats}</div></div>
 </div>
 <div class="hr" style="{bg('hero')}">
  <div class="hrtop"><div class="addr">{ic('pin',16)}<span>{E(d['addr_short'])}</span></div>
   <div class="circles"><a href="{tel}" aria-label="Call">{ic('phone',17)}</a><a class="l" href="{wa}" aria-label="WhatsApp">{ic('chat',17)}</a><a href="{d['maps']}" aria-label="Directions">{ic('pin',17)}</a></div></div>
  <div class="hrtxt"><h3>{E(d['panel_title'])}</h3><p>{E(d['panel_text'])}</p></div>
  {tags}
  <div class="hrfoot"><div class="hours">{hours_short}</div>{PH.format(pos="position:static")}</div>
 </div>
</section>

<section class="card state" id="about">
 <div class="k">{E(d['name'])}</div>
 <h2>{statement}</h2>
 <p>{E(d['statement_p'])}</p>
 <a class="pill btn" href="#doctor">Meet the doctor<span class="dot">{ic('user',17)}</span></a>
</section>

<section class="card svc" id="services">
 <div class="svh"><h2>{E(d.get('svc_h', 'Our treatments'))}<small>{{ what we offer }}</small></h2>
  <p>{E(d.get('svc_p', 'General, cosmetic and implant dentistry for the whole family, planned on digital scans.'))}<a href="{wa}">Ask about a treatment</a></p></div>
 <div class="grid">{''.join(cards)}</div>
 <p class="also"><b>Also:</b> {E(d['also'])}</p>
</section>

<section class="card why">
 <div class="wl" style="{bg('why')}"><h2>{E(d['why_title'])}</h2><div class="by">{E(d['why_by'])}</div>{why_tags}
  {PH.format(pos="right:14px;bottom:14px")}</div>
 <div class="wr"><div class="k">{{ Good to know }}</div>{why}<div class="fact">{d['fact']}</div></div>
</section>

<section class="card duo" id="doctor">
 <div class="doc"><div class="pic" style="{bg('doctor')}">{PH.format(pos="left:10px;top:10px")}</div>
  <div class="txt"><div class="q">About the doctor</div><h3>{E(doc['name'])}</h3><p><b>{E(doc['quals'])}</b></p><p>{E(doc['text'])}</p></div></div>
 <div class="faq" id="faq"><h3>Common questions</h3>{faq}</div>
</section>

<section class="card visit" id="visit">
 <div><h2>Visit the clinic.</h2><p class="lead">{E(d['addr'])}. Message us on WhatsApp to request an appointment time, or call the clinic.</p>
  <div class="acts"><a class="pill btn" href="{wa}">WhatsApp us<span class="dot">{ic('chat',17)}</span></a>
   <a class="pill ghost" href="{tel}">{ic('phone',16)} {E(d['phone'])}</a><a class="pill ghost" href="{d['maps']}">{ic('pin',16)} Directions</a></div></div>
 <div class="hrs">{hrs}<div class="a">{ic('pin',16)}<span>{E(d['addr'])}</span></div></div>
</section>

<footer><b>Concept preview by Vision Flow</b>. Images are placeholders. Details are taken from {E(d.get('source', "the clinic's public Google listing and earlier website"))}.<br>
Information only: this page does not promise treatment results.</footer>
</div></body></html>"""
    return _live(html, accent='#2259ff', reveal='.card:not(.hero),.s,.n,details', words='h1', tilt='.s,.card.why', magnet='.pill', parallax='.thumb,.pic', zoom='.hr', count='.n b', float='.orb,.tag')

