"""Service and feedback surfaces. Only publish verified details and consented reviews."""
from html import escape

INFO={'hours': ('בתיאום מראש','بتنسيق مسبق'),
      'timing': ('לבירור בוואטסאפ','اسألونا عالواتساب'),
      'delivery': ('נצרת והסביבה', 'الناصرة وضواحيها')}

# Only anonymized image excerpts belong in the storefront. Never commit a chat export.
# Each entry stores the crop size, accessible Arabic text and Hebrew translation.
REVIEWS=(
    (715,352,'اسمعيييي عنجد اشي فاااخر من الااخر الطعمه دمار بتشهي اصلي عل الااخر سلم ايديييكي والله يبارك',
     'תקשיבי, באמת משהו ברמה אחרת! הטעם משגע, עושה חשק לעוד. כל הכבוד לך, תבורכי!'),
    (832,308,'عقلبك يسلموا كتير، السينامون كتير كانو زاكيات شغل مرتب كتير كتير يعطيكو الف عافيه',
     'תודה רבה! הסינמונים היו ממש טעימים, העבודה ממש ממש מוקפדת. כל הכבוד לכם!'),
    (732,146,'بجنن البوكس بشهي يسلم ايديكوو',
     'המארז משגע, ממש עושה חשק! כל הכבוד לכם.'),
    (638,197,'حبيبتي بجننو سلم ايديكي احنا والله كان عنا اكم شغله نخلصها بعدنا مش ماكلينهن بس دقنا بالسياره مقدرناش نقاوم وللامانه بشهوووووو',
     'הם מדהימים, כל הכבוד לך! עוד היו לנו כמה סידורים, אז עוד לא ישבנו לאכול, אבל כבר טעמנו באוטו. לא יכולנו להתאפק. הם פשוט עושים חשק!'),
    (1236,420,'هلا يعطيكي العافية بجننو يسلم ايديكي',
     'היי, כל הכבוד לך! הם מדהימים, תודה על ההשקעה.'),
    (410,188,'في عندك بعد ؟ صاحبتي بدها توصيكي',
     'יש לך עוד? חברה שלי רוצה להזמין ממך.'),
    (638,152,'سلم ايديكي كتير كتير زاكيات يعطيكي الف عافيه يارب',
     'כל הכבוד לך, ממש ממש טעים! תבורכי.'),
)

def customer_notes(t,svg,wa):
    arrow=svg('<path d="M21 12H3M10 5l-7 7 7 7"/>')
    pause=svg('<path d="M8 6v12M16 6v12" stroke-width="3"/>')
    play=svg('<path d="M7 4v16l12-8Z" fill="currentColor"/>')
    zoom=svg('<path d="M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4"/>')
    close=svg('<path d="m6 6 12 12M6 18 18 6"/>')
    cards=''
    for i,(width,height,original,translation) in enumerate(REVIEWS,1):
        caption=t(f'<figcaption lang="he">{escape(translation)}</figcaption>','')
        cards+=f'''<figure class="customer-note">
          <div class="note-photo">
            <img lang="ar" dir="rtl" loading="lazy" decoding="async" width="{width}" height="{height}"
                 src="/images/reviews/note-{i}.webp" alt="{escape(original)}">
          </div>{caption}
        </figure>'''
    return f'''<section id="reviews" class="customer-notes wrap" aria-labelledby="reviews-title">
      <div class="notes-intro">
        <div class="kicker">{wa}{t('מתוך הודעות הוואטסאפ שלכם','من رسايلكم عالواتساب')}</div>
        <h2 id="reviews-title">{t('אחרי הביס הראשון','بعد أوّل لقمة')}</h2>
        {t('<p class="notes-language">ההודעות המקוריות בערבית עם תרגום לעברית</p>','')}
      </div>
      <div class="notes-gallery">
        <div class="notes-tools" hidden>
          <button type="button" data-notes-play aria-controls="notes-track"
                  data-pause="{t('השהיית התמונות','إيقاف تبديل الصور مؤقتًا')}" data-start="{t('הפעלת התמונות','تشغيل تبديل الصور')}">{pause}{play}</button>
          <div class="notes-progress" aria-hidden="true">{'<i></i>' * len(REVIEWS)}</div>
          <button type="button" data-notes-zoom aria-haspopup="dialog" aria-controls="note-viewer" aria-label="{t('הגדלת ההמלצה','تكبير الرسالة')}">{zoom}</button>
        </div>
        <div class="notes-track" id="notes-track" tabindex="0" role="group" aria-label="{t('תמונות של המלצות לקוחות','صور آراء زبائننا')}">{cards}</div>
        <div class="notes-controls" hidden>
          <button type="button" data-notes-prev aria-controls="notes-track" aria-label="{t('להודעה הקודמת','للرسالة السابقة')}">{arrow}</button>
          <span dir="ltr" aria-live="off" aria-atomic="true"></span>
          <button type="button" data-notes-next aria-controls="notes-track" aria-label="{t('להודעה הבאה','للرسالة التالية')}">{arrow}</button>
        </div>
      </div>
      <a class="notes-choose" href="#ready">{t('לבחירת מארז סינמון','اختاروا بوكس السينامون')}{arrow}</a>
    </section>
    <dialog id="note-viewer" class="canela-service" aria-labelledby="note-title">
      <div class="service-heading">
        <h2 id="note-title">{t('הודעה מלקוח','رسالة من زبائننا')}</h2>
        <button type="button" data-notes-close aria-label="{t('סגירה','إغلاق')}">{close}</button>
      </div>
      <div class="note-full"></div>
    </dialog>'''

def cart_extra(t,plus):
    return f'''<div id="cart-cookie" hidden>
      <img src="/images/item-1.webp" width="56" height="56" loading="lazy" alt="">
      <div><strong>{t('גם עוגייה ליד?','نضيف كوكيز؟')}</strong><span>{t('עוגיית ענק בלי תוספות','كوكيز كبيرة بدون إضافات')}</span></div>
      <button type="button"><span class="sr-only">{t('הוספת עוגייה בלי תוספות','إضافة كوكيز بدون إضافات')}</span>{plus}<bdi dir="ltr"></bdi></button>
    </div>
    <button type="button" class="cart-check" data-service="delivery" aria-haspopup="dialog">{t('שעות פעילות, זמני הכנה ומשלוח','ساعات العمل ووقت التحضير والتوصيل')}</button>'''

def service(t,svg,wa,xmark,ig):
    clock=svg('<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>')
    bake=svg('<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M7 6.5h1m4 0h5M6 17c0-5 12-5 12 0H6Z"/>')
    road=svg('<path d="M2 6h12v11H8m-4 0H2V6m12 4h4l4 4v3h-2m-4 0h-2"/><circle cx="6" cy="17" r="2"/><circle cx="18" cy="17" r="2"/>')
    star=svg('<path d="m12 2 3 6.5 7 1-5 5 .9 7L12 18l-6 3.5 1-7-5-5 7-1z"/>')
    topics=[('hours',clock,t('שעות פעילות','ساعات العمل')),('timing',bake,t('זמן הכנה','وقت التحضير')),('delivery',road,t('משלוח עד הבית','توصيل للبيت'))]
    options=buttons=''
    for kind,icon,label in topics:
        details=escape(t(*INFO[kind])) if kind in INFO else t('לבדיקה מול קנלה','اسألوا كانيلا')
        buttons+=f'<button data-service="{kind}" type="button" aria-haspopup="dialog">{icon}<span><b>{label}</b><small>{details}</small></span></button>'
        options+=f'<option value="{kind}">{label}</option>'
    return f'''<section class="service-shelf wrap" id="availability" aria-labelledby="service-heading">
      <h2 id="service-heading" class="sr-only">{t('לפני שמזמינים','قبل ما تطلبوا')}</h2>
      <p class="service-availability">{clock}{t('הזמנות בתיאום מראש. אפשר לכתוב לנו בוואטסאפ בכל שעה.','الطلبات بتنسيق مسبق. بتقدروا تراسلونا عالواتساب بأي وقت.')}</p>
      <div class="service-links">{buttons}</div>
    </section>
    <dialog id="timing-dialog" class="canela-service" aria-labelledby="timing-title">
      <div class="service-heading"><h2 id="timing-title">{t('בירור מול קנלה','اسألوا كانيلا')}</h2><button type="button" data-service-close aria-label="{t('סגירה','إغلاق')}">{xmark}</button></div>
      <p>{t('ההזמנות בתיאום מראש. אפשר לכתוב לנו בוואטסאפ בכל שעה ולברר מתי ההזמנה תהיה מוכנה וכמה יעלה המשלוח.','الطلبات بتنسيق مسبق. بتقدروا تراسلونا عالواتساب بأي وقت وتسألونا عن وقت التحضير وتكلفة التوصيل.')}</p>
      <label for="timing-topic">{t('נושא','الموضوع')}</label>
      <select id="timing-topic">{options}</select>
      <div id="timing-place">
        <label for="timing-city">{t('יישוב או שכונה','البلد أو الحيّ')}</label>
        <input id="timing-city" type="text" maxlength="65" dir="auto" autocomplete="off" aria-describedby="timing-area">
        <p id="timing-area">{t('משלוחים בנצרת והסביבה. נבדוק זמינות ונעדכן בשעה ובעלות בוואטסאפ.','منوصّل بالناصرة وضواحيها. منفحص التوفّر ومنخبركم بالوقت والتكلفة عالواتساب.')}</p>
      </div>
      <label for="timing-date">{t('מתי תרצו לקבל את ההזמנה? (לא חובה)','إمتى بدّكم تستلموا الطلب؟ (اختياري)')}</label>
      <input type="date" id="timing-date">
      <p id="timing-alert" role="status" hidden></p>
      <a class="service-send" id="timing-send" rel="noreferrer">{wa}{t('לבירור בוואטסאפ','للاستفسار عبر واتساب')}</a>
    </dialog>''',f'''{customer_notes(t,svg,wa)}
    <section class="feedback wrap" id="feedback" aria-labelledby="feedback-title">
      <div class="feedback-body">
        <div><h2 id="feedback-title">{t('כבר טעמתם?','جرّبتوا مخبوزاتنا؟')}</h2>
        <p>{t('ספרו לנו איזה טעם הכי אהבתם. אפשר לצרף תמונה בהודעת הוואטסאפ.','احكولنا أيّ نكهة حبّيتوها أكتر. فيكم ترفقوا صورة برسالة الواتساب.')}</p></div>
        <div class="feedback-actions"><button data-feedback type="button" aria-haspopup="dialog">{star}{t('כתיבת חוות דעת','شاركوا رأيكم')}</button>
        <a href="https://www.instagram.com/canela.sweet.bakery/" target="_blank" rel="noreferrer">{ig}{t('לתמונות באינסטגרם','صورنا على إنستغرام')}</a></div>
      </div>
    </section>
    <dialog class="canela-service" id="feedback-dialog" aria-labelledby="feedback-h">
      <div class="service-heading"><h2 id="feedback-h">{t('איך היה הביס?','كيف كانت اللقمة؟')}</h2><button type="button" data-service-close aria-label="{t('סגירה','إغلاق')}">{xmark}</button></div>
      <label for="fb-body">{t('חוות הדעת שלכם','رأيكم')}</label>
      <textarea id="fb-body" maxlength="450" rows="4" dir="auto"></textarea>
      <label class="fb-consent"><input id="fb-permission" type="checkbox"><span>{t('אפשר לפרסם את הטקסט באתר בעילום שם (לא חובה).','بسمح بنشر النص بالموقع بدون اسمي (اختياري).')}</span></label>
      <p>{t('המשוב ייפתח בוואטסאפ. לצירוף תמונה והסכמה לפרסומה פנו לקנלה בשיחה.','رح ينفتح رأيكم على واتساب. لإضافة صورة والموافقة على نشرها، احكوا مع كانيلا بالمحادثة.')}</p>
      <p role="status" id="fb-alert" hidden>{t('כתבו כמה מילים לפני השליחה.','اكتبوا رأيكم قبل الإرسال.')}</p>
      <a class="service-send" id="feedback-send" rel="noreferrer">{wa}{t('לשליחת המשוב בוואטסאפ','إرسال الرأي عبر واتساب')}</a>
    </dialog>'''
