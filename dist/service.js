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

// The RTL track works with a native swipe even before the controls are ready.
(()=>{
  const track=$('#notes-track');
  if(!track || track.children.length<2 || !track.scrollBy)return;
  const cards=[...track.children];
  const controls=$('.notes-controls'),prev=$('[data-notes-prev]'),next=$('[data-notes-next]');
  const status=controls.querySelector('[role="status"]');
  let first=0,last=0;
  function update(){
    const columns=Number(getComputedStyle(track).getPropertyValue('--columns'))||1;
    const start=cards[0].getBoundingClientRect().right;
    const step=start-cards[1].getBoundingClientRect().right;
    last=Math.max(0,cards.length-columns);
    first=step>0?Math.min(last,Math.max(0,Math.round((start-track.getBoundingClientRect().right)/step))):0;
    const shown=columns>1?(first+1)+'–'+Math.min(first+columns,cards.length):String(first+1);
    const text=shown+' / '+cards.length;
    if(status.textContent!==text)status.textContent=text;
    prev.setAttribute('aria-disabled',String(first===0));
    next.setAttribute('aria-disabled',String(first===last));
    controls.hidden=last===0;
  }
  function go(index){
    if(index<0||index>last)return;
    // Measure the right edge to avoid browser-specific RTL scrollLeft conventions.
    track.scrollBy({
      left:cards[index].getBoundingClientRect().right-track.getBoundingClientRect().right,
      behavior:reducedMotion.matches?'instant':'smooth'
    });
  }
  prev.onclick=()=>go(first-1);
  next.onclick=()=>go(first+1);
  track.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    const positions={ArrowLeft:first+1,ArrowRight:first-1,Home:0,End:last};
    if(!Object.hasOwn(positions,event.key))return;
    event.preventDefault();go(positions[event.key]);
  });
  track.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  if('ResizeObserver' in window)new ResizeObserver(update).observe(cards[0]);
  track.classList.add('enhanced');
  update();
})();
