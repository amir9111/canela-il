from html import escape
from service import REVIEWS
from tastes import FLAVORS

def preview(t,svg):
    # The three short messages stay readable in the compact pack layout.
    pause=svg('<path d="M8 6v12M16 6v12" stroke-width="3"/>')
    play=svg('<path d="M7 4v16l12-8Z" fill="currentColor"/>')
    arrow=svg('<path d="M21 12H3M10 5l-7 7 7 7"/>')
    notes=''
    for i in (3,7,5):
        width,height,original,translation=REVIEWS[i-1]
        caption=t(f'<span class="rp-translation" lang="he">{escape(translation)}</span>','')
        notes+=f'''<span class="rp-message"{' hidden' if notes else ''}>
            <img lang="ar" dir="rtl" loading="lazy" decoding="async" fetchpriority="low"
              width="{width}" height="{height}" src="/images/reviews/note-{i}.webp" alt="{escape(original)}">
            {caption}
          </span>'''
    return f'''<div class="rp-proof">
      <a href="#reviews" class="rp-proof-link">
        <span class="rp-proof-title">{t('לכל המלצות הלקוחות','كلّ آراء زبائننا')}{arrow}</span>
        <span class="rp-messages" id="rp-messages" aria-live="off">{notes}</span>
      </a>
      <button type="button" hidden class="rp-proof-toggle" aria-controls="rp-messages"
              data-pause="{t('השהיית ההמלצות','إيقاف تبديل الآراء مؤقتًا')}"
              data-resume="{t('הפעלת ההמלצות','تشغيل تبديل الآراء')}">{pause}{play}</button>
    </div>'''

def ready(t,svg,wa,bag,present,sprig):
    variants=[
      (4,t('רביעיית הטעימות','رباعية التذوّق'),['classic','pistachio','oreo','caramel']),
      (6,t('שישייה לשיתוף','ستّة للمشاركة'),['lotus','classic','dubai','pistachio','mix','snickers']),
      (9,t('תשיעייה לאירוח','تسعة للضيافة'),['classic','pistachio','oreo','caramel','dubai','lotus','mix','blueberry','glaze'])]
    pen=svg('<path d="M4 16 16 4a2.8 2.8 0 0 1 4 4L8 20l-5 1 1-5Zm10-10 4 4M4 16l4 4"/>')
    names={key:t(he,ar) for key,he,ar,*_ in FLAVORS}
    tabs=cards=''
    for n,heading,keys in variants:
        count=str(n)+t(' יחידות',' قطع')
        tabs+=f'''<button type="button" data-pick-size="{n}" aria-pressed="{str(n==4).lower()}" aria-controls="ready-{n}"><span>{count}</span><bdi dir="ltr"></bdi></button>'''
        pieces=''.join(f'''<button type="button" class="rp-piece" data-original="{key}" aria-label="{names[key]}" aria-haspopup="dialog">
              <img width="506" height="506" loading="lazy" class="bun-crop" src="/images/flavors/{key}.webp" alt=""><i>{pen}</i></button>''' for key in keys)
        cards+=f'''<article id="ready-{n}" data-count="{n}" aria-labelledby="rp-name-{n}" class="rp-choice{' is-picked' if n==4 else ''}">
          <div class="rp-hd"><h3 id="rp-name-{n}">{heading}</h3>
            <div class="rp-cost"><strong dir="ltr"></strong><del dir="ltr" hidden></del></div>
          </div>
          <div class="rp-photo">
            <div class="rp-tray" role="group" aria-label="{t('לחצו על מאפה כדי להחליף טעם','اضغطوا على قطعة لتبديل النكهة')} · {count}">
              {pieces}
              <span class="rp-lip" aria-hidden="true"><img src="/canela.svg" width="72" height="32" alt=""></span>
            </div>
          </div>
          <p class="rp-selection" aria-live="polite"></p>
          <div class="rp-extra">
            <button type="button" class="rp-gift" aria-haspopup="dialog">{present}<span></span></button>
            <button class="rp-reset" type="button" hidden>{t('איפוס טעמים','إرجاع النكهات')}</button>
          </div>
          <div class="rp-actions">
            <a class="rp-order" rel="noreferrer" aria-describedby="rp-name-{n} rp-hint">{wa}
              <span>{t('להזמנה בוואטסאפ','اطلبوا عبر واتساب')}
                <small>{t('המארז בלבד','البوكس فقط')} · <bdi dir="ltr"></bdi></small>
              </span>
            </a>
            <button type="button" class="rp-add" aria-haspopup="dialog" aria-describedby="rp-name-{n}">{bag}
              <span><span class="rp-add-label">{t('הוספה לסל','أضيفوا للسلّة')}</span><small hidden></small></span>
            </button>
          </div>
          <button class="rp-cancel" type="button" hidden>{t('ביטול עריכה','إلغاء التعديل')}</button>
        </article>'''
    return f'''<section id="ready" aria-labelledby="rp-title">
      <div class="wrap rp-wrap">
        <div class="rp-title">{sprig}<h2 id="rp-title">{t('מארזי הסינמון','بوكسات السينامون')}</h2>{sprig}</div>
        <p class="rp-intro">{t('לחצו על מאפה להחלפת הטעם','اضغطوا على القطعة لتبدّلوا النكهة')}</p>
        <div class="rp-tabs" role="group" aria-label="{t('גודל המארז','حجم البوكس')}">{tabs}</div>
        <div class="rp-showcase">{cards}</div>
        <p id="rp-hint">{t('להזמנה עם מוצרים נוספים, הוסיפו לסל. המחיר לפני משלוח. התמונות להמחשה בלבד.','لطلب أصناف إضافية، أضيفوا البوكس للسلّة. السعر قبل التوصيل. الصور للتوضيح فقط.')}</p>
        {preview(t,svg)}
        <div class="rp-links"><a href="#challenge">{t('מתלבטים? לאתגר הטעמים','محتارين؟ جرّبوا تحدّي النكهات')}</a><a href="#box">{t('למארז בהרכבה אישית','ركّبوا بوكس خاص')}</a></div>
      </div>
    </section>'''
