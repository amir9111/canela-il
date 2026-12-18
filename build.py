"""Render both RTL versions locally. No framework or server required."""
from challenge import challenge
from hero import promo
from ready import ready
from reorder import reorder
from service import service, cart_extra
from express import express
from ticket import print_page, ticket_catalog
from routes import HEBREW, ARABIC, write_page
from html import escape
import json
from box import box
import preferences
from accessibility import accessibility
from policies import policies, notice, link
from tastes import taste_modal, FLAVORS
from bite import bite
from hosting import hosting
from contact import contact
site = 'https://canela-il.pages.dev'
insta = 'https://www.instagram.com/canela.sweet.bakery/'
dm = 'https://ig.me/m/canela.sweet.bakery'
out = 'target="_blank" rel="noopener noreferrer"'

def svg(body, box='0 0 24 24', cls=''):
    return f'<svg viewBox="{box}" aria-hidden="true" class="icon {cls}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65">{body}</svg>'
ig=svg('<rect x="3" y="3" height="18" width="18" rx="5.4"/><circle cx="12" cy="12" r="4.4"/><circle cx="17.6" cy="6.6" r="1.18" stroke="none" fill="currentColor"/>')
pin=svg('<path d="M19 10c0 5-7 11.4-7 11.4S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>')
down=svg('<path d="m6 9 6 6 6-6"/>')
chev=svg('<path d="m15 5-7 7 7 7"/>')
check=svg('<path d="m5 12 5 5 9-10" />')
plus=svg('<path d="M12 5v14M5 12h14"/>')
copy=svg('<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a1 1 0 0 0 1 1h1"/>')
globe=svg('<circle cx="12" cy="12" r="9.6"/><ellipse cx="12" cy="12" rx="4.4" ry="9.6"/><path d="M2.5 12h19"/>')
bun=svg('''<path d="M7 33C3 13 48 4 59 23c10 17-27 28-41 18-13-10 11-24 26-19 17 5 2 17-14 14-11-3 3-10 9-7 3 1 1 4-4 3M7 32l3 14c4 20 51 13 52-4l-1-13M16 39l2 13M44 55l1-6M54 41l1 9M13 19l-3-5m10 1-1-7M8 23l-5-3M53 14l4-8m1 12 6-4" />''','0 0 68 62','bun')
heart=svg('''<path d="M15 24S-2 14 3 6c3-5 10-2 12 3 0-6 7-10 11-6 6 6-2 15-11 21Z" />''','0 0 30 27','heart')
sprig=svg('''<path d="M2 23Q32 26 70 14M12 23Q7 21 6 18q4 0 9 5m9 0Q16 18 15 13q6 1 10 10m9-1q-7-8-6-13 7 4 8 12m8-2q-8-11-4-16 5 5 6 15m8-1q-4-8-1-13 4 7 2 13M22 25q-5 5-12 5 4-4 12-5Zm10-1q-6 8-13 8 2-5 13-8Zm10-2q-4 9-12 10 6-8 12-10ZM56 18q-4 9-12 10 3-6 12-10Z" />''','0 0 72 36','sprig')
swash=svg('''<path pathLength="1" d="M254 25C202 11 87 28 48 27 15 26-3 9 7 6c6-2 11 4 15 9 1-17 18-20 16-7C35 28 11 31 3 30" />''','0 0 258 34','swash')
burst=svg('''<path d="M38 1Q31 8 25 28M9 9Q17 19 17 30M2 35l10 4" />''','0 0 40 42','burst')
ripple='''<svg class="wave" viewBox="0 0 1440 70" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="M0 41C190 4 330 14 493 39S788 78 982 38 1296 0 1440 31V70H0Z"/></svg>'''
logo='<img src="/canela.svg" width="154" height="69" alt="Canela Sweet Bakery" class="logo">'
bag=svg('<path d="M5 7.5h14l1.3 12.4a1.2 1.2 0 0 1-1.2 1.3H4.9a1.2 1.2 0 0 1-1.2-1.3L5 7.5Z"/><path d="M8.5 10V6a3.5 3.5 0 0 1 7 0v4"/>')
wa=svg('<path d="M3.7 16.5a9.7 9.7 0 1 1 3.8 3.9l-5.3 1.4Z"/><path fill="currentColor" stroke="none" d="M8.2 6.7c.5 0 1.1 0 1.3.6l.9 2.1c.4.8-.8 1.4-1 1.9.7 1.6 2.1 2.9 3.9 3.5.4-.2 1.2-1.9 1.8-1.6l2.3 1.1c.7.3.2 1.7-.3 2.2-.8.9-2.2 1.2-3.3.8-3.1-.9-5.7-3.1-7.2-6.1-.9-2 .1-4.5 1.6-4.5Z"/>')
play=svg('<path d="M7 4.8a.6.6 0 0 1 .9-.5l11.5 7.2a.62.62 0 0 1 0 1L8 19.7a.6.6 0 0 1-1-.5Z" fill="currentColor" stroke="none"/>',cls='playing')
pause=svg('<path d="M8 5v14m8-14v14" stroke-width="3.5"/>',cls='paused')
xmark=svg('<path d="m6 6 12 12M6 18 18 6"/>')
trash=svg('<path d="M3.5 6h17M9 6V3h6v3m-9.5 0 1 15h11l1-15m-8.8 4v7m4.6-7v7"/>')
minus=svg('<path d="M5 12h14"/>')
present=svg('<rect x="2" y="8" width="20" height="4.5" rx="1.3"/><path d="M4 12.5V21h16v-8.5M12 8v13m0-13C2 8 5 0 9 3c2 1.5 3 5 3 5Zm0 0c10 0 7-8 3-5-2 1.5-3 5-3 5Z"/>')
ids=['roll','cookies','churros','borek']
posts=['Dgf1U7phrXh','DgfzucghKLi','Dgf08_5BeNk','Dgf4BI0BRiI']
labels=['Cinnamon Roll','Crumbl Cookies','Churros','Turkish Börek']
arrow=svg('<path d="M21 12H3M10 5l-7 7 7 7"/>')
zoom=svg('<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>')
for lang in ('he','ar'):
    ar = lang=='ar'
    def t(he,arabic):
        return arabic if ar else he
    legal_footer,legal_dialog=policies(t,lang,site,xmark)
    names = [t('סינמון רולס','سينامون رولز'), t('עוגיות קראמבל','كرامبل كوكيز'),t('צ׳ורוס','تشوروس'),t('בורקס טורקי','بوريك تركي')]
    flavor_count = str(len(FLAVORS))+t(' טעמים',' نكهات')
    descs = [t('שכבות של בצק רך וקינמון, ב־'+flavor_count+' לבחירה.','طبقات من العجينة الطريّة والقرفة، بـ'+flavor_count+' على ذوقكم.'),t('עוגיית ענק במילוי עשיר, עם או בלי תוספות.','كوكيز كبيرة بحشوة غنيّة، مع أو بدون إضافات.'),t('צ׳ורוס חמים בסוכר וקינמון עם רוטב שוקולד לטבילה.','تشوروس سخنة بالسكر والقرفة، مع صوص شوكولاتة للتغميس.'),t('בורקס עגלה עם ביצה קשה, חמוצים ורוטב הבית.','بوريك تركي مع بيضة مسلوقة ومخلّلات وصوص البيت.')]
    title=t('קנלה | מאפייה בנצרת','كانيلا | مخبز في الناصرة')+' · Canela Sweet Bakery'
    description=t('סינמון רולס ב־'+flavor_count+', עוגיות קראמבל, צ׳ורוס ובורקס טורקי בעבודת יד בקנלה. הזמינו בוואטסאפ למשלוח עד הבית בנצרת והסביבה.','سينامون رولز بـ'+flavor_count+'، كرامبل كوكيز، تشوروس وبوريك تركي بنعملها بإيدينا في كانيلا. اطلبوا عالواتساب ومنوصّل لباب البيت بالناصرة وضواحيها.')
    nav=[('ready',t('מארזים','بوكسات')),('menu',t('התפריט','المنيو')),('box',t('מארז אישי','بوكس خاص')),('bite',t('ביס ראשון','أوّل لقمة')),('story',t('הסיפור שלנו','حكايتنا')),('reviews',t('מה כתבתם לנו','شو كتبتولنا')),('hosting',t('אירוח','ضيافة')),('order',t('שאלות וקשר','أسئلة وتواصل'))]
    navlinks=''.join(f'<a href="#{k}">{v}</a>' for k,v in nav)
    canon=site+t(HEBREW,ARABIC)
    schema={'@context':'https://schema.org','@type':'Bakery','name':'Canela Sweet Bakery','url':canon,'telephone':'+972545222945','image':site+'/images/share.jpg','hasMenu':canon+'#menu','sameAs':[insta],'address':{'@type':'PostalAddress','addressLocality':t('נצרת','الناصرة'),'addressCountry':'IL'},'areaServed':t('נצרת והסביבה','الناصرة وضواحيها'),'description':description}
    cart_title=t('הסל שלי','سلّتي')
    cart_open=t('לצפייה בסל','عرض السلّة')
    add=t('הוספה לסל','أضف للسلّة')
    close=t('סגירה','إغلاق')
    motion=t('השהיית הסרטון','إيقاف الفيديو مؤقتًا')
    prices=t('אפשר לבקש תשלום ב־bit או ב־PayBox לאחר אישור המחיר. אין חיוב באתר.','يمكن طلب الدفع عبر bit أو PayBox بعد تأكيد السعر. لا يُخصم أيّ مبلغ في الموقع.')
    check_panel,feedback_panel=service(t,svg,wa,xmark,ig)
    images=dots=gallery=''
    teasers=[t('בצק רך, קינמון ו־'+flavor_count+' לבחירה.','عجينة طريّة وقرفة بـ'+flavor_count+'.'),t('עוגיית ענק במילוי עשיר.','كوكيز كبيرة بحشوة غنيّة.'),t('סוכר, קינמון ושוקולד לטבילה.','سكّر وقرفة وشوكولاتة للتغميس.'),t('עם ביצה קשה, חמוצים ורוטב הבית.','مع بيضة مسلوقة ومخلّلات وصوص البيت.')]
    for i,(key,name,desc,label,post) in enumerate(zip(ids,names,descs,labels,posts)):
        images+=f'''<picture data-key="{key}" class="frame{' shown' if not i else ''}" aria-hidden="true">
          <source media="(max-width: 740px)" {'data-frame-srcset' if i else 'srcset'}="/images/{key}-tall.webp">
          <img alt="" width="1774" height="887" {'data-frame-src' if i else 'src'}="/images/{key}-wide.webp" fetchpriority="{'low' if i else 'high'}"></picture>'''
        dots+=f'<button type="button" data-label="{label}" aria-label="{name}" aria-pressed="{str(i==0).lower()}"><img src="/images/pick-{i}.webp" width="54" height="54" alt=""><svg aria-hidden="true" viewBox="0 0 56 56"><circle cx="28" cy="28" r="26" pathLength="100"/></svg></button>'
        anchor=' id="flavors"' if i==0 else ''
        action=f'<button class="add-one" data-add="{i}" aria-label="{add} · {name}">{plus}{add}</button>'
        if i==0:
            action=f'<button type="button" class="add-one" data-detail="0" aria-haspopup="dialog"><span>{t("לבחירת טעמים","اختيار النكهات")}</span>{chev}</button>'
        gallery+=f'''<article{anchor} class="goodie reveal" data-post="{insta}p/{post}/" style="--i:{i}">
           <button class="view-item" type="button" data-detail="{i}" aria-haspopup="dialog" aria-label="{t('פרטים ובחירת כמות','تفاصيل واختيار الكمّية')} · {name}">
             <span class="photo"><img loading="lazy" width="621" height="621" {'data-near-src' if i else 'src'}="/images/item-{i}.webp" alt=""><span class="post-icon">{zoom}</span></span>
           </button>
           <h3><button type="button" data-detail="{i}" aria-haspopup="dialog">{name}</button></h3>
           <p data-long="{desc}">{teasers[i]}</p>
           <div class="buy-options" role="group" aria-label="{name} · {t('אפשרויות ומחירים','الخيارات والأسعار')}"></div>
           <div class="add-slot" data-slot="{i}" data-name="{name}">{action}</div>
        </article>'''
    headline1=t('ריח של קינמון,','ريحة القرفة،')
    headline2=t('טעם של בית.','دفى البيت.')
    dmtext=t('להזמנה באינסטגרם','للطلب عبر إنستغرام')
    igtext=t('לעמוד האינסטגרם של קנלה','صفحة كانيلا على إنستغرام')
    skip=t('דילוג לתוכן','انتقل إلى المحتوى')
    language=f'''<div class="language" dir="rtl">{globe}<a lang="he" href="{HEBREW}" {'aria-current="page"' if not ar else ''}>עברית</a><span></span><a lang="ar" href="{ARABIC}" {'aria-current="page"' if ar else ''}>العربية</a></div>'''
    html=f'''<!DOCTYPE html>
<html lang="{lang}" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="referrer" content="no-referrer">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title}</title>
  <meta name="theme-color" content="#241008">
  <meta name="description" content="{description}">
  <link rel="icon" type="image/svg+xml" href="/icon.svg">
  <link rel="canonical" href="{canon}">
  <link rel="alternate" hreflang="he" href="{site}{HEBREW}"><link rel="alternate" hreflang="ar" href="{site}{ARABIC}">
  <link rel="alternate" hreflang="x-default" href="{site}/">
  <meta property="og:type" content="website"><meta property="og:site_name" content="Canela Sweet Bakery">
  <meta property="og:url" content="{canon}"><meta property="og:title" content="{title}">
  <meta property="og:description" content="{description}"><meta property="og:image" content="{site}/images/share.jpg">
  <meta property="og:locale" content="{lang}_IL">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="preload" as="font" type="font/woff" crossorigin href="/fonts/Noto{t('SerifHebrew','NaskhArabic')}-Bold.woff">
  <link rel="stylesheet" href="/style.css">
  <link rel="stylesheet" href="/shop.css">
  <link rel="stylesheet" href="/box-scene.css">
  <link rel="stylesheet" href="/quiz.css">
  <link rel="stylesheet" href="/bite.css">
  <link rel="stylesheet" href="/films.css">
  <link rel="stylesheet" href="/experience.css?v=11">
  <link rel="stylesheet" href="/details.css?v=14">
  <link rel="stylesheet" href="/contact.css">
  <link rel="stylesheet" href="/bakery.css">
  <link rel="stylesheet" href="/tastes.css?v=7">
  <link rel="stylesheet" href="/pack-photos.css?v=7">
  <link rel="stylesheet" href="/policies.css?v=9">
  <link rel="stylesheet" href="/accessibility.css?v=9">
  <script type="application/ld+json">{json.dumps(schema,ensure_ascii=False)}</script>
  <link rel="stylesheet" href="/preferences.css?v=10">
  <link rel="stylesheet" href="/showcase.css?v=13">
  <link rel="stylesheet" href="/finale.css?v=13">
  <link rel="stylesheet" href="/quick.css?v=13">
  <link rel="stylesheet" href="/prices.css?v=14">
  <link rel="stylesheet" href="/roll-prices.css?v=14">
  <link rel="stylesheet" href="/box-prices.css?v=14">
  <link rel="stylesheet" href="/ticket.css?v=15">
  <link rel="stylesheet" href="/checkout-ticket.css?v=15">
  <link rel="stylesheet" href="/ready.css?v=17">
  <link rel="stylesheet" href="/reorder.css?v=16">
  <link rel="stylesheet" href="/cards.css?v=16">
  <link rel="stylesheet" href="/service.css?v=19">
  <link rel="stylesheet" href="/promo.css?v=16">
  <link rel="stylesheet" href="/express.css?v=1">
  {ticket_catalog(t,names,site)}
  <script src="/preferences.js?v=17" defer></script>
  <script src="/accessibility.js?v=13" defer></script>
  <script src="/main.js?v=16" defer></script>
  <script src="/prices.js?v=15" defer></script>
  <script src="/tastes.js?v=14" defer></script>
  <script src="/ticket.js?v=16" defer></script>
  <script src="/shop.js?v=18" defer></script>
  <script src="/promo.js?v=16" defer></script>
  <script src="/reorder.js?v=16" defer></script>
  <script src="/ready.js?v=17" defer></script>
  <script src="/express.js?v=1" defer></script>
  <script src="/funnel.js?v=1" defer></script>
  <script src="/service.js?v=19" defer></script>
  <script src="/showcase.js?v=13" defer></script>
  <script src="/box-scene.js" defer></script>
  <script src="/quiz.js?v=14" defer></script>
  <script src="/bite.js?v=7" defer></script>
  <script src="/films.js?v=14" defer></script>
  <script src="/experience.js?v=16" defer></script>
  <script src="/challenge.js?v=16" defer></script>
  <script src="/details.js?v=14" defer></script>
  <script src="/bakery.js" defer></script>
  <script src="/policies.js?v=7" defer></script>
</head>
<body>
<a class="skip" href="#headline">{skip}</a>
<header id="top">
 <div class="wrap bar">
   <button class="hamburger" aria-expanded="false" aria-controls="nav" aria-label="{t('תפריט ניווט','قائمة التصفّح')}"><span></span><span></span><span></span></button>
   <a class="brand" href="#home">{logo}</a>
   <nav id="nav" aria-label="{t('ניווט ראשי','القائمة الرئيسية')}">{navlinks}</nav>
   <div class="utility">{language}<button class="cart-top" data-opencart aria-haspopup="dialog">{bag}<span>{cart_title}</span><b data-total>0</b></button></div>
 </div>
</header>
<main>
 <section id="home" class="hero" aria-labelledby="headline">
  <div class="scene">{images}<div id="livefood" aria-hidden="true"><video id="mobile-reel" muted loop playsinline webkit-playsinline preload="none"></video></div><div class="light" aria-hidden="true"></div></div>
  <div class="wrap lead">
    <div class="copy">
      <p class="origin">{pin}{t('משלוחים בנצרת והסביבה','توصيل بالناصرة وضواحيها')}<span></span></p>
      <h1 id="headline"><span>{headline1}</span><span class="accent">{headline2}{swash}</span></h1>
      {promo(t)}
      <p class="tagline">{t('סינמון רולס, עוגיות קראמבל וצ׳ורוס.','سينامون رولز، كرامبل كوكيز وتشوروس.')}<br>{t('ליד הקפה או במארז למישהו שאוהבים.','مع القهوة أو ببوكس لحدا بتحبّوه.')}</p>
      <div class="buttons">
        <a class="btn filled" href="#menu">{t('לתפריט ולהזמנה','للمنيو والطلب')}{arrow}</a>
        <a class="btn hollow" href="#ready">{present}{t('מארזים מוכנים','بوكسات جاهزة')}</a>
      </div>
      <p class="storage-note">
       <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 2 3.8 5v5c0 5 3.2 9.2 8.2 12 5-2.8 8.2-7 8.2-12V5ZM8.6 11.7l2.4 2.4 4.8-5"/></svg>
       <span>{t('עוגיות לאבטחה ושמירת הסל לפי בחירתכם.','ملفات الارتباط للحماية، وحفظ السلّة حسب اختياركم.')} {link(t,'cookies',t('לפרטים','التفاصيل'))}</span>
      </p>
    </div>
  </div>
  <div class="switcher" role="group" aria-label="{t('גלריית המאפים','صور المخبوزات')}" dir="ltr">
    <div class="dots">{dots}</div>
    <button class="active-food" type="button" data-detail="0" aria-haspopup="dialog" dir="rtl"><span class="track-label"><span class="track-count" aria-hidden="true" dir="ltr"><b>01</b><i></i>04</span><span class="signature">{names[0]}</span></span>{chev}</button>
  </div>
  <button class="start-reel" type="button" hidden>{play}<span>{t('הפעלת סרטון הרקע','شغّلوا فيديو الخلفية')}</span></button>
  <div class="film-buttons">
    <button class="see-films" type="button" data-films aria-haspopup="dialog">{play}{t('לסרטונים','فيديوهات')}</button>
    <button class="circle toggle-motion" aria-label="{motion}">{pause}{play}</button>
  </div>
  <a href="#ready" class="scroll" aria-label="{t('למארזים המוכנים','للبوكسات الجاهزة')}">{down}</a>
  {ripple}
 </section>
 {reorder(t,svg,xmark)}
 {ready(t,svg,wa,bag,present,sprig)}
 {check_panel}
 {challenge(t,FLAVORS,heart,bag,sprig,wa,copy,xmark,svg,present)}
 <section id="menu" class="menu wrap">
   <div class="title reveal">{sprig}<h2>{t('המאפים שלנו','مخبوزاتنا')}</h2>{sprig}</div>
   <p class="season-note" hidden><span>{t('מבצע סוף השנה','عرض نهاية السنة')}</span> {t('סינמון רול בודד ב־','قطعة سينامون رول بـ')}<bdi></bdi> {t('עד 31.12.2026','لغاية 31.12.2026')}</p>
   <div class="grid">{gallery}</div>
   <button type="button" class="try-taste" aria-haspopup="dialog">{heart}{t('קשה לבחור? גלו מה הטעם שלכם','محتارين؟ اكتشفوا شو ذوقكم')}{arrow}</button>
   <p class="fine">{t('התמונות והסרטונים להמחשה בלבד. תמונות הטעמים נוצרו בבינה מלאכותית. המחירים בשקלים ואינם כוללים משלוח. הזמינות באישור קנלה.','الصور والفيديوهات للتوضيح فقط. صور النكهات مولّدة بالذكاء الاصطناعي. الأسعار بالشيكل ولا تشمل التوصيل. التوفّر بتأكيد من كانيلا.')}</p>
 </section>
{box(t,svg,bag,xmark,plus,heart,chev,names,logo)}
 {bite(t)}
 <section id="story" class="story" aria-labelledby="story-title">
   <div class="wrap split">
     <div class="story-pic reveal">
       <img src="/images/bakery.webp" loading="lazy" width="1000" height="1250" alt="{t('גלגול בצק עם סוכר וקינמון','لفّ العجينة مع السكر والقرفة')}">
       <div class="baking"><video playsinline muted loop preload="none" aria-label="{t('שבלולי קינמון תופחים בתנור בהילוך מהיר','لفائف القرفة بتنتفخ بالفرن بتصوير سريع')}"></video></div>
       <button class="oven-switch circle" aria-label="{motion}">{pause}{play}</button>
       <div class="seal" aria-hidden="true">
         <svg viewBox="0 0 120 120"><defs><path id="ring" d="M60 60m-45 0a45 45 0 1 1 90 0a45 45 0 1 1 -90 0"/></defs><text dir="ltr" direction="ltr"><textPath href="#ring" textLength="281">CANELA • SWEET BAKERY • NAZARETH • </textPath></text></svg>{bun}
       </div>
     </div>
     <div class="story-text reveal">
       <div class="kicker">{heart}{t('הסיפור שלנו','حكايتنا')}</div>
       <h2 id="story-title">{t('הכול התחיל בריח של קינמון','كلّ شي بلّش بريحة القرفة')}</h2>
       <p>{t('אנחנו קנלה. התאהבנו באפייה ביתית וברגע הזה שבו ריח הקינמון ממלא את כל הבית. התחלנו עם סינמון רולס רכים ועסיסיים, וההודעות ששלחתם אחרי הביס הראשון עשו לנו חשק להמשיך ולהפתיע.','إحنا كانيلا. حبّينا الخَبز بالبيت، وبالذات اللحظة اللي فيها ريحة القرفة بتعبّي الدار كلّها. بلّشنا بسينامون رولز طريّة وغنيّة بالحشوة، ورسايلكم بعد أوّل لقمة شجّعتنا نكمّل ونجرّب نكهات جديدة.')}</p>
       <p>{t('את הסינמון רולס אנחנו אופים מדי יום במגוון מילויים עשירים. מאז הצטרפו אליהם עוגיות ענק פריכות מבחוץ ורכות מבפנים, צ׳ורוס חמים ופריכים וגם בוריק טורקי חם למי שמתחשק לו משהו מלוח.','منخبز السينامون رولز طازة كلّ يوم بحشوات متنوّعة. ومعها صار عنا كوكيز كبيرة مقرمشة من برّا وطريّة من جوّا، وتشوروس سخنة ومقرمشة. ولمّا يكون عبالكم إشي مالح، في بوريك تركي سخن ومقرمش.')}</p>
       <p>{t('אנחנו מכינים הכול בעבודת יד מחומרי גלם משובחים, ושולחים אליכם חם וטרי עד הבית בנצרת והסביבה.','منحضّر كلّ إشي بإيدينا من مكوّنات منختارها بعناية، ومنوصّله سخن وطازة لباب بيتكم بالناصرة وضواحيها.')}</p>
       <div class="story-links">
         <a class="text-link" href="#reviews">{t('מה כתבתם לנו','شو كتبتولنا')}{down}</a>
         <a class="text-link" href="{insta}reel/DgiOZa1McR2/" {out}>{ig}{t('לסרטון באינסטגרם','الفيديو عالإنستغرام')}</a>
       </div>
     </div>
   </div>
 </section>
 {feedback_panel}
 {hosting(t,svg,wa,chev,xmark)}
{contact(t,svg,wa,ig,pin)}
</main>
{express(t,svg,bag,wa,arrow,xmark,plus,minus)}
<div class="sr-only" id="notice" role="status" aria-live="polite"></div>
{taste_modal(t,names[0],insta+'p/'+posts[0]+'/',plus,minus,xmark,wa,ig,play,out,zoom,chev)}
<dialog id="basket" aria-labelledby="basket-title">
 <div class="sheet">
  <div class="sheet-heading">
    <div class="cart-brand">{bag}<h2 id="basket-title">{cart_title}</h2></div>
    <button type="button" class="dismiss" aria-label="{close}">{xmark}</button>
  </div>
  <div class="steps" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="sheet-main">
   <div data-panel="empty" hidden>
    {bun}
    <h3>{t('הסל עדיין ריק','السلّة لسه فاضية')}</h3>
    <p>{t('בחרו את המאפים שתרצו להוסיף.','اختاروا المخبوزات اللي بتحبّوها.')}</p>
   </div>
   <div data-panel="cart">
    <ul id="cart-items"></ul>
    {cart_extra(t,plus)}
    <details class="quick-ticket">
      <summary>{t('צפייה בבון ההזמנה המהירה','معاينة الطلب السريع')}</summary>
      <div id="quick-preview"></div>
      <button class="copy-quick" type="button">{copy}{t('העתקת הבון','نسخ الطلب')}</button>
      <span id="quick-copied" role="status"></span>
    </details>
    <button class="more-box">{present}{t('הרכבת מארז','ركّبوا بوكس')}</button>
    <button class="keep-shopping">{plus}{t('הוספת מאפים','إضافة أصناف')}</button>
   </div>
   <div data-panel="details" hidden>
    <form id="details" novalidate>
      {notice(t,'details')}
      <label for="customer">{t('שם להזמנה','الاسم للطلب')}</label>
      <input maxlength="55" name="customer" id="customer" autocomplete="name" required placeholder="{t('שם מלא','الاسم الكامل')}">
      <fieldset><legend>{t('איך לקבל את ההזמנה?','كيف بدّكم تستلموا الطلب؟')}</legend>
        <div class="fulfil">
         <label><input type="radio" name="method" value="chat" checked><span>{t('תיאום עם קנלה','بالتنسيق مع كانيلا')}</span></label>
         <label><input type="radio" name="method" value="delivery"><span>{t('בקשת משלוח','طلب توصيل')}</span></label>
        </div>
      </fieldset>
      <div class="address" hidden>
        <label for="city">{t('יישוב למשלוח · נצרת והסביבה','بلد التوصيل · الناصرة وضواحيها')}</label>
        <input maxlength="65" name="city" id="city" autocomplete="address-level2" placeholder="{t('יישוב או שכונה','البلد أو الحيّ')}">
      </div>
      <fieldset class="pay-choice" aria-describedby="pay-help">
       <legend>{t('איך תרצו לשלם?','كيف بتحبّوا تدفعوا؟')}</legend>
       <div class="fulfil">
         <label class="pay-bit"><input type="radio" value="bit" name="payment"><span><bdi dir="ltr" lang="en" class="pay-label">bit</bdi></span></label>
         <label><input type="radio" value="paybox" name="payment"><span><bdi dir="ltr" lang="en" class="pay-label">PayBox</bdi></span></label>
         <label class="pay-later"><input type="radio" value="later" name="payment" checked><span>{t('בתיאום','بالتنسيق')}</span></label>
       </div>
       <p id="pay-help" aria-live="polite">{t('אפשר לבחור עכשיו או לתאם עם קנלה בוואטסאפ.','اختاروا الآن أو نسّقوا مع كانيلا عبر واتساب.')}</p>
      </fieldset>
      <label for="wanted">{t('תאריך מבוקש','التاريخ المطلوب')} <small>{t('לא חובה','اختياري')}</small></label>
      <input type="date" id="wanted" name="wanted">
      <label for="extras">{t('הערות להזמנה','ملاحظات للطلب')} <small>{t('לא חובה','اختياري')}</small></label>
      <textarea id="extras" name="extras" maxlength="220" rows="3" placeholder="{t('למשל טעמים מועדפים או שעה רצויה','مثل النكهات المفضّلة أو الساعة المطلوبة')}"></textarea>
      <p class="error" role="alert"></p>
    </form>
   </div>
   <div data-panel="review" hidden>
     <p class="msg-hint">{t('בדקו את הבון לפני השליחה בוואטסאפ','راجعوا الطلب قبل الانتقال إلى واتساب')}</p>
     {notice(t,'review')}
     <div id="preview"></div>
     <p class="data-note">{t('התמונות להמחשה בלבד. לפני אישור ההזמנה בררו עם קנלה את הרכיבים והאלרגנים.','الصور للتوضيح فقط. استفسروا من كانيلا عن المكوّنات ومسبّبات الحساسية قبل تأكيد الطلب.')}</p>
     <button class="copy-order" type="button">{copy}{t('העתקת ההזמנה','نسخ الطلب')}</button>
     <span id="copied" role="status"></span>
    <a href="{dm}" {out} class="review-instagram" hidden>{ig}{t('לשיחה באינסטגרם','محادثة على إنستغرام')}</a>
   </div>
  </div>
  <div class="sheet-foot">
    <div class="basket-amount" role="status" aria-atomic="true" hidden><span></span><strong></strong></div>
    <p id="note">{prices}</p>
    <div class="sheet-actions">
     <button class="go-back" hidden>{t('חזרה','رجوع')}</button>
     <a class="wa-quick" aria-describedby="note" rel="noreferrer" hidden>{wa}<span>{t('הזמנה מהירה בוואטסאפ','طلب سريع عبر واتساب')}</span></a>
     <button class="advance">{t('לפרטי ההזמנה','تفاصيل الطلب')}</button>
     <a class="wa-send" href="https://wa.me/972545222945" rel="noreferrer" hidden>{wa}{t('אישור ומעבר לוואטסאפ','تأكيد وفتح واتساب')}</a>
    </div>
  </div>
 </div>
</dialog>
<template id="symbols"><span data-icon="plus">{plus}</span><span data-icon="minus">{minus}</span><span data-icon="delete">{trash}</span></template>
<footer>
 <div class="wrap bottom">
   <a class="brand" href="#home">{logo}</a>
   <div class="foot-links"><a href="#ready">{t('מארזים מוכנים','بوكسات جاهزة')}</a><a href="#menu">{t('לתפריט','المنيو')}</a><a href="#box">{t('הרכבת מארז','ركّبوا بوكس')}</a><button data-opencart>{bag}{cart_open}<b data-total>0</b></button></div>
   <a href="#home" class="go-top">{t('חזרה למעלה','لأوّل الصفحة')}{down}</a>
 </div>
 {legal_footer}
</footer>
{legal_dialog}
{preferences.dialog(t)}
{accessibility(t)}
</body>
</html>'''
    write_page(lang, '', '\n'.join(line.rstrip() for line in html.splitlines()))
    print_page(lang,t,svg,names,site)
