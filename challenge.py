"""Small photo bracket using the same flavour IDs as the order form."""

def challenge(t, flavors, heart, bag, sprig, wa, copy, xmark, svg, present):
    by_key={key:t(he,ar) for key,he,ar,*_ in flavors}
    def option(key):
        return f'''<button type="button" class="match-choice" data-flavor-choice="{key}">
          <span class="match-photo"><img loading="lazy" width="506" height="506" src="/images/flavors/{key}.webp" alt=""></span>
          <span class="match-name">{heart}<b>{by_key[key]}</b></span>
        </button>'''
    pencil=svg('<path d="M15.6 5.7 18 3.3a2.2 2.2 0 0 1 3.1 3.1L18.7 8.8M15.6 5.7 4.5 16.8 3 21.5l4.7-1.6 11-11.1m-3.1-3.1 3.1 3.1"/>')
    crown=svg('<path d="m3 7 5.2 3L12 4l3.8 6L21 7l-2 10H5L3 7Zm3 13h12"/>')
    choices=''.join(f'<button type="button" data-swap="{key}" aria-pressed="false"><img loading="lazy" src="/images/flavors/{key}.webp" width="60" height="60" alt=""><span>{name}</span></button>' for key,name in by_key.items())
    return f'''<section id="challenge" class="match wrap" aria-labelledby="match-title" hidden>
      <div class="match-copy">
        <div class="match-kicker">{sprig}<span>{t('אתגר הטעמים','تحدّي النكهات')}</span>{sprig}</div>
        <h2 id="match-title">{t('איזה טעם ינצח?', 'أيّ نكهة رح تفوز؟')}</h2>
        <p>{t('בחרו בתמונה שמגרה אתכם יותר בכל סיבוב.','بكلّ جولة، اختاروا الصورة اللي بتشهّيكم أكتر.')}</p>
        <div class="match-round"><span></span><i></i><i></i><i></i></div>
      </div>
      <div class="match-pair">
       {option('pistachio')}
       <span class="match-or" aria-hidden="true">{t('או','أو')}</span>
       {option('oreo')}
      </div>
      <div class="match-result" hidden>
        <div class="final-heading">
          <div class="match-kicker">{crown}<span class="match-champion"></span></div>
          <h2 id="match-winner" tabindex="-1">{t('מארז הטעמים שלכם','بوكس على ذوقكم')}</h2>
          <p id="match-guide">{t('לחצו על מאפה במארז כדי להחליף לו טעם.','اضغطوا على أيّ قطعة بالبوكس لتبدّلوا نكهتها.')}</p>
        </div>
        <div class="final-stage">
          <div id="challenge-carton" role="group" aria-label="{t('ארבעה סינמון רולס במארז','أربع قطع سينامون رولز بالبوكس')}" aria-describedby="match-guide"></div>
          <template id="match-pencil"><span class="swap-mark" aria-hidden="true">{pencil}</span></template>
        </div>
        <div class="final-order">
          <p class="final-selection"></p>
          <p class="carton-rate" id="match-price"></p>
          <button type="button" class="match-gift" aria-haspopup="dialog">{present}<span></span></button>
          <button type="button" class="final-cart" aria-haspopup="dialog" aria-describedby="match-price">{bag}<span></span></button>
          <div class="final-share">
            <a class="share-match" href="https://wa.me/" rel="noreferrer">{wa}{t('שיתוף המארז בוואטסאפ','شاركوا البوكس على واتساب')}</a>
            <button type="button" class="copy-match" aria-label="{t('העתקת קישור למארז','نسخ رابط البوكس')}">{copy}</button>
          </div>
          <div class="match-copy-state" role="status" hidden></div>
          <input class="match-copy-url" readonly dir="ltr" aria-label="{t('קישור למארז','رابط البوكس')}" hidden>
          <p class="final-disclosure">{t('השיתוף כולל רק את הטעמים. את הזמינות נאשר בוואטסאפ.','المشاركة بتشمل النكهات بسّ. منأكّد التوفّر على واتساب.')}</p>
          <div class="match-actions">
            <button type="button" class="match-single" aria-haspopup="dialog"></button>
            <button type="button" class="match-repeat">{t('סיבוב נוסף','نلعب كمان مرّة')}</button>
          </div>
        </div>
      </div>
      <dialog id="match-picker" aria-labelledby="swap-title">
        <div class="swap-heading">
          <div><p id="swap-index"></p><h2 id="swap-title">{t('בחירת טעם חדש','اختاروا نكهة جديدة')}</h2></div>
          <button type="button" class="swap-close" aria-label="{t('סגירה','إغلاق')}" autofocus>{xmark}</button>
        </div>
        <div class="swap-grid">{choices}</div>
      </dialog>
      <span class="sr-only match-status" role="status" aria-atomic="true"></span>
      <small>{t('התמונות להמחשה בלבד','الصور للتوضيح فقط')}</small>
    </section>'''
