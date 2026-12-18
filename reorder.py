"""Recall the product selection from the last WhatsApp draft opened on this device."""

def reorder(t, svg, xmark):
    again = svg('<path d="M3 11A9 9 0 1 1 6 19m-3-8V5m0 6h6"/><path d="M12 7v5l3 2"/>')
    return f'''
 <aside id="reorder" class="wrap" hidden aria-label="{t('הזמנה חוזרת','إعادة الطلب')}">
   <button type="button" id="repeat-open" aria-haspopup="dialog" aria-controls="repeat-dialog">
     {again}<span><strong>{t('להזמין שוב?','نرجع نطلب؟')}</strong><span id="repeat-summary"></span></span>
     <b>{t('לטיוטה האחרונה','آخر مسوّدة')}</b>
   </button>
 </aside>
 <dialog id="repeat-dialog" aria-labelledby="repeat-title" aria-describedby="repeat-note">
   <div class="repeat-heading">
     <h2 id="repeat-title">{t('הזמנה חוזרת','إعادة الطلب')}</h2>
     <button type="button" id="repeat-close" aria-label="{t('סגירה','إغلاق')}" autofocus>{xmark}</button>
   </div>
   <p id="repeat-note">{t('המאפים מהטיוטה האחרונה שפתחתם בוואטסאפ, במחירי התפריט הנוכחיים. פרטים אישיים וברכות לא הועתקו.', 'الأصناف من آخر مسوّدة فتحتوها بواتساب، بأسعار المنيو الحالية. التفاصيل الشخصية والمعايدات ما انتقلت.')}</p>
   <ul id="repeat-list"></ul>
   <div id="repeat-total" aria-live="polite"><span></span><strong></strong></div>
   <p id="repeat-quote" hidden>{t('את מחיר המארזים שלא תומחרו ואת דמי המשלוח, אם יש, מתאמים עם קנלה.', 'سعر البوكسات اللي ما إلها سعر وتكلفة التوصيل، إذا في، بالتنسيق مع كانيلا.')}</p>
   <a id="repeat-direct" rel="noreferrer" hidden>{t('הזמנה חוזרת בוואטסאפ','اطلبوا نفس الأصناف على واتساب')}</a>
   <button id="repeat-replace" type="button" aria-describedby="repeat-warning">{t('החלפת הסל ועריכה','استبدال السلّة وتعديلها')}</button>
   <p id="repeat-warning">{t('החלפת הסל תסיר את התכולה הנוכחית, כולל ברכות.', 'إذا استبدلتوا السلّة، رح تنحذف الأصناف والمعايدات الموجودة فيها.')}</p>
   <button id="repeat-forget" type="button">{t('מחיקת הטיוטה השמורה','حذف المسوّدة المحفوظة')}</button>
 </dialog>'''
