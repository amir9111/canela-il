'use strict';
(()=>{
  const t=(he,arabic)=>ar?arabic:he;
  const ask=$('#timing-dialog'),review=$('#feedback-dialog');
  const topic=$('#timing-topic'),city=$('#timing-city'),date=$('#timing-date'),error=$('#timing-alert');
  const timing=$('#timing-send'),feedback=$('#feedback-send');
  const draft=text=>'https://wa.me/972545222945?text='+encodeURIComponent(text);
  const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jerusalem'}).format(new Date());
  const question={
    hours:t('שלום קנלה, מה שעות הפעילות והאם אפשר לתאם איסוף עצמי? אם כן, איפה ומתי?','مرحبا كانيلا، شو ساعات العمل؟ ممكن نستلم الطلب بنفسنا؟ إذا آه، وين وإمتى؟'),
    timing:t('שלום קנלה, כמה זמן מראש כדאי להזמין ומתי ההזמנה יכולה להיות מוכנה?','مرحبا كانيلا، قبل بقدّيش لازم نطلب؟ وإمتى ممكن تجهز الطلبية؟'),
    delivery:t('שלום קנלה, תוכלו להגיע אלינו עם משלוח עד הבית? נשמח לדעת מתי ומה העלות.','مرحبا كانيلا، بتقدروا توصّلولنا لباب البيت؟ إمتى وقدّيش بكَلّف التوصيل؟')
  };
  function sync(){
    const delivery=topic.value==='delivery';
    $('#timing-place').hidden=!delivery;
    error.hidden=true;
    const lines=[question[topic.value]];
    if(delivery&&city.value.trim())lines.push(t('יישוב או שכונה','البلد أو الحيّ')+' · '+city.value.trim());
    if(date.value)lines.push(t('מועד מבוקש','التاريخ المطلوب')+' · '+date.value.split('-').reverse().join('/'));
    timing.href=draft(lines.join('\n'));
  }
  all('[data-service]').forEach(button=>button.onclick=()=>{
    topic.value=button.dataset.service;date.min=today();
    sync();ask.showModal();
  });
  for(const field of [city,date,topic])field.oninput=field.onchange=sync;
  timing.onclick=e=>{
    sync();
    if((date.value&&date.value<today())||date.validity.badInput){
      e.preventDefault();error.textContent=t('בחרו תאריך מהיום והלאה.','اختاروا تاريخ اليوم أو بعده.');error.hidden=false;date.focus();
    }else if(topic.value==='delivery'&&!city.value.trim()){
      e.preventDefault();error.textContent=t('ציינו יישוב או שכונה למשלוח.','اكتبوا البلد أو الحيّ للتوصيل.');error.hidden=false;city.focus();
    }
  };
  const body=$('#fb-body'),consent=$('#fb-permission');
  const compose=()=>{
    const text=body.value.trim();
    $('#fb-alert').hidden=true;
    feedback.href=draft([t('משוב לקנלה','رأيي بمخبوزات كانيلا'),text,'',
      consent.checked?t('אפשר לפרסם את הטקסט באתר בעילום שם.','بسمح بنشر النص بالموقع بدون اسمي.'):t('משוב פרטי בלבד, ללא פרסום.','رأي خاص فقط، بدون نشر.')].join('\n'));
  };
  $('[data-feedback]').onclick=()=>{compose();review.showModal();};
  body.oninput=consent.onchange=compose;
  feedback.onclick=e=>{compose();if(!body.value.trim()){e.preventDefault();$('#fb-alert').hidden=false;body.focus();}};
  for(const el of [ask,review]){
    el.addEventListener('click',e=>{if(e.target===el||e.target.closest('[data-service-close]'))el.close();});
  }
})();

// Snap one original message at a time. The native track remains swipeable without JS.
(()=>{
  const track=$('#notes-track');
  if(!track || track.children.length<2 || !track.scrollBy)return;
  const cards=[...track.children],marks=all('.notes-progress i');
  const tools=$('.notes-tools'),controls=$('.notes-controls'),status=controls.querySelector('span');
  const toggle=$('[data-notes-play]'),zoom=$('[data-notes-zoom]'),viewer=$('#note-viewer');
  const count=cards.length;
  let current=-1,timer,visible=false,hovering=false,dragging=false;
  let playing=!reducedMotion.matches;

  function schedule(){
    clearTimeout(timer);
    if(!playing||!visible||document.hidden||hovering||dragging||document.querySelector('dialog[open]'))return;
    timer=setTimeout(()=>go(current+1),8000);
  }
  function playback(on){
    playing=on;
    toggle.dataset.playing=String(on);
    toggle.setAttribute('aria-label',on?toggle.dataset.pause:toggle.dataset.start);
    status.setAttribute('aria-live',on?'off':'polite');
    schedule();
  }
  function update(){
    const origin=cards[0].getBoundingClientRect().right;
    const stride=origin-cards[1].getBoundingClientRect().right;
    const position=stride>0?Math.round((origin-track.getBoundingClientRect().right)/stride):0;
    const index=Math.min(count-1,Math.max(0,position));
    if(index!==current){
      current=index;
      marks.forEach((m,i)=>m.classList.toggle('current',i===current));
      status.textContent=(current+1)+' / '+count;
    }
    schedule();
  }
  function go(index){
    const target=(index+count)%count;
    const wrap=Math.abs(target-current)>1;
    // RTL coordinates differ between engines. Measure the visible right edge instead.
    track.scrollBy({
      left:cards[target].getBoundingClientRect().right-track.getBoundingClientRect().right,
      behavior:reducedMotion.matches||wrap?'instant':'smooth'
    });
    if(wrap&&!reducedMotion.matches&&track.animate)track.animate([{opacity:.55},{opacity:1}],{duration:320});
    schedule();
  }
  function move(index){playback(false);go(index);}
  $('[data-notes-prev]').onclick=()=>move(current-1);
  $('[data-notes-next]').onclick=()=>move(current+1);
  toggle.onclick=()=>playback(!playing);
  track.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    const positions={ArrowLeft:current+1,ArrowRight:current-1,Home:0,End:count-1};
    if(!Object.hasOwn(positions,event.key))return;
    event.preventDefault();move(positions[event.key]);
  });
  const gallery=$('.notes-gallery');
  gallery.addEventListener('focusin',event=>{if(event.target!==toggle)playback(false);});
  track.addEventListener('pointerenter',event=>{
    if(event.pointerType==='mouse'){hovering=true;schedule();}
  });
  track.addEventListener('pointerleave',()=>{hovering=false;schedule();});
  track.addEventListener('pointerdown',()=>{dragging=true;schedule();});
  for(const name of ['pointerup','pointercancel'])window.addEventListener(name,()=>{
    if(dragging){dragging=false;schedule();}
  });
  track.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  if('ResizeObserver' in window)new ResizeObserver(update).observe(cards[0]);
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{
      visible=entries[entries.length-1].intersectionRatio>=.5;
      schedule();
    },{threshold:[0,.5]}).observe(track);
  }else visible=true;
  document.addEventListener('visibilitychange',schedule);
  document.addEventListener('close',schedule,true);
  if('MutationObserver' in window){
    const dialogs=new MutationObserver(schedule);
    all('dialog').forEach(el=>dialogs.observe(el,{attributes:true,attributeFilter:['open']}));
  }
  reducedMotion.addEventListener?.('change',()=>{if(reducedMotion.matches)playback(false);});

  function expand(card){
    playback(false);
    const photo=card.querySelector('img');
    const copy=photo.cloneNode();
    copy.loading='eager';
    const text=document.createElement('p');
    text.dir='rtl';
    text.textContent=ar?photo.alt:card.querySelector('figcaption').textContent;
    copy.alt='';
    viewer.querySelector('.note-full').replaceChildren(copy,text);
    viewer.showModal();
  }
  zoom.onclick=()=>expand(cards[current]);
  track.addEventListener('click',e=>{
    const photo=e.target.closest('.note-photo');
    if(photo)expand(photo.closest('figure'));
  });
  $('[data-notes-close]').onclick=()=>viewer.close();
  viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close();});
  tools.hidden=controls.hidden=false;
  track.classList.add('enhanced');
  update();
  playback(playing);
})();
