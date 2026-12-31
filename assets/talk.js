/* AI automations: a sample chat with written answers, and what the assistant takes on for each kind of business. */
(function(){
  var $=function(i){return document.getElementById(i)},calm=matchMedia('(prefers-reduced-motion: reduce)').matches,tm=0;
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function tabs(box,names,cb){names.forEach(function(n,i){var b=el('button','',n);b.type='button';b.setAttribute('aria-pressed',!i);b.onclick=function(){[].forEach.call(box.children,function(o){o.setAttribute('aria-pressed',o===b)});cb(i)};box.append(b)})}
  var K=['Interior studio','Clinic','Café'],D=[
    [['How much for a 2BHK?','It depends on the rooms and materials, so a designer quotes after a visit. Which area is the flat in?',['2BHK interiors','Ask area, book visit','Today']],['Can you visit on Saturday?','I’ll ask the team for Saturday. What’s the address, and have you got the keys?',['Site visit','Confirm Saturday','Today']],['My cupboard door is broken','Sorry about that. I’ve passed it to the team. Could you send a photo and your phone number?',['Repair request','A person calls back','Urgent']]],
    [['Do you do home visits?','Yes. Which area are you in, and who is the patient?',['Home visit','Ask area, pick a time','Today']],['Can I come at 6 pm?','I’ll ask the desk for 6 pm. You’ll get a message once they confirm.',['Appointment','Confirm 6 pm','Today']],['My father has chest pain','Please call 108 now or go to the nearest hospital. I’ve stopped here and alerted the clinic.',['Emergency','A person calls now','Immediate']]],
    [['Table for six tonight?','What time would you like? I’ll check with the café and confirm.',['Table for six','Confirm the time','Today']],['Do you have eggless cake?','Yes, two today. Would you like one kept for you?',['Cake order','Keep one aside','Today']],['My order came cold','Sorry about that. I’ve told the manager, who will call you. Is this number right?',['Complaint','Manager calls back','Urgent']]]],
    L=[[['Enquiry assistant','Asks property, rooms, area and budget'],['Site visit booking','Offers times, you confirm'],['Quote follow-up','A polite nudge, then it stops'],['Material approvals','Reminds clients what is waiting on them'],['Progress updates','Sends your site photos with your words'],['Evening summary','New leads, visits and payments due']],
    [['Website assistant','Answers timings and visit questions'],['Appointment booking','Clinic, home or online'],['Reminders','The day before, and after a missed visit'],['Session packages','Counts what is used and what is left'],['Exercise reminders','Only what the physiotherapist wrote'],['Evening summary','Tomorrow’s list and who to call back']],
    [['Table requests','Asks how many and when, you confirm'],['Menu questions','Answers from the menu you approve'],['Cake and bulk orders','Takes the details and the pick-up time'],['Order updates','Tells the customer when it is ready'],['Complaints','Goes straight to a person'],['Evening summary','Tomorrow’s tables and orders']]];
  function card(v){$('got').replaceChildren.apply($('got'),['About','Next step','When'].map(function(n,i){var o=el('div');o.append(el('dt','',n),el('dd','',v[i]||'reading'));return o}))}
  function send(q,b,now){[].forEach.call($('asks').children,function(x){x.setAttribute('aria-pressed',x===b)});$('talk').replaceChildren(el('p','u',q[0]));clearTimeout(tm);card([]);
    function end(){$('talk').append(el('p','b',q[1]));card(q[2])}if(now||calm)end();else tm=setTimeout(end,600)}
  function biz(i){$('asks').replaceChildren.apply($('asks'),D[i].map(function(q){var b=el('button','',q[0]);b.type='button';b.onclick=function(){send(q,b)};return b}));send(D[i][0],$('asks').firstChild,true)}
  function list(i){$('list').replaceChildren.apply($('list'),L[i].map(function(x){var l=el('li');l.append(el('b','',x[0]),el('span','',x[1]));return l}))}
  tabs($('biz'),K,biz);biz(0);
  /* plays through the samples by itself until someone touches it */
  var dm=$('demo'),mine=false,vis=false,q=0,bz=0;['pointerdown','focusin','pointerenter'].forEach(function(e){dm.addEventListener(e,function(v){if(e!=='pointerenter'||v.pointerType!=='touch')mine=true})});
  new IntersectionObserver(function(e){vis=e[0].isIntersecting},{threshold:.4}).observe(dm);
  setInterval(function(){if(mine||!vis||document.hidden||(window.VF&&VF.still()))return;q++;if(q>2){q=0;bz=(bz+1)%K.length;[].forEach.call($('biz').children,function(b,i){b.setAttribute('aria-pressed',i===bz)});biz(bz)}else send(D[bz][q],$('asks').children[q])},4600);
tabs($('kind'),K,list);list(0);
})();
