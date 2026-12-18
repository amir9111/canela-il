"""Seasonal single-roll offer. Displayed only while the live price is discounted."""


def promo(t):
    return f'''
      <button type="button" id="roll-offer-hero" hidden
              aria-haspopup="dialog" aria-controls="roll-menu">
        <span class="promo-copy">
          <span class="promo-main">
            <strong>{t('סינמון רול','سينامون رول')}</strong>
            <bdi class="promo-amount" dir="ltr"></bdi>
            <span class="sr-only">{t('במקום','بدل')}</span>
            <del><bdi dir="ltr"></bdi></del>
          </span>
          <span class="promo-limit">{t('מבצע ליחידה עד','عرض للقطعة لغاية')} <time datetime="2026-12-31" dir="ltr">31.12.2026</time></span>
        </span>
        <span class="promo-action">{t('לבחירת טעם','اختاروا النكهة')}
          <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 10h-15m6-6-6 6 6 6"/></svg>
        </span>
      </button>'''
