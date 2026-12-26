/* Glass rims follow the pointer; the contact form opens WhatsApp or email with the message typed out. */
(function(){
  if(matchMedia('(hover: hover)').matches)document.addEventListener('pointermove',function(e){
    var g=e.target.closest&&e.target.closest('.glass');if(!g)return;var r=g.getBoundingClientRect();
    g.style.setProperty('--px',(e.clientX-r.left)+'px');g.style.setProperty('--py',(e.clientY-r.top)+'px')},{passive:true});

  var form=document.getElementById('cf');if(!form)return;
  var MAIL='visionflow.in@gmail.com',WA='https://wa.me/917383933606',done=document.getElementById('ok');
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
