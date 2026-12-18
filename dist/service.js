'use strict';
(()=>{
  const t=(he,arabic)=>ar?arabic:he;
  const ask=$('#timing-dialog'),review=$('#feedback-dialog');
  const topic=$('#timing-topic'),city=$('#timing-city'),date=$('#timing-date'),error=$('#timing-alert');
  const timing=$('#timing-send'),feedback=$('#feedback-send');
  const draft=text=>'https://wa.me/972545222945?text='+encodeURIComponent(text);
  const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jerusalem'}).format(new Date());
  const question={
    hours:t('שלום קנלה, מה שעות הפעילות ומתי אפשר להגיע לאיסוף?','مرحبا كانيلا، شو ساعات العمل وإمتى ممكن نمرّ للاستلام؟'),
    timing:t('שלום קנלה, כמה זמן מראש כדאי להזמין ומה מועד האיסוף הקרוב?','مرحبا كانيلا، قبل بقدّيش لازم نطلب؟ وإمتى أقرب وقت للاستلام؟'),
    delivery:t('שלום קנלה, האם יש משלוח ליישוב שלי? אשמח לדעת מה העלות וכמה זמן נדרשים להכנה ולמשלוח.','مرحبا كانيلا، في توصيل لبلدي؟ قدّيش التكلفة ووقت التحضير والتوصيل؟')
  };
  function sync(){
    const delivery=topic.value==='delivery';
    $('#timing-place').hidden=!delivery;
    error.hidden=true;
    const lines=[question[topic.value]];
    if(delivery&&city.value.trim())lines.push(t('יישוב','البلد')+' · '+city.value.trim());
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
