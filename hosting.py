from policies import notice
def hosting(t,svg,wa,chev,xmark):
    cup=svg('<path d="M3 8h14v4.5C17 16 14 19 10 19s-7-3-7-6.5V8ZM17 9h2a3 3 0 0 1 0 6h-3M2 21h17M6 5c1.5-1.5-1-1.7.4-3M10 5c1.5-1.5-1-1.7.4-3M14 5c1.5-1.5-1-1.7.4-3"/>')
    occasions=[t('אירוח בבית','عزومة بالبيت'),t('יום הולדת','عيد ميلاد'),t('מפגש בעבודה','لقاء بالشغل'),t('אירוע אחר','مناسبة تانية')]
    options=''.join(f'<option>{name}</option>' for name in occasions)
    return f'''<section id="hosting" aria-labelledby="hosting-heading">
    <div class="table-shot"><img alt="{t('שולחן אירוח עם קפה, סינמון רולס, צ׳ורוס ועוגיות להמחשה','صورة توضيحية لسفرة عليها قهوة، سينامون رولز، تشوروس وكوكيز')}" loading="lazy" width="1536" height="1024" src="/images/hosting.webp"></div>
    <div class="host-copy reveal">
     <span class="host-mark">{cup}{t('אירוח ואירועים','ضيافة ومناسبات')}</span>
     <h2 id="hosting-heading">{t('מי בא לקפה?','مين جاي عالقهوة؟')}</h2>
     <p>{t('יום הולדת בבית או מפגש במשרד? ספרו לנו כמה אורחים מגיעים ומתי, ובקשו הצעה למאפים שיתאימו לשולחן שלכם.','عيد ميلاد بالبيت أو لقاء بالشغل؟ احكولنا قديش عدد الضيوف وإمتى المناسبة، واطلبوا اقتراح مخبوزات لسفرتكم مع عرض سعر.')}</p>
     <button id="plan-host" type="button" class="btn" aria-haspopup="dialog">{t('לבקשת הצעה לאירוח','اطلبوا عرض سعر للضيافة')}{chev}</button>
    </div>
   </section>
   <dialog id="inquiry" aria-labelledby="event-title">
    <div class="host-inner">
     <div class="host-cap"><h2 id="event-title">{t('מתכננים אירוח','منحضّر للعزومة')}</h2><button type="button" id="host-out" aria-label="{t('סגירה','إغلاق')}">{xmark}</button></div>
     <form id="host-form">
      <label class="span-two">{t('מה האירוע?','شو المناسبة؟')}<select name="occasion">{options}</select></label>
      <label>{t('מספר אורחים','عدد الضيوف')}<input required type="number" name="guests" inputmode="numeric" min="1" max="9999" step="1" placeholder="{t('למשל 12','مثلاً 12')}"></label>
      <label>{t('תאריך מבוקש','التاريخ المطلوب')}<input type="date" name="date"></label>
      <label class="span-two">{t('פרטים נוספים','تفاصيل إضافية')}<textarea name="request" rows="2" dir="auto" maxlength="230" placeholder="{t('למשל יישוב, טעמים מועדפים או תקציב','مثلاً البلد، النكهات المفضّلة أو الميزانية')}"></textarea></label>
      {notice(t,'hosting')}
      <button type="submit" class="span-two btn">{wa}{t('להמשך בוואטסאפ','تابعوا عالواتساب')}</button>
     </form>
    </div>
   </dialog>'''
