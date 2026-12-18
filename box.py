from policies import notice

def greeting_editor(t,svg,logo,xmark):
    themes = (
        ('', t('אישי','شخصي'), '',
         '<path d="M4 28 22 10M9 23C7 9 19 3 29 3c0 6-2 11-5 14l-6 1 4 1c-4 4-8 5-13 4ZM8 13l1 4M17 7l.2 4"/>'),
        ('birthday', t('יום הולדת','عيد ميلاد'),
         t('יום הולדת שמח! שתהיה לך שנה מלאה ברגעים מתוקים.', 'كل عام وإنت بخير! يا رب تكون سنتك مليانة لحظات حلوة.'),
         '<path d="M3 27h26M5 27V15c0-2 2-3 4-3h14c2 0 4 1 4 3v12M5 17q3 5 7 0 4 5 8 0 4 5 7 0M14 12V8h4v4M16 6q-3-1 0-5 3 4 0 5ZM6 6l1 2m19-2-1 2"/>'),
        ('thanks', t('תודה','شكر'),
         t('תודה מכל הלב על כל מה שעשית בשבילי.', 'شكرًا من القلب على كل إشي عملته عشاني.'),
         '<path d="M16 28V15M16 24c-6 0-10-3-11-8 6 0 10 4 11 8Zm0 4c0-6 5-9 11-9-2 5-6 8-11 9ZM16 5c4-6 11-2 7 3 6 1 4 8-2 6-1 5-8 5-9 0-7 2-8-5-2-6-4-5 2-9 6-3Z"/><circle cx="16" cy="10" r="2.4"/>'),
        ('love', t('באהבה','بمحبّة'),
         t('סתם כי חשבתי עליך ורציתי להמתיק לך את היום.', 'بس لأنك على بالي، حبيت أحلّي يومك.'),
         '<path d="M16 26C11 22 4 17 4 11 4 4 13 3 16 10 19 3 28 4 28 11 28 17 21 22 16 26ZM9 12q0-3 2-3M2 21l3-1m22 0 3 1M16 2v2"/>'),
    )
    options=''.join(f'''<label data-theme="{key}">
        <input type="radio" name="gift-design" value="{key}" data-greeting="{message}" data-label="{title}" {'checked' if not key else ''}>
        <span class="card-tile">{svg(icon,"0 0 32 32")}{title}</span>
      </label>''' for key,title,message,icon in themes)
    branch=svg('<path d="M1 14Q27 17 68 7M36 13Q30 4 21 7q3 6 15 6ZM49 11Q41 2 35 4q3 6 14 7ZM49 11Q43 20 34 18q3-5 15-7ZM58 9q1-5 9-7-1 4-9 7ZM58 9q4 5 11 3-4-4-11-3Z"/>','0 0 70 22','card-branch')
    return f'''
 <dialog id="card-dialog" aria-labelledby="gift-title">
   <form id="card-form">
     <div class="gift-head"><h2 id="gift-title">{t('ברכה אישית','بطاقة معايدة')}</h2><button type="button" id="no-card" aria-label="{t('סגירה','إغلاق')}">{xmark}</button></div>
     <fieldset class="card-themes">
       <legend class="sr-only">{t('בחירת עיצוב לברכה','اختيار تصميم البطاقة')}</legend>
       {options}
     </fieldset>
     <div class="gift-paper" data-theme="">
       <div class="card-vignette" aria-hidden="true">{branch}<span></span>{branch}</div>
       <input type="text" id="person" dir="auto" maxlength="42" autocomplete="off" aria-label="{t('למי הברכה?','لمين البطاقة؟')}" placeholder="{t('למי מיועד המארז?','لمين البوكس؟')}">
       <textarea id="wish" rows="3" dir="auto" maxlength="150" aria-describedby="wish-help" aria-label="{t('ברכה','المعايدة')}" placeholder="{t('כתבו ברכה קצרה…','اكتبوا كلمتين حلوين…')}"></textarea>
       <div class="gift-signature">{logo}<bdi id="wish-length" dir="ltr">0 / 150</bdi></div>
     </div>
     <p id="wish-help" role="status"></p>
     {notice(t,'gift')}
     <div class="card-actions">
       <button type="submit" class="btn">{t('שמירת הברכה','حفظ البطاقة')}</button>
       <button type="button" id="remove-card">{t('הסרת הברכה','حذف البطاقة')}</button>
     </div>
   </form>
 </dialog>'''

def box(t,svg,bag,xmark,plus,heart,chev,names,logo):
    small=[t('סינמון','سينامون'),t('קראמבל','كوكيز'),t('צ׳ורוס','تشوروس'),t('בורקס','بوريك')]
    spark=svg('<path d="M10 4c1 6 2 8 8 9-6 1-7 3-8 9-1-6-2-8-8-9 6-1 7-3 8-9Zm9-3v7m-3.5-3.5h7M4 2v3M2.5 3.5h3"/>')
    card=svg('<rect x="2" y="4.5" width="20" height="15" rx="2.5"/><path d="m3 6 9 7 9-7"/>')
    undo=svg('<path d="M5 5v6h6M5 11a8.5 8.5 0 1 1 2 8"/>')
    sizes=''.join(f'<button type="button" data-size="{n}" aria-pressed="{str(n==4).lower()}">{n}</button>' for n in (4,6,9))
    pastries=''.join(f"""<button type="button" data-pastry="{i}" aria-label="{t('הוספת','إضافة')} {names[i]}">
      <img {'data-near-src' if i else 'src'}="/images/cut-{i}.webp" width="110" height="110" alt="" loading="lazy" decoding="async"><span>{small[i]}</span><i>{plus}</i><b hidden></b>
    </button>""" for i in range(4))
    return f'''
 <section id="box" aria-labelledby="box-title">
   <div class="box-layout wrap">
     <div class="box-top">
       <h2 id="box-title">{t('המארז שלכם','البوكس تبعكم')}{heart}</h2>
       <div class="box-assist"><button type="button" id="complete-box">{spark}<span>{t('מלאו לי את המארז','عبّولي البوكس')}</span></button>
         <button type="button" id="recommend" aria-haspopup="dialog">{t('שאלון טעמים','شو ذوقكم؟')}{chev}</button></div>
       <div class="box-sizes" role="group" aria-labelledby="capacity-label">
         <span id="capacity-label">{t('כמה מאפים לארוז?','كم قطعة نحطّ؟')}</span>{sizes}
       </div>
     </div>
     <div class="box-stage">
       <div id="carton" role="group" aria-label="{t('המאפים במארז. לחצו על מאפה להסרה','محتويات البوكس. اضغطوا على القطعة لإزالتها')}"></div>
       <span class="box-tag" hidden>{card}<b dir="auto"></b></span>
     </div>
     <div class="box-tools">
       <div class="box-info"><div role="status"><b id="fill-count" dir="ltr"></b> <span id="fill-caption"></span></div>
       <button type="button" id="undo-piece">{undo}{t('ביטול אחרון','تراجع')}</button></div>
       <div class="box-meter"><i></i></div>
       <div class="box-choices">{pastries}</div>
       <button type="button" id="choose-rolls" aria-haspopup="dialog" hidden><span></span><b></b></button>
       <div class="box-details">
        <button id="gift" type="button" aria-haspopup="dialog">{card}<span></span>{chev}</button>
        <button id="new-box" type="button" hidden>{t('ביטול עריכה','إلغاء التعديل')}</button>
       </div>
       <p class="carton-rate" id="box-price" role="status" aria-atomic="true"></p>
       <button id="add-pack" type="button" class="btn" aria-describedby="box-price">{bag}<span></span></button>
       <p class="box-note">{t('המארז להמחשה בלבד. הזמינות וההרכב באישור קנלה.','البوكس للتوضيح فقط. كانيلا بتأكّد التوفّر ومحتويات البوكس.')}</p>
     </div>
   </div>
 </section>
 {greeting_editor(t,svg,logo,xmark)}'''
