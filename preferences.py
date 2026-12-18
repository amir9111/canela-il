"""Consent surfaces shared by storefront and standalone customer information pages."""

from routes import HEBREW, ARABIC

def trigger(t):
    return f'<button hidden type="button" data-storage-settings aria-haspopup="dialog" aria-controls="storage-dialog">{t("הגדרות עוגיות","إعدادات ملفات الارتباط")}</button>'

def dialog(t, page=''):
    other=t(ARABIC,HEBREW)+(page+'/' if page else '')
    policy=t(HEBREW,ARABIC)+'cookies/'
    attributes='target="_blank" rel="noopener noreferrer"' if page else 'data-policy="cookies" aria-haspopup="dialog"'
    globe='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c-6 5-6 14 0 19 6-5 6-14 0-19Z"/></svg>'
    return f'''
<dialog id="storage-dialog" dir="rtl" aria-labelledby="storage-title" aria-describedby="storage-summary storage-remember">
 <div class="storage-hero">
   <img src="/canela.svg" width="128" height="57" alt="Canela Sweet Bakery">
 </div>
 <div class="storage-copy">
   <div class="storage-heading">
     <h2 tabindex="-1" id="storage-title" autofocus>{t('עוגיות ופרטיות','الخصوصية وملفات الارتباط')}</h2>
     <a href="{other}" lang="{t('ar','he')}" class="storage-language">{globe}{t('العربية','עברית')}</a>
   </div>
   <p id="storage-summary">{t('עוגיות אבטחה חיוניות פועלות תמיד. באישורכם נשמור את הסל, את בחירות ההזמנה האחרונה והגדרות הנגישות גם לביקור הבא. אם תדחו, הם יישמרו רק בלשונית הזו.','ملفات الارتباط الضرورية للحماية تعمل دائمًا. بموافقتكم نحفظ السلّة واختيارات آخر طلب وإعدادات الإتاحة لزيارتكم القادمة. عند الرفض تبقى هذه البيانات في علامة التبويب الحالية فقط.')}</p>
   <p id="storage-remember">{t('הבחירה תישמר בדפדפן ואפשר לשנות אותה בכל עת.','يُحفظ اختياركم في المتصفّح ويمكن تغييره في أيّ وقت.')}</p>
   <a class="storage-more" href="{policy}" {attributes}>{t('למדיניות העוגיות','سياسة ملفات الارتباط')}</a>
   <p class="storage-status" hidden></p>
   <div class="storage-actions">
     <button type="button" data-choice="allow">{t('אישור','موافقة')}</button>
     <button type="button" data-choice="essential">{t('דחייה','رفض')}</button>
   </div>
 </div>
</dialog>'''
