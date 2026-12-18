'use strict';
(()=>{
  const t=(he,arabic)=>ar?arabic:he;
  $('.try-taste').addEventListener('click',()=>window.openTasteQuiz());
  const inquiry=$('#inquiry'), form=$('#host-form'), fields=form.elements;
  function today(){
    const d=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jerusalem',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    return ['year','month','day'].map(kind=>d.find(part=>part.type===kind).value).join('-');
  }
  $('#plan-host').addEventListener('click',()=>{
    fields.date.min=today();
    inquiry.showModal();
  });
  $('#host-out').addEventListener('click',()=>inquiry.close());
  inquiry.addEventListener('click',e=>{if(e.target===inquiry)inquiry.close();});
  form.addEventListener('submit',e=>{
    e.preventDefault();
    fields.date.min=today();
    if(!form.reportValidity())return;
    const lines=[t('שלום קנלה, אשמח להצעת מחיר למאפים לאירוח.','مرحبا كانيلا، ممكن عرض سعر لمخبوزات للضيافة؟'),
      t('סוג האירוע','المناسبة')+' · '+fields.occasion.value,
      t('מספר אורחים','عدد الضيوف')+' · '+fields.guests.value];
    if(fields.date.value)lines.push(t('תאריך מבוקש','التاريخ المطلوب')+' · '+fields.date.value.split('-').reverse().join('/'));
    if(fields.request.value.trim())lines.push(t('פרטים','تفاصيل')+' · '+fields.request.value.trim());
    lines.push(t('מה תוכלו להציע והאם יש זמינות? תודה!','شو بتقترحوا علينا وشو متوفّر؟ شكرًا!'));
    const link=new URL($('.wa-send').href);
    link.search='?text='+encodeURIComponent(lines.join('\n'));
    location.assign(link.href);
  });
})();
