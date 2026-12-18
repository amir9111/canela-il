"""Cinnamon roll menu. Keys are stored in clients' baskets in both languages."""
from urllib.parse import quote

FLAVORS = (
    ('classic', 'קלאסי', 'كلاسيك', 'בציפוי קרם גבינה עשיר.', 'مع صوص الجبنة الكريميّة الغنيّ.'),
    ('mix', 'מיקס קוקיז', 'مكس كوكيز', 'במילוי ובעיטור של שברי עוגיות.', 'سينابون محشي ومزيّن بقطع الكوكيز.'),
    ('glaze', 'קלאסי עם גלייז וקינמון', 'كلاسيك مع جليز وقرفة', '', ''),
    ('caramel', 'קרמל', 'كراميل', '', ''),
    ('oreo', 'אוראו', 'أوريو', '', ''),
    ('dubai', 'דובאי', 'دبي', '', ''),
    ('snickers', 'סניקרס', 'سنيكرز', '', ''),
    ('blueberry', 'אוכמניות', 'اوخمنيوت', '', ''),
    ('pistachio', 'פיסטוק', 'بستاشيو', '', ''),
    ('lotus', 'לוטוס', 'لوتوس', '', ''),
)

def taste_modal(t, name, post, plus, minus, xmark, wa, ig, play, out, zoom, chev):
    rows = []
    for key,he,ar,desc_he,desc_ar in FLAVORS:
        flavor = t(he,ar)
        badge = '<em>'+t('המיוחד','المميّز')+'</em>' if key=='mix' else ''
        desc = '<small>'+t(desc_he,desc_ar)+'</small>' if desc_he else ''
        rows.append(f'''<li class="flavor-row" data-flavor="{key}" data-name="{flavor}">
          <button type="button" class="flavor-preview" aria-pressed="false" aria-controls="roll-photo" aria-label="{t('תצוגת הטעם','معاينة النكهة')} · {flavor}">
            <img class="flavor-art" src="/images/flavors/{key}.webp" width="506" height="506" alt="" loading="lazy">
            <span class="flavor-copy"><span><strong>{flavor}</strong>{badge}</span>{desc}</span>
          </button>
          <div class="flavor-step" role="group" aria-label="{flavor}">
            <button type="button" data-change="1" aria-label="{t('הוספה','إضافة')} · {flavor}">{plus}</button>
            <b hidden>0</b>
            <button type="button" data-change="-1" hidden aria-label="{t('הפחתה','تقليل')} · {flavor}">{minus}</button>
          </div>
        </li>''')
    availability = quote(t('היי קנלה, אילו טעמי סינמון רולס זמינים היום?','مرحبا كانيلا، شو نكهات السينامون رولز المتوفّرة اليوم؟'))
    disclaimer=t('התמונות להמחשה בלבד','الصور للتوضيح فقط')
    photo_nav=f'''<button type="button" data-slide="-1" aria-label="{t('לטעם הקודם','النكهة السابقة')}">{chev}</button><span class="roll-index" dir="ltr"></span><button type="button" data-slide="1" aria-label="{t('לטעם הבא','النكهة التالية')}">{chev}</button>'''
    return f'''<dialog id="roll-menu" aria-labelledby="roll-title" aria-describedby="roll-guide">
 <div class="roll-sheet">
  <div class="roll-cover">
   <button type="button" class="roll-dismiss" aria-label="{t('סגירה','إغلاق')}" autofocus>{xmark}</button>
   <div class="roll-focus">
    <p class="roll-type">{name} · {len(FLAVORS)} {t('טעמים','نكهات')}</p>
    <h2 id="roll-title" class="sr-only">{t('בחרו את הטעמים שלכם','اختاروا نكهتكم المفضّلة')}</h2>
    <p id="roll-current" aria-live="polite" aria-atomic="true"></p>
    <p class="roll-disclosure">{disclaimer}</p>
   </div>
   <button id="roll-photo" type="button" aria-haspopup="dialog" aria-label="{t('הגדלת התמונה','تكبير الصورة')}"><span class="roll-stack"></span><span class="roll-expand">{zoom}</span></button>
   <div class="roll-nav">{photo_nav}</div>
  </div>
  <div class="roll-bar"><span id="roll-guide" role="status"></span><button type="button" id="roll-clear">{t('איפוס','مسح الكل')}</button></div>
  <div class="roll-scroll" role="region" tabindex="0" aria-label="{t('רשימת טעמים','قائمة النكهات')}">
    <ul>{''.join(rows)}</ul>
    <p class="roll-information">{t('תמונות הטעמים נוצרו בבינה מלאכותית להמחשה בלבד. את הרכיבים והאלרגנים יש לברר עם קנלה.','صُوَر النكهات مولّدة بالذكاء الاصطناعي للتوضيح فقط. استفسروا من كانيلا عن المكوّنات ومسبّبات الحساسية.')}</p>
    <div class="roll-links">
      <button type="button" data-films="cinnamon">{play}{t('לסרטון','الفيديو')}</button>
      <a href="{post}" {out}>{ig}{t('באינסטגרם','إنستغرام')}</a>
      <a href="https://wa.me/972545222945?text={availability}" {out}>{wa}{t('בדיקת זמינות','فحص التوفّر')}</a>
    </div>
  </div>
  <div class="roll-bottom">
    <div id="roll-pricing" hidden>
      <span class="roll-rate"><span id="roll-rate-label"></span><strong id="roll-price" dir="ltr"></strong>
        <del id="roll-previous" hidden><span class="sr-only">{t('במקום','بدل')}</span> <bdi dir="ltr"></bdi></del>
      </span>
      <span id="roll-offer" hidden>{t('מבצע סוף שנה','عرض نهاية السنة')}</span>
      <span id="roll-subtotal" hidden>{t('סה״כ','المجموع')} <strong dir="ltr"></strong></span>
    </div>
    <button type="button" id="roll-save" aria-describedby="roll-pricing" disabled><span></span><b dir="ltr" hidden></b></button>
  </div>
 </div>
</dialog>
<dialog id="roll-zoom" aria-labelledby="zoom-name">
 <div class="zoom-card">
  <button type="button" class="roll-dismiss" aria-label="{t('סגירה','إغلاق')}" autofocus>{xmark}</button>
  <div class="roll-stack"></div>
  <div class="zoom-text"><div><h2 id="zoom-name" aria-live="polite"></h2><p>{disclaimer}</p></div><div class="roll-nav">{photo_nav}</div></div>
 </div>
</dialog>'''
