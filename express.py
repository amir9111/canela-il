"""Quick cinnamon orders. All totals use the live product catalogue in prices.js."""
from tastes import FLAVORS

def express(t,svg,bag,wa,arrow,xmark,plus,minus):
    bolt=svg('<path d="M14 2 4 14h7l-1 8 10-12h-7l1-8Z" fill="currentColor" stroke-width="1"/>')
    start=t('הזמנה מהירה','طلب سريع')
    counts=''
    for size,key in [(1,'classic'),(4,'pistachio'),(6,'lotus'),(9,'oreo')]:
        label=t('יחידות בודדות','قطع فردية') if size==1 else t(f'מארז {size}',f'بوكس {size}')
        counts+=f'''<button type="button" data-ex-size="{size}" aria-pressed="false">
          <img loading="lazy" width="506" height="506" src="/images/flavors/{key}.webp" alt="">
          <span>{label}</span><bdi dir="ltr"></bdi></button>'''
    flavors=''
    for key,he,ar,*_ in FLAVORS:
        name=t(he,ar)
        flavors+=f'''<div class="ex-taste" data-ex-key="{key}">
           <button type="button" data-ex-add aria-label="{t('הוספת','إضافة')} {name}">
             <img src="/images/flavors/{key}.webp" loading="lazy" width="506" height="506" alt="">
             <span>{name}</span><i>{plus}</i></button>
           <button type="button" data-ex-remove hidden aria-label="{t('הסרת','إزالة')} {name}">{minus}</button><b hidden></b>
        </div>'''
    return f'''<div class="dock" hidden>
      <button type="button" id="express-open" aria-haspopup="dialog" aria-controls="express">{bolt}<span>{start}</span>{arrow}</button>
      <button type="button" id="dock-cart" data-opencart aria-haspopup="dialog" aria-describedby="dock-description" hidden>{bag}<b data-total>0</b>
        <span>{t('לסל','للسلّة')}</span><bdi class="dock-cost"></bdi></button>
      <span class="sr-only" id="dock-description"></span>
    </div>
    <dialog id="express" aria-labelledby="ex-title">
      <div class="ex-sheet">
        <div class="ex-top">
          <div class="ex-heading"><strong>{bolt}{start}</strong>
            <span id="ex-index" dir="ltr"></span>
            <button type="button" class="ex-close" aria-label="{t('סגירה','إغلاق')}">{xmark}</button>
          </div>
          <ol class="ex-progress">{''.join(f'<li>{label}</li>' for label in [t('כמות','الكمّية'),t('טעמים','النكهات'),t('סיכום','الملخّص')])}</ol>
          <h2 id="ex-title" tabindex="-1"></h2>
          <div id="ex-selection" hidden>
            <b id="ex-count" role="status"></b>
            <button type="button" id="ex-fill">{t('בחרו בשבילי','اختارولي')}</button>
            <button type="button" id="ex-clear">{t('איפוס','مسح')}</button>
          </div>
        </div>
        <div class="ex-body">
          <div data-ex-step="1">
            <div class="ex-sizes">{counts}</div>
            <div class="ex-qty">
              <strong id="ex-qty-label"></strong>
              <button type="button" id="ex-more" aria-label="{t('הגדלת כמות','زيادة الكمّية')}">{plus}</button>
              <output id="ex-amount">1</output>
              <button type="button" id="ex-less" aria-label="{t('הקטנת כמות','تقليل الكمّية')}">{minus}</button>
            </div>
            <button type="button" class="ex-secondary" id="ex-menu">{t('לעוגיות, צ׳ורוס ובוריק בתפריט','للكوكيز والتشوروس والبوريك بالمنيو')}{arrow}</button>
          </div>
          <div data-ex-step="2" hidden>
            <p class="ex-tip"></p>
            <div class="ex-flavors">{flavors}</div>
            <p class="ex-disclaimer">{t('התמונות להמחשה בלבד.','الصور للتوضيح فقط.')}</p>
          </div>
          <div data-ex-step="3" hidden>
            <div id="ex-items"></div>
            <button type="button" id="ex-edit" class="ex-secondary">{t('שינוי הטעמים','تعديل النكهات')}</button>
            <div class="ex-service">
              <strong>{t('משלוחים בנצרת והסביבה','توصيل بالناصرة وضواحيها')}</strong>
              <p>{t('ההזמנות בתיאום מראש. כתבו לנו בכל שעה בוואטסאפ ונאשר את ההזמנה, המועד ודמי המשלוח.','الطلبات بتنسيق مسبق. راسلونا عالواتساب بأي وقت ومنأكّدلكم الطلب والموعد وتكلفة التوصيل.')}</p>
              <button class="ex-secondary" data-service="delivery" type="button" aria-haspopup="dialog">{t('בירור משלוח וזמן הכנה','استفسار عن التوصيل ووقت التحضير')}</button>
            </div>
          </div>
        </div>
        <div class="ex-bottom">
          <label id="ex-existing" hidden><input type="checkbox" checked><span></span></label>
          <div class="ex-sum" role="status" aria-atomic="true"><span></span><strong></strong></div>
          <div class="ex-row">
            <button class="ex-back" type="button" hidden>{t('חזרה','رجوع')}</button>
            <button id="ex-next" type="button" class="ex-primary"><span></span>{arrow}</button>
            <a id="express-send" class="ex-primary" hidden rel="noreferrer">{wa}<span>{t('מעבר לוואטסאפ','متابعة بواتساب')}</span><bdi dir="ltr"></bdi></a>
          </div>
          <button id="ex-save" type="button" class="ex-secondary" hidden>{bag}{t('הוספה לסל והמשך לפרטי ההזמנה','أضيفوا للسلّة وكمّلوا لتفاصيل الطلب')}</button>
        </div>
      </div>
    </dialog>'''
