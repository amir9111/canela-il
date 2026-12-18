"""Service and feedback surfaces. Only publish verified details and consented reviews."""
from html import escape

INFO={'delivery': ('נצרת והסביבה', 'الناصرة وضواحيها')}

# Approved anonymous excerpts in the original spelling, with a Hebrew translation.
# Keep private chat screenshots and customer details out of the public repository.
REVIEWS=(
    ('بس دقنا بالسياره مقدرناش نقاوم', 'כבר טעמנו באוטו, לא יכולנו להתאפק.'),
    ('بجنن البوكس بشهي', 'המארז משגע, ממש עושה חשק!'),
    ('السينامون كتير كانو زاكيات شغل مرتب كتير كتير', 'הסינמונים היו ממש טעימים. איזו עבודה מוקפדת!'),
    ('الطعمه دمار بتشهي', 'הטעם הורס, עושה חשק לעוד!'),
    ('في عندك بعد ؟', 'יש לך עוד?'),
    ('يعطيكي العافية بجننو يسلم ايديكي', 'כל הכבוד לך, הם מדהימים! תודה על ההשקעה.'),
)

def customer_notes(t,svg,wa):
    arrow=svg('<path d="M21 12H3M10 5l-7 7 7 7"/>')
    heart=svg('<path d="M12 21C9 18 1.5 13 2 7.5 2.4 2.8 9 2.2 12 8c2.2-6 9-5.6 10-.7C23 13 15 18 12 21Z"/>')
    cards=''
    for original,translation in REVIEWS:
        original=escape(original)
        caption=t(f'<figcaption lang="ar" dir="rtl">{original}</figcaption>','')
        cards+=f'''<figure class="customer-note">
          <div class="note-marks" aria-hidden="true"><span>“</span>{heart}</div>
          <blockquote>{t(escape(translation),original)}</blockquote>{caption}
        </figure>'''
    return f'''<section id="reviews" class="customer-notes wrap" aria-labelledby="reviews-title">
      <div class="kicker">{wa}{t('מתוך הודעות הוואטסאפ שלכם','من رسايلكم عالواتساب')}</div>
      <h2 id="reviews-title">{t('אחרי הביס הראשון','بعد أوّل لقمة')}</h2>
      {t('<p class="notes-language">קטעים מההודעות בערבית עם תרגום לעברית</p>','')}
      <div class="notes-track" id="notes-track" tabindex="0" role="group" aria-label="{t('חוות דעת של לקוחות','آراء زبائننا')}">{cards}</div>
      <div class="notes-controls" hidden>
        <button type="button" data-notes-prev aria-controls="notes-track" aria-label="{t('להודעה הקודמת','للرسالة السابقة')}">{arrow}</button>
        <span role="status" aria-atomic="true" dir="ltr"></span>
        <button type="button" data-notes-next aria-controls="notes-track" aria-label="{t('להודעה הבאה','للرسالة التالية')}">{arrow}</button>
      </div>
      <a class="notes-choose" href="#ready">{t('לבחירת מארז סינמון','اختاروا بوكس السينامون')}{arrow}</a>
    </section>'''

def cart_extra(t,plus):
    return f'''<div id="cart-cookie" hidden>
      <img src="/images/item-1.webp" width="56" height="56" loading="lazy" alt="">
      <div><strong>{t('גם עוגייה ליד?','نضيف كوكيز؟')}</strong><span>{t('עוגיית ענק בלי תוספות','كوكيز كبيرة بدون إضافات')}</span></div>
      <button type="button" aria-label="{t('הוספת עוגייה בלי תוספות','إضافة كوكيز بدون إضافات')}">{plus}<bdi dir="ltr"></bdi></button>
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
      <div class="service-links">{buttons}</div>
    </section>
    <dialog id="timing-dialog" class="canela-service" aria-labelledby="timing-title">
      <div class="service-heading"><h2 id="timing-title">{t('בירור מול קנלה','اسألوا كانيلا')}</h2><button type="button" data-service-close aria-label="{t('סגירה','إغلاق')}">{xmark}</button></div>
      <p>{t('בחרו מה תרצו לברר ונכין שאלה לוואטסאפ. קנלה תאשר את הפרטים בשיחה.','اختاروا شو بدّكم تعرفوا ومنجهّز سؤال لواتساب. كانيلا بتأكّد التفاصيل بالمحادثة.')}</p>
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
