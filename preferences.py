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
<dialog id="storage-dialog" dir="rtl" aria-labelledby="storage-title" aria-describedby="storage-summary">
 <div class="storage-copy">
   <div class="storage-heading">
     <h2 tabindex="-1" id="storage-title" autofocus>
       <svg aria-hidden="true" viewBox="0 0 32 32" fill="currentColor">
         <path d="M16 2a14 14 0 1 0 14 14 6.6 6.6 0 0 1-7.2-6.8A6.8 6.8 0 0 1 16 2Z" fill="#f5be7b" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
         <circle cx="10" cy="11" r="2"/><circle cx="18" cy="16" r="2.1"/><circle cx="10" cy="21" r="1.6"/><circle cx="21" cy="23" r="1.65"/><circle cx="27" cy="5" r="1.65"/>
       </svg>
       {t('עוגיות ופרטיות','الخصوصية وملفات الارتباط')}
     </h2>
     <a href="{other}" lang="{t('ar','he')}" class="storage-language">{globe}{t('العربية','עברית')}</a>
   </div>
   <p id="storage-summary">{t('באישורכם נשמור את הסל וההעדפות לביקור הבא ונמדוד בעילום שם לאילו שלבים הגעתם, עד המעבר לוואטסאפ.','بموافقتكم نحفظ السلّة والتفضيلات للزيارة القادمة ونقيس مراحل الطلب اللي وصلتولها حتى الانتقال لواتساب، بدون تحديد هويّتكم.')}</p>
   <details class="storage-about">
     <summary>{t('מה נשמר בדפדפן?','شو بينحفظ بالمتصفّح؟')}</summary>
     <p id="storage-remember">{t('עוגיות אבטחה חיוניות פועלות תמיד. אם תדחו, הסל, בחירות ההזמנה האחרונה והגדרות הנגישות יישמרו בלשונית הזו בלבד והלחיצות לא ייספרו. הבחירה תישמר בדפדפן ואפשר לשנות אותה בכל עת.','ملفات الارتباط الضرورية للحماية تعمل دائمًا. عند الرفض تبقى السلّة واختيارات آخر طلب وإعدادات الإتاحة في علامة التبويب الحالية فقط ولا نحسب النقرات. يُحفظ اختياركم في المتصفّح ويمكنكم تغييره في أيّ وقت.')}</p>
     <a class="storage-more" href="{policy}" {attributes}>{t('למדיניות העוגיות','سياسة ملفات الارتباط')}</a>
   </details>
   <p class="storage-status" hidden></p>
   <div class="storage-actions">
     <button type="button" data-choice="allow">{t('אישור','موافقة')}</button>
     <button type="button" data-choice="essential">{t('דחייה','رفض')}</button>
   </div>
 </div>
</dialog>'''
