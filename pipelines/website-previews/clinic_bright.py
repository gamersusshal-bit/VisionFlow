"""Clinic template "bright" (added 3 Dec 2026, from the owner's second dental reference).

Layout: top info bar, nav, hero with headline + appointment-request bar and a
floating doctor card, 4 service icons, about collage with checklist, "your
visit" steps + timings card, facts strip, doctor + FAQ, visit, footer.

NMC-safe: the reference's "2500+ happy patients", star ratings, "98% satisfaction"
and "95% success rate" are deliberately replaced with plain facts and visit steps.
No testimonials, before/after or outcome claims. Photos are labelled placeholders.

Usage: html = clinic_bright(d, imgs); imgs keys: hero, about, round1, round2, why.
"""
import html as _h

E = _h.escape

I = {
    'tooth': '<path d="M7 3c-2.5 0-4 2-4 4.5 0 3 1.5 4.5 2 7.5.4 2.6 1 6 2.6 6 1.8 0 1.6-5 4.4-5s2.6 5 4.4 5c1.6 0 2.2-3.4 2.6-6 .5-3 2-4.5 2-7.5C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3z"/>',
    'phone': '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    'pin': '<path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    'cal': '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    'user': '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    'check': '<circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><path d="M7.5 12.5l3 3 6-6.5" stroke="#fff"/>',
    'arrow': '<path d="M5 12h14M13 6l6 6-6 6"/>',
    'sparkle': '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    'kid': '<circle cx="12" cy="7" r="3.5"/><path d="M6 21v-4a6 6 0 0 1 12 0v4M9.5 6.5h.01M14.5 6.5h.01"/>',
    'implant': '<path d="M8 3h8l-1 6H9z"/><path d="M10 9v3h4V9M9.5 13h5M10 15.5h4M10.5 18h3M11 20.5h2"/>',
    'shield': '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    'scan': '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16"/>',
    'chev': '<path d="M6 9l6 6 6-6"/>',
    'award': '<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8"/>',
}


def ic(n, s=20, sw=1.7):
    return (f'<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
            f'stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{I[n]}</svg>')


CSS = r"""
:root{--navy:#0a1a4a;--blue:#1f6bff;--blue2:#e8f0ff;--sky:#f3f7ff;--ink:#2b3654;--muted:#66708a;--line:#e3e9f5}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{font:15.5px/1.6 'Plus Jakarta Sans',system-ui,sans-serif;color:var(--ink);background:#fff;-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}
.w{width:min(1180px,100% - 40px);margin:0 auto}
h1,h2,h3{color:var(--navy);font-weight:800;letter-spacing:-.025em;line-height:1.1}
h1 span,h2 span{color:var(--blue)}
.badge{display:inline-flex;align-items:center;gap:8px;background:var(--blue2);color:var(--blue);font-size:12.5px;font-weight:700;padding:6px 12px;border-radius:999px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:9px;background:var(--blue);color:#fff;font-weight:700;font-size:14px;padding:13px 22px;border-radius:10px;box-shadow:0 12px 24px -12px rgba(31,107,255,.8);border:0;cursor:pointer;font-family:inherit;white-space:nowrap}
.btn.o{background:#fff;color:var(--blue);border:1.5px solid var(--line);box-shadow:none}
.ph{position:absolute;z-index:4;font:700 10px/1 'Plus Jakarta Sans';letter-spacing:.06em;text-transform:uppercase;background:rgba(10,26,74,.6);color:#fff;padding:6px 9px;border-radius:999px}
/* top + nav */
.top{background:var(--sky);font-size:12.5px;color:var(--ink)}
.top .w{display:flex;gap:26px;padding:9px 0;align-items:center}
.top span{display:flex;align-items:center;gap:7px}.top svg{color:var(--blue)}
.top .r{margin-left:auto}
header{position:sticky;top:0;z-index:20;background:rgba(255,255,255,.94);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
header .w{display:flex;align-items:center;gap:30px;height:74px}
.logo{display:flex;align-items:center;gap:10px}
.logo svg{color:var(--blue)}
.logo b{display:block;font-size:19px;color:var(--navy);letter-spacing:-.02em;line-height:1}
.logo small{display:block;font-size:9.5px;font-weight:700;letter-spacing:.28em;color:var(--blue);margin-top:4px}
nav{display:flex;gap:30px;margin-left:auto;font-size:14px;font-weight:600;color:var(--navy)}
nav a.on{color:var(--blue);box-shadow:inset 0 -2px var(--blue);padding-bottom:24px;margin-bottom:-24px}
/* hero */
.hero{background:linear-gradient(180deg,#fff 0%,var(--sky) 100%);position:relative;overflow:hidden}
.hero::after{content:"";position:absolute;right:-120px;top:-60px;width:720px;height:720px;border-radius:50%;background:radial-gradient(circle,#dfe9ff 0%,rgba(223,233,255,0) 70%)}
.hero .w{display:grid;grid-template-columns:1.08fr .92fr;gap:30px;align-items:center;position:relative;z-index:2;min-height:560px}
.hero h1{font-size:clamp(40px,4.6vw,60px);margin:20px 0 18px}
.hero p.lead{font-size:16px;color:var(--muted);max-width:500px}
.bk{margin-top:34px;background:#fff;border-radius:16px;box-shadow:0 24px 50px -24px rgba(10,26,74,.28);padding:18px;display:grid;grid-template-columns:1fr 1fr 1fr auto;gap:14px;align-items:end;max-width:640px}
.bk label{display:flex;align-items:center;gap:7px;font-size:12.5px;font-weight:700;color:var(--navy);margin-bottom:8px}
.bk label svg{color:var(--blue)}
.bk input,.bk select{width:100%;font:inherit;font-size:13px;color:var(--ink);border:1px solid var(--line);border-radius:9px;padding:11px 12px;background:#fff;appearance:none}
.bk .btn{height:46px}
.bk .note{grid-column:1/-1;font-size:12px;color:var(--muted);display:none}
.bk.sent .note{display:block}
.hp{position:relative;align-self:end;height:540px}
.hp .img{position:absolute;inset:20px 0 0 30px;border-radius:200px 200px 0 0;background:#d6e2fb center/cover}
.fc{position:absolute;left:-10px;top:70px;z-index:3;background:#fff;border-radius:14px;padding:14px 16px;box-shadow:0 18px 40px -18px rgba(10,26,74,.35);display:flex;gap:12px;align-items:center;max-width:250px}
.fc i{width:42px;height:42px;border-radius:12px;background:var(--blue2);color:var(--blue);display:grid;place-items:center;flex:none}
.fc b{display:block;color:var(--navy);font-size:20px;line-height:1.1}
.fc small{font-size:12px;color:var(--muted);line-height:1.3;display:block}
.fc2{left:auto;right:-6px;top:auto;bottom:40px}
/* services */
.svc{padding:70px 0 40px}
.svc .w{display:grid;grid-template-columns:repeat(4,1fr);gap:24px}
.sv{text-align:center;padding:10px 12px}
.sv i{width:60px;height:60px;border-radius:16px;background:var(--blue2);color:var(--blue);display:grid;place-items:center;margin:0 auto 16px}
.sv h3{font-size:17px;margin-bottom:8px}
.sv p{font-size:13.5px;color:var(--muted)}
/* about */
.about{padding:60px 0}
.about .w{display:grid;grid-template-columns:1fr 1fr;gap:60px;align-items:center}
.col{position:relative;height:470px}
.col .blob{position:absolute;inset:40px 40px 0 60px;background:var(--blue2);border-radius:46% 54% 40% 60%/50% 40% 60% 50%}
.col .main{position:absolute;left:90px;right:70px;top:0;bottom:0;border-radius:24px 24px 0 0;background:#d6e2fb center/cover}
.col .rd{position:absolute;width:150px;height:150px;border-radius:50%;border:6px solid #fff;box-shadow:0 14px 30px -14px rgba(10,26,74,.4);background:#d6e2fb center/cover;z-index:2}
.col .r1{left:0;top:60px}.col .r2{right:0;bottom:70px;width:130px;height:130px}
.about h2,.why h2{font-size:clamp(32px,3.4vw,44px);margin:16px 0 16px}
.about p{color:var(--muted);max-width:480px}
.chk{display:grid;grid-template-columns:1fr 1fr;gap:12px 20px;margin:24px 0 30px;font-size:14px;font-weight:600;color:var(--navy)}
.chk div{display:flex;gap:9px;align-items:center}.chk svg{color:var(--blue);flex:none}
.acts{display:flex;gap:12px;flex-wrap:wrap}
/* why */
.why{padding:60px 0 70px}
.why .w{display:grid;grid-template-columns:1fr .9fr 1fr;gap:30px;align-items:center}
.why p.lead{color:var(--muted)}
.steps{margin-top:24px;display:grid;gap:16px}
.step{display:flex;gap:14px}
.step b{width:32px;height:32px;border-radius:50%;background:var(--blue);color:#fff;display:grid;place-items:center;font-size:13px;flex:none}
.step h4{color:var(--navy);font-size:14.5px}
.step p{font-size:13px;color:var(--muted)}
.wimg{position:relative;height:440px}
.wimg::before{content:"";position:absolute;inset:60px 0 0;background:var(--blue2);border-radius:30px}
.wimg .img{position:absolute;inset:0 20px 0;background:#d6e2fb center/cover;border-radius:24px 24px 0 0}
.tc{background:#fff;border:1px solid var(--line);border-radius:18px;padding:26px;box-shadow:0 24px 50px -28px rgba(10,26,74,.35)}
.tc h3{font-size:22px}
.tc>p{font-size:13.5px;color:var(--muted);margin:8px 0 18px}
.tr{display:flex;justify-content:space-between;gap:10px;padding:11px 0;border-bottom:1px solid var(--line);font-size:13.5px}
.tr span:first-child{display:flex;gap:9px;align-items:center;font-weight:700;color:var(--navy)}
.tr svg{color:var(--blue)}
.tr span:last-child{color:var(--muted);text-align:right}
.tc .btn{width:100%;margin-top:18px}
/* facts */
.facts{background:var(--sky);padding:34px 0}
.facts .w{display:grid;grid-template-columns:repeat(4,1fr)}
.f{text-align:center;padding:4px 10px;border-left:1px solid var(--line)}
.f:first-child{border:0}
.f svg{color:var(--blue)}
.f b{display:block;font-size:28px;color:var(--navy);font-weight:800;letter-spacing:-.02em;margin-top:6px}
.f span{font-size:13px;color:var(--muted)}
/* doctor + faq */
.duo{padding:80px 0 50px}
.duo .w{display:grid;grid-template-columns:1fr 1.1fr;gap:40px;align-items:start}
.doc{background:var(--sky);border-radius:22px;padding:30px}
.doc .who{display:flex;gap:16px;align-items:center;margin-bottom:18px}
.doc .who i{width:56px;height:56px;border-radius:50%;background:var(--blue);color:#fff;display:grid;place-items:center;flex:none}
.doc h3{font-size:24px}
.doc .q{font-size:13px;color:var(--blue);font-weight:700}
.dl{display:grid;gap:10px;font-size:14px}
.dl div{display:flex;gap:10px}.dl svg{color:var(--blue);flex:none;margin-top:2px}
.faq h2{font-size:34px;margin:14px 0 16px}
details{border:1px solid var(--line);border-radius:12px;padding:14px 16px;margin-bottom:10px;background:#fff}
summary{list-style:none;display:flex;justify-content:space-between;gap:14px;font-weight:700;color:var(--navy);font-size:14.5px;cursor:pointer}
summary::-webkit-details-marker{display:none}
summary svg{color:var(--blue);flex:none;transition:.2s}
details[open] summary svg{transform:rotate(180deg)}
details p{font-size:13.5px;color:var(--muted);margin-top:8px}
/* visit */
.visit{padding:20px 0 70px}
.vb{background:var(--navy);color:#fff;border-radius:24px;padding:44px;display:grid;grid-template-columns:1.2fr 1fr;gap:30px;align-items:center;position:relative;overflow:hidden}
.vb::after{content:"";position:absolute;right:-80px;bottom:-120px;width:340px;height:340px;border-radius:50%;background:rgba(31,107,255,.35)}
.vb h2{color:#fff;font-size:clamp(30px,3.4vw,42px)}
.vb p{color:#b9c3dd;margin:12px 0 24px;max-width:470px}
.vb .acts{position:relative;z-index:2}
.vb .btn.o{background:transparent;color:#fff;border-color:#33447a}
.vl{position:relative;z-index:2;display:grid;gap:14px;font-size:14px;color:#dbe2f3}
.vl div{display:flex;gap:10px}.vl svg{color:#8fb0ff;flex:none;margin-top:2px}
footer{border-top:1px solid var(--line);padding:22px 0 30px;font-size:12px;color:var(--muted);text-align:center;line-height:1.7}
footer b{color:var(--navy)}
@media (max-width:980px){
.top .w>span:nth-child(2){display:none}
nav{display:none}header .btn{margin-left:auto}
.hero .w,.about .w,.duo .w,.vb{grid-template-columns:1fr}
.why .w{grid-template-columns:1fr 1fr}.wimg{display:none}
.svc .w{grid-template-columns:1fr 1fr}
.hp{height:460px}
}
@media (max-width:620px){
.w{width:calc(100% - 32px)}
.top .r{display:none}
header .w{height:64px;gap:12px}.logo b{font-size:16px}.logo small{letter-spacing:.2em}
header .btn{padding:10px 14px;font-size:13px}
.hero .w{min-height:0;padding-top:36px;gap:10px}
.bk{grid-template-columns:1fr;padding:16px}
.hp{height:420px;margin:10px -4px 0}
.hp .img{inset:20px 0 0 0}
.fc{left:8px;top:16px}.fc.fc2{left:auto;top:auto;right:8px;bottom:24px}
.svc{padding:46px 0 20px}.svc .w{gap:10px}
.about{padding:40px 0}.about .w{gap:30px}
.col{height:360px}.col .main{left:50px;right:30px}.col .rd{width:110px;height:110px}.col .r2{width:96px;height:96px}
.chk{grid-template-columns:1fr}
.why{padding:40px 0}.why .w{grid-template-columns:1fr}
.facts .w{grid-template-columns:1fr 1fr;gap:20px 0}.f:nth-child(3){border:0}
.duo{padding:50px 0 30px}
.vb{padding:30px 22px}
}
"""


def _live(html, **cfg):
    """Adds the life layer (life.py). In the workbench, exec life.py into the same namespace first."""
    life = globals().get('add_life')
    if life is None:
        from life import add_life as life
    return life(html, **cfg)


def clinic_bright(d, imgs):
    """d keys: name1, name2, phone, tel, addr, addr_short, maps, hours_top,
    hours[list of (day, time)], badge, h1a, h1b, lead, treatments[list for the select],
    fc1(num, label), fc2(num, label), services[4 x (icon, title, text)],
    about_h(a, b), about_p, checks[4], why_h(a, b), why_p, steps[3 x (title, text)],
    facts[4 x (icon, num, label)], doctor{name, role, items[list]}, faq[(q, a)]."""
    bg = lambda k: f"background-image:url('{imgs[k]}')" if imgs.get(k) else ''
    PH = lambda pos: f'<span class="ph" style="{pos}">Placeholder photo</span>'
    tel = d['tel']
    opts = ''.join(f'<option>{E(t)}</option>' for t in d['treatments'])
    svc = ''.join(f'<div class="sv"><i>{ic(a, 28)}</i><h3>{E(b)}</h3><p>{E(c)}</p></div>' for a, b, c in d['services'])
    chk = ''.join(f'<div>{ic("check", 20)}{E(c)}</div>' for c in d['checks'])
    steps = ''.join(f'<div class="step"><b>{i}</b><div><h4>{E(a)}</h4><p>{E(b)}</p></div></div>'
                    for i, (a, b) in enumerate(d['steps'], 1))
    hrs = ''.join(f'<div class="tr"><span>{ic("cal", 16)}{E(a)}</span><span>{E(b)}</span></div>' for a, b in d['hours'])
    facts = ''.join(f'<div class="f">{ic(a, 26)}<b>{E(b)}</b><span>{E(c)}</span></div>' for a, b, c in d['facts'])
    dl = ''.join(f'<div>{ic("check", 18)}<span>{E(x)}</span></div>' for x in d['doctor']['items'])
    faq = ''.join(f'<details{" open" if i == 0 else ""}><summary>{E(q)}{ic("chev", 18)}</summary><p>{E(a)}</p></details>'
                  for i, (q, a) in enumerate(d['faq']))
    js = ("document.querySelector('.bk').addEventListener('submit',function(e){e.preventDefault();"
          "this.classList.add('sent');});")

    html = f"""<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(d['name1'])} {E(d['name2'])} · {E(d.get('area', 'Rajajinagar'))}, Bengaluru (concept preview)</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>{CSS}</style></head><body>
<div class="top"><div class="w"><span>{ic('phone', 14)}{E(d['phone'])}</span><span>{ic('pin', 14)}{E(d['addr_short'])}</span>
<span class="r">{ic('clock', 14)}{E(d['hours_top'])}</span></div></div>
<header><div class="w"><a class="logo" href="#">{ic('tooth', 34, 1.6)}<span><b>{E(d['name1'])}</b><small>{E(d['name2'])}</small></span></a>
<nav><a class="on" href="#">Home</a><a href="#about">About</a><a href="#services">Treatments</a><a href="#doctor">Doctor</a><a href="#visit">Contact</a></nav>
<a class="btn" href="#book">{ic('cal', 16)}Book Appointment</a></div></header>

<section class="hero"><div class="w">
 <div><span class="badge">{ic('tooth', 14)}{E(d['badge'])}</span>
  <h1>{E(d['h1a'])}<br><span>{E(d['h1b'])}</span></h1>
  <p class="lead">{E(d['lead'])}</p>
  <form class="bk" id="book"><div><label>{ic('user', 15)}Your name</label><input placeholder="Full name"></div>
   <div><label>{ic('phone', 15)}Phone number</label><input placeholder="Mobile number" inputmode="tel"></div>
   <div><label>{ic('tooth', 15)}Treatment</label><select><option>Choose treatment</option>{opts}</select></div>
   <button class="btn" type="submit">{ic('cal', 16)}Request</button>
   <p class="note">Concept preview: on the real site this request goes straight to the clinic, which calls you back to confirm a time.</p></form>
 </div>
 <div class="hp"><div class="img" style="{bg('hero')}"></div>{PH('left:14px;bottom:14px')}
  <div class="fc"><i>{ic('award', 22)}</i><div><b>{E(d['fc1'][0])}</b><small>{E(d['fc1'][1])}</small></div></div>
  <div class="fc fc2"><i>{ic(d.get('fc2_icon', 'kid'), 22)}</i><div><b>{E(d['fc2'][0])}</b><small>{E(d['fc2'][1])}</small></div></div></div>
</div></section>

<section class="svc" id="services"><div class="w">{svc}</div></section>

<section class="about" id="about"><div class="w">
 <div class="col"><div class="blob"></div><div class="main" style="{bg('about')}"></div>
  <div class="rd r1" style="{bg('round1')}"></div><div class="rd r2" style="{bg('round2')}"></div>{PH('left:100px;bottom:14px')}</div>
 <div><span class="badge">About our clinic</span><h2>{E(d['about_h'][0])}<br><span>{E(d['about_h'][1])}</span></h2>
  <p>{E(d['about_p'])}</p><div class="chk">{chk}</div>
  <div class="acts"><a class="btn" href="#doctor">Meet the doctor {ic('arrow', 16)}</a><a class="btn o" href="#services">Our treatments</a></div></div>
</div></section>

<section class="why"><div class="w">
 <div><span class="badge">Your visit</span><h2>{E(d['why_h'][0])}<br><span>{E(d['why_h'][1])}</span></h2>
  <p class="lead">{E(d['why_p'])}</p><div class="steps">{steps}</div></div>
 <div class="wimg"><div class="img" style="{bg('why')}"></div>{PH('left:34px;top:14px')}</div>
 <div class="tc"><h3>Clinic timings</h3><p>{E(d.get('timing_note', 'Morning and evening sessions. Please call ahead for an appointment.'))}</p>{hrs}
  <a class="btn" href="{tel}">{ic('phone', 16)}Call {E(d['phone'])}</a></div>
</div></section>

<section class="facts"><div class="w">{facts}</div></section>

<section class="duo" id="doctor"><div class="w">
 <div class="doc"><div class="who"><i>{ic('user', 26)}</i><div><div class="q">About the doctor</div><h3>{E(d['doctor']['name'])}</h3></div></div>
  <p style="font-size:14px;color:var(--muted);margin-bottom:16px">{E(d['doctor']['role'])}</p><div class="dl">{dl}</div></div>
 <div class="faq"><span class="badge">FAQ</span><h2>Common questions</h2>{faq}</div>
</div></section>

<section class="visit" id="visit"><div class="w"><div class="vb">
 <div><h2>Visit the clinic</h2><p>{E(d.get('visit_p', 'Call during clinic hours to book a time. Morning and evening sessions, Monday to Saturday.'))}</p>
  <div class="acts"><a class="btn" href="{tel}">{ic('phone', 16)}Call the clinic</a><a class="btn o" href="{d['maps']}">{ic('pin', 16)}Get directions</a></div></div>
 <div class="vl"><div>{ic('pin', 18)}<span>{E(d['addr'])}</span></div><div>{ic('clock', 18)}<span>{E(d['hours_top'])}<br>{E(d.get('sunday', 'Sunday closed'))}</span></div>
  <div>{ic('phone', 18)}<span>{E(d['phone'])}</span></div></div>
</div></div></section>

<footer><div class="w"><b>Concept preview by Vision Flow</b>. Images are placeholders. Details come from {E(d.get('source', "the clinic's public Google listing and the doctor's Practo profile"))}.<br>
Information only: this page does not promise treatment results.</div></footer>
<script>{js}</script>
</body></html>"""
    return _live(html, accent='#1f6bff', reveal='.svc .w>*,.col,.chk>*,.step,.wimg,.f,.doc,details,.vb', words='h1', tilt='.svc .w>*,.f', magnet='.btn', parallax='.wimg .img,.main', zoom='.hp .img', count='.f b', nav='header', float='.fc')

