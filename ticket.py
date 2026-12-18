"""A print-only view of the items and totals. No personal data, forms or cart storage."""
import json
from routes import write_page, HEBREW, ARABIC
from tastes import FLAVORS

def ticket_catalog(t,names,site):
    values={'names':names,'flavors':{key:t(he,ar) for key,he,ar,*_ in FLAVORS},'site':site}
    return '<script type="application/json" id="ticket-catalog">'+json.dumps(values,ensure_ascii=False).replace('<',r'\u003c')+'</script>'

def print_page(lang,t,svg,names,site):
    home=t(HEBREW,ARABIC)
    other=t(ARABIC,HEBREW)
    printer=svg('<path d="M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11.5h1"/>')
    html=f'''<!doctype html>
<html lang="{lang}" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex,nofollow,noarchive">
  <meta name="referrer" content="no-referrer">
  <meta name="theme-color" content="#352016">
  <title>{t('בון הזמנה','تذكرة الطلب')} · Canela Sweet Bakery</title>
  <link rel="icon" type="image/svg+xml" href="/icon.svg">
  <link rel="stylesheet" href="/ticket.css?v=15">
  {ticket_catalog(t,names,site)}
  <script defer src="/prices.js?v=15"></script>
  <script defer src="/ticket.js?v=15"></script>
  <script defer src="/bon.js?v=15"></script>
</head>
<body class="ticket-page">
  <nav class="ticket-bar" aria-label="{t('אפשרויות הבון','خيارات الطباعة')}">
    <a id="ticket-language" href="{other}bon/" lang="{t('ar','he')}">{t('العربية','עברית')}</a>
    <button type="button" id="print-ticket" hidden>{printer}{t('הדפסת הבון','طباعة الطلب')}</button>
  </nav>
  <main>
    <article class="receipt" hidden aria-label="{t('בון הזמנה','تذكرة الطلب')}"></article>
    <p class="ticket-note" id="ticket-help" hidden>{t('עותק להדפסה עם פירוט המוצרים והמחירים. פרטים אישיים, הערות וברכות מופיעים רק בהודעת הוואטסאפ. לפני הכנה יש לוודא את הפרטים מול הלקוח.','نسخة للطباعة بتفاصيل الأصناف والأسعار. البيانات الشخصية والملاحظات والمعايدات في رسالة واتساب فقط. تأكّدوا من الطلب مع الزبون قبل التحضير.')}</p>
    <p class="ticket-note" id="ticket-error" hidden role="alert">{t('הקישור לבון חסר או לא תקין. פתחו את הקישור המלא מהודעת הוואטסאפ.','رابط الطلب ناقص أو غير صالح. افتحوا الرابط كاملًا من رسالة واتساب.')}</p>
    <noscript>{t('להצגת הבון יש להפעיל JavaScript.','فعّلوا JavaScript لعرض الطلب.')}</noscript>
    <a class="ticket-home" href="{home}#menu">{t('לתפריט של קנלה','لمنيو كانيلا')}</a>
  </main>
</body>
</html>'''
    write_page(lang,'bon',html)
