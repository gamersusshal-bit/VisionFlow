/* The opening. 9:41 pm, a customer writes. The message melts into a drop of silver, the drop draws the ribbon,
   the lights come on and the page arrives. About four seconds, once per tab. Any scroll, tap or key skips it. */
(function(){
  var root=document.documentElement;if(!root.classList.contains('opens'))return;
  var stage=document.getElementById('stage'),cv=stage.querySelector('.scene canvas'),q=function(s){return stage.querySelector(s)},clock=q('.clock'),msg=q('.msg'),bead=q('.bead'),typed=document.getElementById('typed'),text=typed.textContent,T=[],over=false;
  function at(ms,f){T.push(setTimeout(f,ms))}
  function light(fast){root.classList.add('go');if(cv.birth)cv.birth(fast?700:1900);at(fast?1700:2500,end)}
  function end(){if(over===2)return;over=2;T.forEach(clearTimeout);root.classList.remove('opens','go');off();dispatchEvent(new Event('resize'))}
  function skip(e){if(over)return;if(e&&e.type==='keydown'&&/^(Shift|Control|Alt|Meta|Tab)$/.test(e.key))return;over=1;T.forEach(clearTimeout);T=[];[clock,msg,bead].forEach(function(x){x.getAnimations().forEach(function(a){a.cancel()});x.style.opacity=0});light(true)}
  var on=['wheel','touchmove','keydown','pointerdown'];function off(){on.forEach(function(n){removeEventListener(n,skip)})}on.forEach(function(n){addEventListener(n,skip,{passive:true})});
  scrollTo(0,0);typed.textContent='';
  var easy='cubic-bezier(.2,.8,.2,1)';
  function play(){
    clock.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:500,easing:easy,fill:'forwards'});
    at(350,function(){msg.animate([{opacity:0,transform:'translateY(24px) scale(.8)'},{opacity:1,transform:'none'}],{duration:480,easing:'cubic-bezier(.2,1.3,.4,1)',fill:'forwards'})});
    for(var i=1;i<=text.length;i++)(function(n){at(520+n*36+(n%5===0?30:0),function(){typed.textContent=text.slice(0,n)})})(i);
    var t=520+text.length*36+620;
    at(t,function(){clock.animate([{opacity:1},{opacity:0}],{duration:260,fill:'forwards'});
      var b=msg.getBoundingClientRect(),d=bead.getBoundingClientRect(),y=b.top+b.height/2-d.top-d.height/2,g=cv.tip?cv.tip():[innerWidth/2,innerHeight/2],x2=g[0]-d.left-d.width/2,y2=g[1]-d.top-d.height/2;
      msg.animate([{transform:'none',opacity:1},{transform:'scale('+(46/b.width)+','+(46/b.height)+')',opacity:1,offset:.86},{transform:'scale('+(34/b.width)+','+(34/b.height)+')',opacity:0}],{duration:430,easing:'cubic-bezier(.6,0,.3,1)',fill:'forwards'});
      bead.animate([{opacity:0,transform:'translate(0,'+y+'px) scale(1.5)'},{opacity:1,transform:'translate(0,'+y+'px) scale(1)'}],{duration:180,delay:330,fill:'both'});
      at(520,function(){bead.animate([{opacity:1,transform:'translate(0,'+y+'px) scale(1)'},{opacity:1,transform:'translate('+x2*.5+'px,'+(y+(y2-y)*.5-70)+'px) scale(.9)',offset:.5},{opacity:1,transform:'translate('+x2+'px,'+y2+'px) scale(.62)',offset:.94},{opacity:0,transform:'translate('+x2+'px,'+y2+'px) scale(.4)'}],{duration:520,easing:'cubic-bezier(.45,0,.5,1)',fill:'forwards'})});
      at(960,function(){light(false)})})}
  var go=function(){if(!over)play()};if(document.fonts&&document.fonts.ready)Promise.race([document.fonts.ready,new Promise(function(r){setTimeout(r,700)})]).then(go);else go();
})();
