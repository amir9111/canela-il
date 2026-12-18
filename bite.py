def bite(t):
    split=t('לחצו לשבירת העוגייה','اكبسوا لتكسروا الكوكي')
    reset=t('נשבור שוב?', 'كمان مرّة؟')
    return f'''<section id="bite" aria-labelledby="bite-title">
  <div class="wrap bite-layout">
    <div class="bite-intro">
      <p lang="en" dir="ltr">Crumbl Cookies</p>
      <h2 id="bite-title">{t('הביס הראשון','أوّل لقمة')}</h2>
      <p>{t('קודם הקראנץ׳, ואז השוקולד.','أوّلها قرمشة، وبعدين شوكولاتة.')}</p>
    </div>
    <div class="bite-stage">
      <button type="button" class="bite-cookie" aria-label="{split}" data-split="{split}" data-reset="{reset}" aria-pressed="false">
        <svg class="bite-glaze" viewBox="0 0 1000 780" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="choco" x1="0" x2=".07" y1="0" y2="1"><stop stop-color="#4d1b0d"/><stop offset=".15" stop-color="#873716"/><stop offset=".21" stop-color="#cf7749"/><stop offset=".3" stop-color="#6f260e"/><stop offset=".7" stop-color="#3b1208"/><stop offset="1" stop-color="#1f0a05"/></linearGradient>
          </defs>
          <g fill="url(#choco)"><path/><path/><path/></g>
        </svg>
        <img alt="" loading="lazy" draggable="false" width="441" height="882" src="/images/half-0.webp">
        <img alt="" loading="lazy" draggable="false" width="441" height="882" src="/images/half-1.webp">
        <span class="bite-dust" aria-hidden="true"></span>
        <span class="bite-hint" aria-hidden="true">
          <svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round">
            <path d="m6 8-4 4 4 4m12-8 4 4-4 4m-8-4H2m12 0h8"/>
          </svg>
          <span>{split}</span>
        </span>
      </button>
    </div>
    <div class="bite-actions">
      <button type="button" class="btn filled bite-add">
        <svg class="icon" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7.5h14l1.3 12.4a1.2 1.2 0 0 1-1.2 1.3H4.9a1.2 1.2 0 0 1-1.2-1.3L5 7.5Z"/><path d="M8.5 10V6a3.5 3.5 0 0 1 7 0v4M12 12v5m-2.5-2.5h5"/></svg>
        {t('הוספת עוגייה לסל','أضف كوكي للسلّة')}
      </button>
      <button type="button" class="bite-sound" aria-pressed="false" aria-label="{t('צליל שבירת העוגייה','صوت قرمشة الكوكي')}">
        <svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="m16 9 5 6m-5 0 5-6"/><path d="M16 8q3 4 0 8m3-11q5 7 0 14"/></svg>
        <span>{t('הפעלת צליל','شغّلوا الصوت')}</span><span>{t('השתקת צליל','سكّروا الصوت')}</span>
      </button>
    </div>
  </div>
</section>'''
