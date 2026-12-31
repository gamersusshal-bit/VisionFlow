/* Glass rims follow the pointer, the home page's message drop, the price adder, and the contact form, which opens
   WhatsApp or email with the message typed out. */
(function(){
  if(matchMedia('(hover: hover)').matches)document.addEventListener('pointermove',function(e){
    var g=e.target.closest&&e.target.closest('.glass');if(!g)return;var r=g.getBoundingClientRect();
    g.style.setProperty('--px',(e.clientX-r.left)+'px');g.style.setProperty('--py',(e.clientY-r.top)+'px')},{passive:true});

  var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* menu closes on a tap outside or Escape */
  document.querySelectorAll('.menu').forEach(function(m){document.addEventListener('click',function(e){if(!m.contains(e.target))m.open=false});m.addEventListener('keydown',function(e){if(e.key==='Escape'){m.open=false;m.firstElementChild.focus()}})});

  /* home: the chosen message flies into the silver, which gives way to the three things we build */
  var st=document.getElementById('stage');
  if(st){
    var DROPS=[
      ['Are you open on Sunday?','Riya asks on your website at 9:41 pm.','Yes, 10 to 4 on Sunday. Is 10:30 good for you?','Riya, Sunday 10:30','Booked, with a reminder set'],
      ['How much for a 2BHK?','Arjun sends it from your interiors page.','It depends on rooms and materials. Is Saturday good for a visit?','Arjun, Saturday 11:00','Site visit, quote to follow'],
      ['Can I move my appointment?','Fatima taps the chat on your website.','Of course. Would 4:00 or 5:30 tomorrow be better?','Fatima, tomorrow 5:30','Old time freed for someone else']],
      open=st.querySelector('.open'),done=document.getElementById('done'),cv=st.querySelector('.scene canvas'),heart=st.querySelector('.heart'),objs=st.querySelectorAll('.obj'),again=document.getElementById('again'),from=null,busy=false;
    done.inert=true;
    var state=function(s){st.dataset.state=s;open.inert=s==='split';done.inert=s!=='split';if(cv.away)cv.away(s==='split');};
    st.querySelectorAll('.drop').forEach(function(b){b.addEventListener('click',function(){
      if(busy)return;busy=true;from=b;var d=DROPS[b.dataset.i];
      var part=function(){['asked','d-w','d-a','d-f','d-n'].forEach(function(id,i){document.getElementById(id).textContent=d[i]});state('split');again.focus({preventScroll:true});
        if(innerWidth<=860)scrollTo({top:0,behavior:'auto'});busy=false;
        if(!calm){var h=heart.getBoundingClientRect();objs.forEach(function(o,i){var q=o.getBoundingClientRect();o.animate([{transform:'translate('+(h.left-q.left-q.width/2)+'px,'+(h.top-q.top-q.height/2)+'px) scale(.15) rotate(-50deg)',opacity:0},{transform:'none',opacity:1}],{duration:950,delay:120+i*170,easing:'cubic-bezier(.2,.9,.25,1.08)',fill:'backwards'})})}};
      if(calm||!b.animate)return part();
      var r=b.getBoundingClientRect(),h0=heart.getBoundingClientRect(),c=[h0.left,h0.top],f=b.cloneNode(true);f.className='drop fly';f.setAttribute('aria-hidden','true');f.tabIndex=-1;f.style.left=r.left+'px';f.style.top=r.top+'px';f.style.width=r.width+'px';document.body.append(f);b.style.visibility='hidden';
      var x=c[0]-r.left-r.width/2,y=c[1]-r.top-r.height/2;
      f.animate([{transform:'none',opacity:1},{transform:'translate('+x*.55+'px,'+(y*.55-46)+'px) scale(.9)',opacity:1,offset:.55},{transform:'translate('+x+'px,'+y+'px) scale(.12)',opacity:0}],{duration:680,easing:'cubic-bezier(.45,.05,.55,.95)',fill:'forwards'});
      setTimeout(function(){if(cv.pulse)cv.pulse()},520);;setTimeout(function(){f.remove();b.style.visibility='';part()},1080)})});
    again.addEventListener('click',function(){state('open');if(from)from.focus({preventScroll:true})});
  }

  /* prices: add up a setup. Both plans together cost about 20% less, with one setup fee */
  var ca=document.getElementById('calc');
  if(ca){var rs=function(n){return '₹'+n.toLocaleString('en-IN')},id=function(x){return document.getElementById(x)};
    var sum=function(){var v=function(k){return +ca.querySelector('input[name='+k+']:checked').value},w=v('w'),a=v('a'),c=v('c'),both=a&&c,mo=both?Math.round((a+c)*.81/100)*100-1:a+c,set=a?15000:c?1000:0,L=[],from=w||a===24999;
      if(w)L.push(['Website, from',rs(w)]);if(set)L.push(['Setup, once',rs(set)]);if(mo)L.push([(both?'First month, about':a===24999?'First month, from':'First month'),rs(mo)]);if(!L.length)L.push(['Nothing chosen yet','₹0']);
      id('c-now').textContent=rs(w+set+mo);id('c-mo').textContent=rs(mo);id('c-l').replaceChildren.apply(id('c-l'),L.map(function(r){var o=document.createElement('div'),t=document.createElement('dt'),d=document.createElement('dd');t.textContent=r[0];d.textContent=r[1];o.append(t,d);return o}));
      id('c-f').textContent=[w?'Website prices start from this figure. You pay half of it before we begin.':'',both?'Both plans together cost about 20% less, with one setup fee.':'',(mo&&!both&&!w)?'No GST is added. Stop any time.':''].filter(Boolean).join(' ')};
    ca.addEventListener('input',sum);ca.addEventListener('submit',function(e){e.preventDefault()});sum()}

  var form=document.getElementById('cf');if(!form)return;
  var MAIL='visionflow.in@gmail.com',WA='https://wa.me/917383933606',done=document.getElementById('ok');
  var want=new URLSearchParams(location.search).get('need'),op=want&&/^[a-z]+$/.test(want)&&form.querySelector('option[data-k="'+want+'"]');if(op)op.selected=true;
  function val(id){return document.getElementById(id).value.trim()}
  function mailto(s,b){return 'mailto:'+MAIL+'?subject='+encodeURIComponent(s)+'&body='+encodeURIComponent(b)}
  function open_(u){var w=window.open(u,'_blank');if(w){try{w.opener=null}catch(_){}return true}return false}
  function say(before,href,label,after){done.hidden=false;done.textContent=before;var a=document.createElement('a');a.href=href;a.className='link';a.textContent=label;done.append(a,after)}
  form.addEventListener('submit',function(e){
    e.preventDefault();var first=null;
    [['f-name','e-name','Write your name'],['f-biz','e-biz','Write your business name'],['f-msg','e-msg','Write a line about what you need']].forEach(function(f){
      var el=document.getElementById(f[0]),bad=!el.value.trim();document.getElementById(f[1]).textContent=bad?f[2]:'';el.setAttribute('aria-invalid',bad);if(bad&&!first)first=el});
    if(first){first.focus();return}
    var t='Hi Vision Flow, I am '+val('f-name')+' from '+val('f-biz')+'.\nI need: '+val('f-need')+'.\n\n'+val('f-msg'),subj='Enquiry from '+val('f-biz');
    if(e.submitter&&e.submitter.value==='mail'){
      say('Opening an email with your message ready. Nothing opened? Use ',mailto(subj,t),'your email app','.');
      /* on computers, Gmail's compose window; on phones, the mail app */
      if(!(matchMedia('(pointer: fine)').matches&&open_('https://mail.google.com/mail/?view=cm&fs=1&to='+encodeURIComponent(MAIL)+'&su='+encodeURIComponent(subj)+'&body='+encodeURIComponent(t))))location.href=mailto(subj,t);
      return}
    var link=WA+'?text='+encodeURIComponent(t);say('Opening WhatsApp with your message ready. Just press send. Nothing opened? ',link,'Tap here','.');
    if(!open_(link))location.href=link;
  });
})();
