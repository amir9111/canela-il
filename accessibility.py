"""Localized display options for Canela's RTL storefront."""


def accessibility(t):
    title = t('הגדרות נגישות', 'إعدادات الإتاحة')
    symbol = '''<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="4.5" r="2.15"/><path d="M3.3 8.2c5.8 1.85 11.6 1.85 17.4 0M12 10v4m-4.7 7.3L12 14l4.7 7.3"/>
    </svg>'''
    sizes = ''.join(
        f'<label><input type="radio" name="a11y-size" value="{percent}"'
        + (' checked' if percent==100 else '')
        + f'><span dir="ltr">{percent}%</span></label>'
        for percent in (100,115,130)
    )
    return f'''
<template id="a11y-triggers">
  <button type="button" class="skip a11y-quick" data-access-options aria-haspopup="dialog" aria-controls="a11y-panel">{title}</button>
  <button type="button" id="a11y-entry" data-access-options aria-haspopup="dialog" aria-controls="a11y-panel" aria-label="{title}">{symbol}<span>{t('נגישות','الإتاحة')}</span></button>
</template>
<dialog id="a11y-panel" aria-labelledby="a11y-title">
 <div class="a11y-surface">
  <div class="a11y-heading">
    <h2 id="a11y-title">{title}</h2>
    <button type="button" class="a11y-close" aria-label="{t('סגירה','إغلاق')}" autofocus>
      <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M6 18 18 6"/></svg>
    </button>
  </div>
  <div class="a11y-settings">
    <fieldset>
      <legend>{t('גודל הטקסט','حجم النص')}</legend>
      <div class="a11y-size">{sizes}</div>
    </fieldset>
    <label class="a11y-option"><span>{t('ניגודיות גבוהה','تباين عالٍ')}</span><input type="checkbox" id="a11y-contrast"></label>
    <label class="a11y-option"><span>{t('הדגשת קישורים בקו תחתון','وضع خط تحت الروابط')}</span><input type="checkbox" id="a11y-links"></label>
    <label class="a11y-option"><span>{t('הפחתת תנועה והפסקת הפעלה אוטומטית','تقليل الحركة وإيقاف التشغيل التلقائي')}</span><input type="checkbox" id="a11y-motion"></label>
    <p hidden id="a11y-system">{t('הפחתת תנועה פעילה בהגדרות המכשיר.','تقليل الحركة مفعّل في إعدادات الجهاز.')}</p>
    <p id="a11y-status" role="status" aria-live="polite"></p>
    <a href="#accessibility" data-policy="accessibility">{t('הצהרת נגישות ויצירת קשר','بيان الإتاحة والتواصل معنا')}</a>
  </div>
  <div class="a11y-actions">
    <button type="button" id="a11y-reset">{t('איפוס הגדרות','إعادة الضبط')}</button>
    <button type="button" class="a11y-done">{t('סיום','تمّ')}</button>
  </div>
 </div>
</dialog>'''
