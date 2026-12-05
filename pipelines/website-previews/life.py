# Life layer for every website preview and client site: motion and small interactions so no page ships static.
# Same feel as vision-flow.me (scroll reveals, tilt, cursor glow, count-ups, progress bar), plus:
#   word-by-word headline rise, slow hero zoom and scroll parallax, magnetic buttons with a light sweep,
#   a nav that hides on scroll down and returns on scroll up, smooth FAQ opening, looping marquees,
#   a continuously turning badge, live "open now" chips from opening hours, and a toast for demo actions.
#
# add_life(html, accent='#1f6bff', **cfg) -> html   (injects CSS before </head>, JS before </body>)
#   cfg keys (CSS selectors, all optional):
#     reveal   elements that fade up as they scroll in (staggered by position among siblings)
#     words    headlines split into words that rise one by one on load
#     tilt     cards that tilt toward the pointer
#     magnet   buttons that lean toward the pointer
#     parallax elements that drift slower than the page (data-speed attr overrides, default .12)
#     zoom     hero images that ease in from a slight zoom on load
#     count    elements whose numbers count up when seen
#     nav      the header that hides on scroll down and gains a shadow once scrolled
#     spin     elements that turn slowly forever (round badges)
#     float    elements that bob gently (floating tags, info cards)
#     marquee  strips whose first child scrolls in a loop (content is duplicated by JS)
#   Opening hours: any element with data-hours='[["Mon-Sat","10:00","20:30"],["Sun","10:00","14:00"]]'
#   gets its text replaced with "Open now · until 8:30 pm" / "Closed · opens 10:00 am" (Asia/Kolkata time).
#
# Screenshots: Playwright sets navigator.webdriver, so the layer switches to a still mode (everything visible,
# no animation) and the emailed JPG never shows half-faded sections. Reduced-motion users get the same.
#
# inline_images(html) -> html  turns file:// image URLs into data: URIs so one HTML file works as a live link.

import base64, json, mimetypes, re

LIFE_CSS = r'''
:root{--life-acc:#1f6bff}
html{scroll-behavior:smooth}
.life-on [data-reveal]{opacity:0;transform:translateY(28px);transition:opacity .8s cubic-bezier(.2,.7,.2,1) var(--d,0s),transform .9s cubic-bezier(.2,.7,.2,1) var(--d,0s)}
.life-on [data-reveal].in{opacity:1;transform:none}
.lw{display:inline-block;overflow:hidden;vertical-align:top;padding:.14em .12em .22em;margin:-.14em -.12em -.22em}
.lw.done{overflow:visible}
.lw>i{display:inline-block;font-style:inherit}
.life-on .lw>i{transform:translateY(105%);transition:transform .9s cubic-bezier(.2,.75,.15,1) var(--d,0s)}
.life-on .lw.in>i{transform:none}
.life-on [data-zoom]{animation:lifeZoom 2.4s cubic-bezier(.2,.7,.2,1) both}
@keyframes lifeZoom{from{transform:scale(1.12);filter:saturate(.7)}to{transform:scale(1);filter:none}}
[data-zoomwrap]{overflow:hidden}
[data-tilt]{transform-style:preserve-3d;will-change:transform}
[data-magnet]{position:relative;overflow:hidden;transition:transform .35s cubic-bezier(.2,.7,.2,1),box-shadow .3s}
[data-magnet]::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.38) 50%,transparent 70%);transform:translateX(-120%);transition:transform .7s ease;pointer-events:none}
[data-magnet]:hover::after{transform:translateX(120%)}
[data-magnet]:hover{box-shadow:0 14px 30px -14px var(--life-acc)}
.life-on [data-spin]{animation:lifeSpin 26s linear infinite}
.life-on [data-float]{animation:lifeFloat 5.5s ease-in-out var(--fd,0s) infinite alternate}
@keyframes lifeFloat{from{translate:0 -6px}to{translate:0 8px}}
@keyframes lifeSpin{to{rotate:360deg}}
[data-marquee]{overflow:hidden;white-space:nowrap}
.life-on [data-marquee]>.lm{display:inline-block;animation:lifeMarq var(--mq,38s) linear infinite}
[data-marquee]:hover>.lm{animation-play-state:paused}
@keyframes lifeMarq{to{transform:translateX(-50%)}}
[data-navlife]{transition:transform .45s cubic-bezier(.2,.7,.2,1),box-shadow .3s,background .3s}
[data-navlife].life-hide{transform:translateY(-110%)}
[data-navlife].life-scrolled{box-shadow:0 10px 30px -18px rgba(0,0,0,.35)}
details[open]>*:not(summary){animation:lifeOpen .45s cubic-bezier(.2,.7,.2,1)}
@keyframes lifeOpen{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
.life-hours{display:inline-flex;align-items:center;gap:8px}
.life-hours::before{content:"";width:8px;height:8px;border-radius:50%;background:#9aa3ad}
.life-hours.open::before{background:#22c55e;box-shadow:0 0 0 0 rgba(34,197,94,.6);animation:lifePulse 1.8s infinite}
@keyframes lifePulse{70%{box-shadow:0 0 0 9px rgba(34,197,94,0)}100%{box-shadow:0 0 0 0 rgba(34,197,94,0)}}
.life-glow{position:fixed;left:0;top:0;width:520px;height:520px;border-radius:50%;pointer-events:none;z-index:0;opacity:0;transition:opacity .5s;background:radial-gradient(circle,color-mix(in srgb,var(--life-acc) 14%,transparent),transparent 62%);mix-blend-mode:multiply;will-change:transform}
.life-bar{position:fixed;top:0;left:0;right:0;height:3px;z-index:999;transform-origin:0 50%;transform:scaleX(0);background:var(--life-acc);pointer-events:none}
.life-toast{position:fixed;left:50%;bottom:24px;z-index:1000;transform:translate(-50%,30px);opacity:0;background:#111;color:#fff;font:500 14px/1.4 system-ui,sans-serif;padding:12px 18px;border-radius:12px;max-width:min(92vw,440px);text-align:center;transition:.4s cubic-bezier(.2,.7,.2,1);pointer-events:none}
.life-toast.on{opacity:1;transform:translate(-50%,0)}
@media (prefers-reduced-motion: reduce){.life-glow,.life-bar{display:none}}
'''

LIFE_JS = r'''
(function(cfg){
  var root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches||navigator.webdriver||/[?&]still/.test(location.search),
      fine=matchMedia('(pointer: fine)').matches,$=function(s){return s?[].slice.call(document.querySelectorAll(s)):[]};
  if(!reduce)root.classList.add('life-on');

  /* toast, used by demo-only actions */
  var toast=document.createElement('div');toast.className='life-toast';toast.setAttribute('role','status');document.body.appendChild(toast);var tt;
  window.lifeSay=function(t){toast.textContent=t;toast.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('on')},2800)};

  /* live open/closed chip from data-hours (Indian time) */
  var DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  function inDays(spec,d){return spec.split(',').some(function(p){var r=p.trim().split('-');if(r.length<2)return DAYS.indexOf(r[0].trim())===d;var a=DAYS.indexOf(r[0].trim()),b=DAYS.indexOf(r[1].trim());return a<=b?d>=a&&d<=b:d>=a||d<=b})}
  function fmt(t){var h=+t.split(':')[0],m=t.split(':')[1];return ((h%12)||12)+(m==='00'?'':':'+m)+(h<12?' am':' pm')}
  function hours(){$('[data-hours]').forEach(function(el){try{
    var H=JSON.parse(el.getAttribute('data-hours')),now=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Kolkata'})),d=now.getDay(),mins=now.getHours()*60+now.getMinutes(),toM=function(t){var p=t.split(':');return +p[0]*60+ +p[1]};
    var today=H.filter(function(r){return inDays(r[0],d)}),open=today.filter(function(r){return mins>=toM(r[1])&&mins<toM(r[2])})[0];
    el.classList.add('life-hours');el.classList.toggle('open',!!open);
    if(open){el.textContent='Open now · until '+fmt(open[2])}
    else{var next=today.filter(function(r){return mins<toM(r[1])})[0];
      if(next)el.textContent='Closed now · opens '+fmt(next[1]);
      else{for(var k=1;k<8;k++){var nd=(d+k)%7,nr=H.filter(function(r){return inDays(r[0],nd)})[0];if(nr){el.textContent='Closed now · opens '+(k===1?'tomorrow ':DAYS[nd]+' ')+fmt(nr[1]);break}}}}
  }catch(e){}})}
  hours();setInterval(hours,60000);

  /* marquees: duplicate the content so the loop is seamless */
  $(cfg.marquee).forEach(function(el){el.setAttribute('data-marquee','');var w=document.createElement('span');w.className='lm';w.innerHTML=el.innerHTML+el.innerHTML;el.innerHTML='';el.appendChild(w)});
  $(cfg.spin).forEach(function(el){el.setAttribute('data-spin','')});
  $(cfg.float).forEach(function(el,i){el.setAttribute('data-float','');el.style.setProperty('--fd',(-i*1.3)+'s')});
  if(reduce)return;

  /* headline words rise one by one */
  $(cfg.words).forEach(function(h){
    var k=0;(function split(n){[].slice.call(n.childNodes).forEach(function(c){
      if(c.nodeType===3){var f=document.createDocumentFragment();c.nodeValue.split(/(\s+)/).forEach(function(w){
        if(!w)return;if(/^\s+$/.test(w)){f.appendChild(document.createTextNode(w));return}
        var s=document.createElement('span');s.className='lw';s.style.setProperty('--d',(.15+k++*.07)+'s');var i=document.createElement('i');i.textContent=w;s.appendChild(i);f.appendChild(s)});
        n.replaceChild(f,c)}else if(c.nodeType===1&&!/^(SVG|BR)$/i.test(c.tagName))split(c)})})(h);
    requestAnimationFrame(function(){requestAnimationFrame(function(){$('.lw').forEach(function(s){s.classList.add('in')})})});
    /* once the words have risen, stop clipping so script fonts and glows are never cut at the edges */
    setTimeout(function(){$('.lw').forEach(function(s){s.classList.add('done')})},1300+k*70);
  });

  /* slow zoom-in of hero images */
  $(cfg.zoom).forEach(function(el){el.setAttribute('data-zoom','');if(el.parentElement)el.parentElement.setAttribute('data-zoomwrap','')});

  /* reveal on scroll */
  if('IntersectionObserver' in window){
    var els=$(cfg.reveal).filter(function(el){return el.getBoundingClientRect().top>innerHeight*.85});
    els.forEach(function(el){var i=el.parentElement?[].indexOf.call(el.parentElement.children,el):0;el.style.setProperty('--d',(Math.min(i,6)*.09)+'s');el.setAttribute('data-reveal','')});
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var el=e.target;io.unobserve(el);el.classList.add('in');
      setTimeout(function(){el.removeAttribute('data-reveal');el.classList.remove('in');el.style.removeProperty('--d')},1500)})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    els.forEach(function(el){io.observe(el)});
  }

  /* parallax, progress bar, nav */
  var par=$(cfg.parallax),nav=$(cfg.nav)[0],bar=document.createElement('div'),lastY=scrollY,ticking=false;
  bar.className='life-bar';document.body.appendChild(bar);if(nav)nav.setAttribute('data-navlife','');
  function onScroll(){ticking=false;var y=scrollY,h=root.scrollHeight-innerHeight;bar.style.transform='scaleX('+(h>0?y/h:0)+')';
    par.forEach(function(el){var r=el.getBoundingClientRect(),sp=+(el.getAttribute('data-speed')||.12),c=r.top+r.height/2-innerHeight/2;el.style.translate='0 '+(-c*sp).toFixed(1)+'px'});
    if(nav){nav.classList.toggle('life-scrolled',y>20);nav.classList.toggle('life-hide',y>lastY&&y>innerHeight*.6);}lastY=y}
  addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();

  if(fine){
    /* cursor glow */
    var g=document.createElement('div');g.className='life-glow';document.body.appendChild(g);var x=-999,y=-999,tx=x,ty=y,on=false;
    addEventListener('pointermove',function(e){tx=e.clientX;ty=e.clientY;if(!on){on=true;x=tx;y=ty;g.style.opacity=1}},{passive:true});
    document.addEventListener('mouseleave',function(){on=false;g.style.opacity=0});
    (function loop(){x+=(tx-x)*.14;y+=(ty-y)*.14;g.style.transform='translate3d('+(x-260)+'px,'+(y-260)+'px,0)';requestAnimationFrame(loop)})();
    /* tilt */
    $(cfg.tilt).forEach(function(el){el.setAttribute('data-tilt','');
      el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;
        el.style.transition='transform .12s ease-out';el.style.transform='perspective(1000px) rotateX('+(-py*6).toFixed(2)+'deg) rotateY('+(px*7).toFixed(2)+'deg) translateY(-6px)'});
      el.addEventListener('pointerleave',function(){el.style.transition='transform .6s cubic-bezier(.2,.7,.2,1)';el.style.transform=''})});
    /* magnetic buttons */
    $(cfg.magnet).forEach(function(el){el.setAttribute('data-magnet','');
      el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();el.style.transform='translate('+((e.clientX-r.left-r.width/2)*.25).toFixed(1)+'px,'+((e.clientY-r.top-r.height/2)*.35).toFixed(1)+'px)'});
      el.addEventListener('pointerleave',function(){el.style.transform=''})});
  }

  /* count-ups */
  if('IntersectionObserver' in window&&cfg.count){
    var cio=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;cio.unobserve(e.target);var nodes=[];
      (function walk(n){n.childNodes.forEach(function(c){if(c.nodeType===3&&/\d/.test(c.nodeValue))nodes.push(c);else if(c.nodeType===1)walk(c)})})(e.target);
      nodes.forEach(function(tn){var orig=tn.nodeValue,nums=[];orig.replace(/\d[\d,]*/g,function(m){nums.push(+m.replace(/,/g,''));return m});var t0=performance.now();
        (function step(now){var k=Math.min(1,(now-t0)/1200),ea=1-Math.pow(1-k,3),i=0;tn.nodeValue=orig.replace(/\d[\d,]*/g,function(){return Math.round(nums[i++]*ea).toLocaleString('en-IN')});
          if(k<1)requestAnimationFrame(step);else tn.nodeValue=orig})(t0)})})},{threshold:.6});
    $(cfg.count).forEach(function(el){cio.observe(el)});
  }
})(window.LIFE||{});
'''


def add_life(html, accent='#1f6bff', **cfg):
    css = f'<style>{LIFE_CSS.replace("--life-acc:#1f6bff", "--life-acc:" + accent)}</style>'
    js = f'<script>window.LIFE={json.dumps(cfg)};</script><script>{LIFE_JS}</script>'
    html = html.replace('</head>', css + '</head>', 1)
    i = html.rfind('</body>')
    return html[:i] + js + html[i:] if i >= 0 else html + js


def inline_images(html, max_px=1400):
    """Swap file:// image URLs for data: URIs (resized JPEG) so the HTML can be shared as one live link."""
    from PIL import Image
    import io
    cache = {}

    def sub(m):
        path = m.group(1)
        if path not in cache:
            try:
                im = Image.open(path).convert('RGB'); im.thumbnail((max_px, max_px))
                b = io.BytesIO(); im.save(b, 'JPEG', quality=80)
                cache[path] = 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
            except Exception:
                cache[path] = 'file://' + path
        return cache[path]
    return re.sub(r'file://(/[^)"\'\s]+\.(?:jpe?g|png|webp))', sub, html)
