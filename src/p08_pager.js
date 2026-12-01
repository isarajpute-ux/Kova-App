/* =====================================================================
   KovaPager - one screen at a time, in pages you swipe (p58).

   The owner: "on the mobile it just scrolls for days... make it where it
   shows one screen, but split the main screen into sections, and only show
   one section, two, three by swiping left or right, like a slide."

   On a phone (up to 700 px), Today, Fuel, Workout and Sleep are exactly one
   screen tall. Their cards flow, in their usual order, into pages side by
   side (CSS columns with a fixed height, so nothing is moved or hidden and
   cards that arrive later flow in by themselves). A swipe snaps to the next
   page; dots at the bottom say where you are and take you to a page. A
   computer keeps the long scroll. Every card stays.
   ===================================================================== */
window.KovaPager=(function(){
  'use strict';
  var ON=['home','fuel','move','sleep'];
  var GAP=28;
  var MQ=window.matchMedia?window.matchMedia('(max-width:700px)'):null;
  var S={dots:null,el:null,t:0,mo:null,mt:0};

  function phone(){ return !!(MQ&&MQ.matches); }
  function cur(){ var s=document.querySelector('.screen.on'); return s?s.id.replace(/^s-/,''):''; }
  function step(el){ return el.clientWidth+GAP; }
  function pages(el){ return Math.max(1,Math.round((el.scrollWidth+GAP)/step(el))); }
  function page(el){ return Math.round(el.scrollLeft/step(el)); }

  function off(el){
    if(!el) return;
    el.classList.remove('kpg'); el.style.removeProperty('height'); el.scrollLeft=0;
    el.removeEventListener('scroll',onScroll);
  }
  function apply(){
    var id=cur(), want=phone()&&ON.indexOf(id)>=0?document.getElementById('s-'+id):null;
    if(S.el&&S.el!==want) off(S.el);
    document.body.classList.toggle('kpg-on',!!want);
    if(!want){ S.el=null; paintDots(); return; }
    var first=S.el!==want;
    S.el=want; want.classList.add('kpg');
    var top=want.getBoundingClientRect().top;
    want.style.height=Math.max(320,Math.round(window.innerHeight-top-46))+'px';
    if(first){ want.scrollLeft=0; want.addEventListener('scroll',onScroll,{passive:true}); watch(want); }
    paintDots();
  }
  /* snap to the nearest page once the swipe settles */
  function onScroll(){
    clearTimeout(S.t);
    paintDots();
    S.t=setTimeout(function(){
      var el=S.el; if(!el) return;
      var to=Math.round(el.scrollLeft/step(el))*step(el);
      if(Math.abs(to-el.scrollLeft)>1) el.scrollTo({left:to,behavior:'smooth'});
    },120);
  }
  function go(n){ var el=S.el; if(!el) return; el.scrollTo({left:Math.max(0,Math.min(pages(el)-1,n))*step(el),behavior:'smooth'}); }

  function paintDots(){
    var d=S.dots;
    if(!d){
      d=S.dots=document.createElement('div'); d.className='kpg-dots'; d.setAttribute('role','tablist'); d.setAttribute('aria-label','Pages');
      d.addEventListener('click',function(e){ var b=e.target.closest('[data-p]'); if(b) go(+b.getAttribute('data-p')); });
      document.body.appendChild(d);
    }
    var el=S.el;
    if(!el){ d.hidden=true; return; }
    var n=pages(el), at=page(el);
    d.hidden=n<2;
    var h='';
    for(var i=0;i<n;i++) h+='<button type="button" role="tab" data-p="'+i+'" aria-label="Page '+(i+1)+' of '+n+'" aria-selected="'+(i===at)+'" class="'+(i===at?'on':'')+'"></button>';
    if(d.innerHTML!==h) d.innerHTML=h;
  }
  /* cards that arrive later (or grow) change the page count */
  function watch(el){
    if(S.mo) S.mo.disconnect();
    if(!window.MutationObserver) return;
    S.mo=new MutationObserver(function(){ clearTimeout(S.mt); S.mt=setTimeout(paintDots,250); });
    S.mo.observe(el,{childList:true,subtree:true});
  }

  function mount(){
    document.addEventListener('kova:screen',function(){ setTimeout(apply,30); });
    window.addEventListener('resize',function(){ clearTimeout(S.r); S.r=setTimeout(apply,120); });
    if(MQ){ if(MQ.addEventListener) MQ.addEventListener('change',apply); else if(MQ.addListener) MQ.addListener(apply); }
    apply();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount); else mount();
  return {apply:apply,go:go,pages:function(){ return S.el?pages(S.el):1; },page:function(){ return S.el?page(S.el):0; },ON:ON};
})();
