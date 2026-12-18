'use strict';
(() => {
  const root = document.documentElement;
  const t = (he,arabic)=>root.lang==='ar' ? arabic : he;
  const find = selector => document.querySelector(selector);
  const each = (selector,fn) => document.querySelectorAll(selector).forEach(fn);
  const prefKey = 'canela-access-v1';
  const system = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = new EventTarget();
  // Shared by the gallery, clips, gift box and cookie interaction.
  motion.matches = system.matches;
  window.canelaMotion = motion;
  const panel = find('#a11y-panel');
  const status = find('#a11y-status');
  const triggers = find('#a11y-triggers').content;
  find('.skip')?.after(triggers.querySelector('.a11y-quick'));
  const entry=find('.film-buttons')||find('.paper-options');
  entry?.append(triggers.querySelector('#a11y-entry'));
  const toggles = ['links','contrast','motion'];
  function normalise(p) {
    return {
      size:['115','130'].includes(p?.size) ? p.size : '100',
      links:p?.links===true,
      contrast:p?.contrast===true,
      motion:p?.motion===true
    };
  }
  function readPrefs() {
    try { return normalise(JSON.parse(window.canelaPrefs.read(prefKey))); }
    catch { return normalise(); }
  }
  let prefs=readPrefs();
  function apply() {
    if(prefs.size==='100') delete root.dataset.a11ySize;
    else root.dataset.a11ySize=prefs.size;
    find('#a11y-panel [value="'+prefs.size+'"]').checked=true;
    find('#a11y-system').hidden=!system.matches;
    find('#a11y-motion').disabled=system.matches;
    const reduce=prefs.motion||system.matches;
    for(const name of toggles) {
      const checked=name==='motion' ? reduce : prefs[name];
      find('#a11y-'+name).checked=checked;
      root.toggleAttribute('data-a11y-'+name,checked);
    }
    if(motion.matches!==reduce) {
      motion.matches=reduce;
      motion.dispatchEvent(new Event('change'));
    }
  }
  function persist(reset=false) {
    apply();
    try {
      window.canelaPrefs.write(prefKey,reset?null:JSON.stringify(prefs));
      status.textContent=reset ? t('ההגדרות אופסו.','أُعيد ضبط الإعدادات.') :
        window.canelaPrefs.persistent()?t('ההגדרות נשמרו בדפדפן הזה.','حُفظت الإعدادات في هذا المتصفّح.') :
        t('ההגדרות נשמרו בלשונית הזו.','حُفظت الإعدادات في علامة التبويب الحالية.');
    } catch {
      status.textContent=t('השינויים פעילים בעמוד הזה בלבד.','التعديلات سارية في هذه الصفحة فقط.');
    }
  }
  apply();
  system.addEventListener?.('change',apply);
  window.addEventListener('canela:storagechange',()=>{prefs=readPrefs();apply();});
  window.addEventListener('storage',e=>{
    if(e.key===prefKey||e.key===null){prefs=readPrefs();apply();}
  });
  window.addEventListener('pageshow',e=>{
    if(e.persisted){prefs=readPrefs();apply();}
  });
  panel.addEventListener('change',e=>{
    const field=e.target;
    if(field.name==='a11y-size')prefs.size=field.value;
    else {
      const option=field.id.slice(5);
      if(!toggles.includes(option))return;
      prefs[option]=field.checked;
    }
    persist();
  });
  find('#a11y-reset').addEventListener('click',()=>{
    prefs=normalise();
    persist(true);
  });
  each('[data-access-options]',button=>button.addEventListener('click',()=>{
    if(panel.open)return;
    status.textContent='';
    panel.showModal();
    panel.querySelector('.a11y-settings').scrollTop=0;
  }));
  panel.addEventListener('click',e=>{
    if(e.target===panel||e.target.closest('.a11y-close,.a11y-done,[data-policy]')) panel.close();
  });

  if(document.body.classList.contains('paper-page'))return;
  // Keep navigation targets meaningful even after a dialog or drawer closes.
  const targets = new Map();
  for (const section of document.querySelectorAll('main > section[id]')) {
    const heading = section.querySelector('h1,h2');
    if(!heading)continue;
    if(!heading.id) heading.id=section.id+'-heading';
    section.setAttribute('aria-labelledby',heading.id);
    heading.tabIndex=-1;
    targets.set('#'+section.id,heading);
  }
  const focusHeading = hash => requestAnimationFrame(()=>{
    if(document.querySelector('dialog[open]'))return;
    const focus=hash==='#challenge'?document.getElementById(find(hash).getAttribute('aria-labelledby')):targets.get(hash);
    focus?.focus({preventScroll:true});
  });
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href^="#"]');
    if(link && targets.has(link.hash) && !event.defaultPrevented && !event.ctrlKey && !event.metaKey && !event.shiftKey) focusHeading(link.hash);
    if(event.target.closest('.more-box'))focusHeading('#box');
    if(event.target.closest('.keep-shopping,#basket[data-page="empty"] .advance'))focusHeading('#menu');
    if(event.detail===0 && event.target.closest('.hamburger')){
      requestAnimationFrame(()=>{
        if(find('.hamburger').getAttribute('aria-expanded')==='true')find('#nav a')?.focus();
      });
    }
  });
  for(const eventName of ['canela:edit','canela:mix']) {
    window.addEventListener(eventName,()=>focusHeading('#box'));
  }
  // If a keyboard action removes the focused button, leave focus with its group.
  document.addEventListener('click',event=>{
    if(event.detail!==0)return;
    const button=event.target.closest('button');
    if(!button)return;
    let fallback;
    if(button.matches('#carton .cb-piece')){
      const piece=Number(button.dataset.piece);
      fallback=()=>find('#carton [data-piece="'+piece+'"]') || find('#carton .cb-piece:last-child') || find('#complete-box');
    } else if(button.closest('.gift-line')) fallback=()=>find('#basket-title');
    else if(button.matches('[data-pastry],#undo-piece'))fallback=()=>find('#choose-rolls:not([hidden])')||find('#add-pack:enabled')||find('#complete-box');
    if(fallback)requestAnimationFrame(()=>{
      if((button.disabled||!button.isConnected)&&(document.activeElement===document.body||document.activeElement===button))fallback()?.focus();
    });
  },true);
  // The order form supplies its validation messages dynamically.
  const error=find('#details .error');
  if(error){
    if(!error.id)error.id='order-error';
    each('#customer,#city,#wanted',field=>field.setAttribute('aria-errormessage',error.id));
  }
  each('.language a[lang]',link=>link.hreflang=link.lang);
  each('a.brand[href="#home"]',link=>link.setAttribute('aria-label',t('קנלה · חזרה לראש העמוד','كانيلا · العودة إلى أعلى الصفحة')));
  each('.sheet-main',scroller=>{
    scroller.setAttribute('role','region');
    scroller.setAttribute('aria-labelledby','basket-title');
    scroller.tabIndex=0;
  });
  each('.box-choices',group=>{
    group.setAttribute('role','group');
    group.setAttribute('aria-label',t('הוספת מאפים למארז','إضافة مخبوزات إلى البوكس'));
  });
  each('.dots button',button=>button.setAttribute('aria-controls','livefood'));
  each('.toggle-motion',button=>button.setAttribute('aria-controls','livefood'));
  each('.roll-scroll',element=>element.tabIndex=0);
})();
