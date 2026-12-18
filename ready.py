from tastes import FLAVORS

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
            <a class="rp-order" rel="noreferrer" aria-describedby="rp-hint">{wa}<span>{t('להזמנה בוואטסאפ','اطلبوا عبر واتساب')}</span></a>
            <button type="button" class="rp-add" aria-haspopup="dialog">{bag}<span>{t('לסל','للسلّة')}</span></button>
          </div>
          <button class="rp-cancel" type="button" hidden>{t('ביטול עריכה','إلغاء التعديل')}</button>
        </article>'''
    return f'''<section id="ready" aria-labelledby="rp-title">
      <div class="wrap rp-wrap">
        <div class="rp-title">{sprig}<h2 id="rp-title">{t('מארזי הסינמון','بوكسات السينامون')}</h2>{sprig}</div>
        <p class="rp-intro">{t('בחרו מארז מוכן. רוצים טעם אחר? לחצו על המאפה להחלפה.','اختاروا بوكس جاهز. بدّكم نكهة ثانية؟ اضغطوا على القطعة وبدّلوها.')}</p>
        <div class="rp-tabs" role="group" aria-label="{t('גודל המארז','حجم البوكس')}">{tabs}</div>
        <div class="rp-showcase">{cards}</div>
        <p id="rp-hint">{t('הזמנה ישירה כוללת רק את המארז שבחרתם. למוצרים נוספים הוסיפו לסל. המחיר לפני דמי משלוח. התמונות להמחשה בלבד.','الطلب المباشر بيشمل البوكس المختار فقط. لطلب أصناف إضافية، أضيفوه للسلّة. السعر قبل رسوم التوصيل. الصور للتوضيح فقط.')}</p>
        <div class="rp-links"><a href="#challenge">{t('מתלבטים? לאתגר הטעמים','محتارين؟ جرّبوا تحدّي النكهات')}</a><a href="#box">{t('למארז בהרכבה אישית','ركّبوا بوكس خاص')}</a><a href="#reviews">{t('לקוחות מספרים','آراء زبائننا')}</a></div>
      </div>
    </section>'''
