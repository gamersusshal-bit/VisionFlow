/* What keeps the site moving: lines that flow behind every page, headings that rise word by word, streams of words that
   speed up as you scroll, and sections that play by themselves. Everything stops for reduced motion or the
   "Pause motion" button in the footer, rests off screen and in hidden tabs, and reads fine without scripts. */
(function(){
  var red=matchMedia('(prefers-reduced-motion: reduce)'),root=document.documentElement,kept=false;
  try{kept=localStorage.vfstill==='1'}catch(e){}
  var VF=window.VF={still:function(){return red.matches||kept}},btn=document.getElementById('still');
  function mark(){root.classList.toggle('still',VF.still());if(btn){btn.setAttribute('aria-pressed',kept);btn.textContent=kept?'Play motion':'Pause motion';btn.hidden=red.matches}document.dispatchEvent(new Event('vfstill'))}
  if(btn)btn.addEventListener('click',function(){kept=!kept;try{localStorage.vfstill=kept?'1':'0'}catch(e){}mark()});red.addEventListener&&red.addEventListener('change',mark);
  function $(q,r){return [].slice.call((r||document).querySelectorAll(q))}

  /* plays through n steps, one every ms (or a list: one time per step). Waits while the pointer or keyboard is on its buttons, and gives a longer rest after a choice. hold:[] keeps going under the pointer */
  VF.play=function(box,n,ms,go,o){o=o||{};var i=0,vis=false,hold=false,rest=0,t0=performance.now(),bs=o.buttons||$('button[aria-pressed]',box);
    function set(k,mine){i=(k+n)%n;bs.forEach(function(b,j){b.setAttribute('aria-pressed',j===i)});go(i,mine);t0=performance.now()+(mine?(o.rest||9000):0);rest=mine?1:0}
    bs.forEach(function(b,j){b.style.setProperty('--ms',(ms[j]||ms)+'ms');b.addEventListener('click',function(){set(j,true)})});
    (o.hold||bs.map(function(b){return b.parentElement}).filter(function(e,j,a){return a.indexOf(e)===j})).forEach(function(h){h.addEventListener('pointerenter',function(e){if(e.pointerType!=='touch'){hold=true;box.classList.add('held')}});h.addEventListener('pointerleave',function(){hold=false;t0=performance.now();box.classList.remove('held')})});
    box.addEventListener('focusin',function(e){if(e.target.matches(':focus-visible'))hold=true});box.addEventListener('focusout',function(){hold=false;t0=performance.now()});
    new IntersectionObserver(function(e){vis=e[0].isIntersecting;box.classList.toggle('playing',vis);t0=performance.now()},{threshold:.3}).observe(box);
    setInterval(function(){if(!vis||hold||document.hidden||VF.still())return;if(performance.now()-t0>=(ms[i]||ms)){set(i+1,false)}},120);return set};

  /* 1. flowing lines behind the page */
  var cv=document.createElement('canvas');cv.id='flow';cv.setAttribute('aria-hidden','true');document.body.prepend(cv);
  var g=cv.getContext('2d'),W=0,H=0,D=1,sy=scrollY,vel=0,T=0,last=0,px=.5,py=.5,tx=.5,ty=.5,tick=0;
  function size(){W=innerWidth;H=innerHeight;D=Math.min(1.5,devicePixelRatio||1);cv.width=W*D;cv.height=H*D;paint()}
  function tone(){var c=getComputedStyle(root);return [c.getPropertyValue('--glow').trim()||'#ecca8e',c.getPropertyValue('--dim').trim()||'#b4b8c1']}
  function paint(){if(!g)return;g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);var c=tone(),n=W<700?9:15,st=W<700?26:34,s=sy*.0011;
    for(var i=0;i<n;i++){var k=i/(n-1),y0=H*(.16+.72*k),gr=g.createLinearGradient(0,0,W,0),a=(.09+.27*Math.pow(Math.sin(k*Math.PI),2)).toFixed(3);
      gr.addColorStop(0,'transparent');gr.addColorStop(.25+.2*Math.sin(T*.2+k*4),c[i%3?1:0]);gr.addColorStop(1,'transparent');g.globalAlpha=+a;g.strokeStyle=gr;g.lineWidth=i%4?1:1.6;g.beginPath();
      for(var x=-20;x<=W+st;x+=st){var u=x/W,near=Math.exp(-Math.pow((u-px)*3.2,2))*(py-(y0/H))*H*.12,y=y0+Math.sin(u*3.1+T*.34+k*2.6+s*2.2)*H*.085+Math.sin(u*6.3-T*.22+k*5.2-s)*H*.035*(1+Math.min(1.6,Math.abs(vel)*.03))+near;x===-20?g.moveTo(x,y):g.lineTo(x,y)}
      g.stroke()}g.globalAlpha=1}
  addEventListener('resize',size,{passive:true});size();
  addEventListener('pointermove',function(e){tx=e.clientX/W;ty=e.clientY/H},{passive:true});

  /* 2. streams, tilt, scroll-linked pieces */
  var runs=$('.stream').map(function(el){var r=el.querySelector('.run');return{el:el,r:r,w:0,x:0,d:el.classList.contains('back')?1:-1,on:false}});
  runs.forEach(function(m){new IntersectionObserver(function(e){m.on=e[0].isIntersecting;m.w=m.r.firstElementChild.offsetWidth}).observe(m.el)});
  var lit=$('.lit').map(function(p){var w=p.textContent.split(/\s+/);p.setAttribute('role','text');p.textContent='';w.forEach(function(x,i){var s=document.createElement('span');s.textContent=x;p.append(s,i<w.length-1?' ':'')});return{p:p,s:[].slice.call(p.children)}});
  var paths=$('.path'),drift=$('.drift,.svc img'),dev=document.getElementById('device'),dx=0,dy=0;
  function place(){var h=innerHeight,q=VF.still();
    lit.forEach(function(l){var r=l.p.getBoundingClientRect(),k=q?1:(h*.86-r.top)/(h*.42+r.height*.6),n=l.s.length;l.s.forEach(function(s,i){s.style.opacity=Math.max(.16,Math.min(1,(k*n*1.15-i)/5))})});
    paths.forEach(function(p){var r=p.getBoundingClientRect();p.style.setProperty('--go',q?1:Math.max(0,Math.min(1,(h*.82-r.top)/(h*.42+(innerWidth<=860?r.height*.7:0)))).toFixed(3))});
    if(!q)drift.forEach(function(d){var r=d.parentElement.getBoundingClientRect();if(r.bottom<-80||r.top>h+80)return;d.style.setProperty('--py',(((r.top+r.height/2)/h-.5)*-26).toFixed(1)+'px')})}
  var top=document.querySelector('.top'),was=scrollY,dir=0;
  addEventListener('scroll',function(){var y=scrollY;vel+=(y-sy)*.5;sy=y;place();if(VF.still())paint();
    dir=y>was+4?1:y<was-4?-1:dir;was=y;if(top){var dock=y>innerHeight*.8;top.classList.toggle('dock',dock);top.classList.toggle('show',dock&&dir<0)}},{passive:true});
  addEventListener('resize',place,{passive:true});place();
  function loop(n){var dt=Math.min(.05,(n-last)/1000||.016);last=n;requestAnimationFrame(loop);if(document.hidden||VF.still())return;T+=dt;vel*=Math.exp(-dt*3.2);px+=(tx-px)*.04;py+=(ty-py)*.04;
    runs.forEach(function(m){if(!m.on||!m.w)return;m.x+=m.d*(46+Math.min(420,Math.abs(vel)*7))*dt;if(m.x<=-m.w)m.x+=m.w;if(m.x>0)m.x-=m.w;m.r.style.transform='translate3d('+m.x.toFixed(1)+'px,0,0)'});
    if(dev){dx+=((tx-.5)*9-dx)*.06;dy+=((ty-.5)*-6-dy)*.06;dev.style.transform='perspective(1500px) rotateY('+(dx-7).toFixed(2)+'deg) rotateX('+(dy+2).toFixed(2)+'deg)'}
    if(++tick%2===0)paint()}
  requestAnimationFrame(loop);

  /* 3. things rise as they arrive */
  function words(h){[].slice.call(h.childNodes).forEach(function(n){if(n.nodeType===3){var f=document.createDocumentFragment();n.textContent.split(/(\s+)/).forEach(function(x){if(!x)return;if(/^\s+$/.test(x)){f.append(' ');return}var o=document.createElement('span'),i=document.createElement('span');o.className='wd';i.textContent=x;o.append(i);f.append(o)});n.replaceWith(f)}else if(n.nodeType===1&&n.tagName!=='BR')words(n)})}
  var up=$('main section:not(.stage) h2');up.forEach(function(h){words(h);h.classList.add('risew');$('.wd>span',h).forEach(function(s,i){s.style.transitionDelay=Math.min(i*55,440)+'ms'})});
  var soft=$('.top2>p,.top2>div,.rows>li,.path>li,.tiles>li,.svc,.case .view,.case .about,.work>a,.sheet,.cmp,.pair>*,.room3,.trip,.who,.look,.calc,.faq,.auto,.ways>a,.reach form,.bits');
  soft.forEach(function(e){e.classList.add('rise');var s=[].indexOf.call(e.parentElement.children,e);e.style.setProperty('--d',Math.min(s,6)*70+'ms')});
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -9% 0px',threshold:.06});up.concat(soft).forEach(function(e){io.observe(e)});

  /* 4. sections that play by themselves */
  var room=document.getElementById('room');
  if(room){var R=$('.strip button',room),pg=document.getElementById('pages'),tell=document.getElementById('tell'),step=0,flip=0,id=function(x){return document.getElementById(x)};
    var turn=function(){if(VF.still()||document.hidden||!room.classList.contains('playing'))return;var n=pg.children.length;step=(step+1)%n;pg.style.transform='translate3d(0,-'+step*(100/n)+'%,0)'};
    VF.play(room,R.length,7800,function(i){var b=R[i],nm=b.querySelector('b').textContent;clearInterval(flip);room.classList.add('swap');
      setTimeout(function(){id('r-k').textContent=b.dataset.k;id('r-n').textContent=nm;id('r-a').textContent=b.dataset.a;id('r-b').textContent=b.dataset.b;id('r-c').textContent=b.dataset.c;id('r-u').href=b.dataset.u;
        step=0;pg.style.transition='none';pg.style.transform='none';pg.replaceChildren.apply(pg,b.dataset.p.split(',').map(function(p,j){var m=new Image();m.width=1200;m.height=750;m.alt=j?'':nm+' website';m.src='/assets/'+p+'.webp';return m}));void pg.offsetHeight;pg.style.transition='';room.classList.remove('swap');flip=setInterval(turn,2500)},VF.still()?0:300);
      var s=b.parentElement;s.scrollTo({left:b.offsetLeft-(s.clientWidth-b.offsetWidth)/2,behavior:VF.still()?'auto':'smooth'})},{hold:[room.querySelector('.stage3'),room.querySelector('.strip')],rest:14000});
    flip=setInterval(turn,2500)}
  /* the enquiry story tells itself: every card acts out its step while the line runs on to the next one */
  var trip=document.getElementById('trip');if(trip){
    var M=$('.mock',trip),ol=trip.querySelector('ol'),B=$('button',ol),MS=[5200,5800,4800,4600,5800],REST=3000,at=0,seen=false,wide=0;
    var tell=function(i,mine){at=i;M.forEach(function(m){m.classList.remove('on')});void trip.offsetWidth;M[i].classList.add('on');B.forEach(function(b,j){b.classList.toggle('done',j<i)});
      var H=ol.offsetHeight-56,y=function(k){return (B[k].parentElement.offsetTop+4.5)/H};ol.style.setProperty('--a',y(i));ol.style.setProperty('--b',i<B.length-1?y(i+1):1);ol.style.setProperty('--dur',MS[i]+(mine?REST:0)+'ms');trip.dataset.at=i;trip.dataset.run=trip.dataset.run==='1'?'0':'1'};
    /* on phones only the current step shows its sentence, so keep room for the longest one and the page below never jumps */
    var fit=function(){if(innerWidth===wide)return;wide=innerWidth;ol.style.minHeight='';if(innerWidth>860)return;var h=0;B.forEach(function(x,k){B.forEach(function(b,j){b.setAttribute('aria-pressed',j===k)});h=Math.max(h,ol.offsetHeight)});B.forEach(function(b,j){b.setAttribute('aria-pressed',j===at)});ol.style.minHeight=h+'px'};
    fit();addEventListener('resize',fit,{passive:true});if(document.fonts)document.fonts.ready.then(function(){wide=0;fit()});
    var go=VF.play(trip,M.length,MS,tell,{hold:[],rest:REST}),again=function(){if(seen&&!document.hidden)go(at,false)};
    new IntersectionObserver(function(e){var v=e[0].isIntersecting;if(v&&!seen){seen=true;again()}seen=v},{threshold:.3}).observe(trip);
    document.addEventListener('visibilitychange',again);document.addEventListener('vfstill',again)}
  var wh=document.getElementById('who');if(wh){var F=$('dl',wh);VF.play(wh,F.length,4200,function(i){F.forEach(function(m,j){m.classList.toggle('on',j===i)})})}
  var look=document.getElementById('look');if(look){var I=$('.frame img',look),L=$('.tabs button',look),tt=document.getElementById('look-t');I.forEach(function(m){m.loading='eager'});
    VF.play(look,I.length,2000,function(i){I.forEach(function(m,j){m.classList.toggle('on',j===i)});tt.textContent=L[i].dataset.t;var s=L[i].parentElement;if(s.scrollWidth>s.clientWidth)s.scrollTo({left:L[i].offsetLeft-(s.clientWidth-L[i].offsetWidth)/2,behavior:'smooth'})},{rest:7000})}
  $('.view').forEach(function(v){var im=v.querySelector('img'),b=$('.tabs button',v);VF.play(v,b.length,4200,function(i){var n=new Image();n.onload=function(){im.classList.add('out');setTimeout(function(){im.src=n.src;im.alt=b[i].dataset.alt;im.classList.remove('out')},VF.still()?0:240)};n.src=b[i].dataset.src},{hold:[v]})});
  mark();
})();
