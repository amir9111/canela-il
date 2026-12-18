(() => {
  'use strict';
  const ar = document.documentElement.lang.startsWith('ar');
  const tr = (he, arabic) => ar ? arabic : he;
  const titles = [
    {file:'cinnamon', product:0, name:tr('סינמון רולס','سينامون رولز'), post:'reel/DgiOZa1McR2/'},
    {file:'churros', product:2, name:tr('צ׳ורוס','تشوروس'), post:'p/Dgf08_5BeNk/'},
    {file:'cookie', product:1, name:tr('עוגיות קראמבל','كرامبل كوكيز'), post:'reel/DgnTmJzBakZ/'}
  ];
  const icon = p => '<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" fill="none">'+p+'</svg>';
  const glyphs = {
    pause:icon('<path stroke-width="3.3" d="M8 5v14M16 5v14"/>'),
    play:icon('<path fill="currentColor" d="m7 4 12 8-12 8z"/>'),
    replay:icon('<path d="M4 10a8 8 0 1 1 1.3 7M4 4v6h6"/>'),
    close:icon('<path d="m5 5 14 14M5 19 19 5"/>'),
    step:icon('<path d="m15.5 5-7 7 7 7"/>'),
    ig:icon('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.4"/><circle cx="17.5" cy="6.7" r="1.2" fill="currentColor" stroke="none"/>'),
    bag:icon('<path d="M5 7.5h14l1.2 12.4a1.3 1.3 0 0 1-1.2 1.3H5a1.3 1.3 0 0 1-1.2-1.3L5 7.5ZM8.5 10V6a3.5 3.5 0 0 1 7 0v4"/>')
  };
  let modal;
  function makePlayer() {
    const dialog = document.createElement('dialog');
    dialog.id='canela-films';
    dialog.dir='rtl';
    dialog.setAttribute('aria-label',tr('סרטוני המאפים של קנלה','فيديوهات مخبوزات كانيلا'));
    dialog.innerHTML=`
      <div class="cf-frame">
        <div class="cf-top">
          <div class="cf-steps" aria-hidden="true">${titles.map(()=>'<i><b></b></i>').join('')}</div>
          <div class="cf-head">
            <img src="/canela.svg" class="cf-logo" width="104" height="47" alt="Canela Sweet Bakery">
            <button type="button" class="cf-toggle" autofocus aria-label="${tr('השהיה','إيقاف مؤقّت')}"></button>
            <button type="button" class="cf-close" aria-label="${tr('סגירה','إغلاق')}">${glyphs.close}</button>
          </div>
        </div>
        <div class="cf-stage">
          <div class="cf-visual"></div>
          <button class="cf-jump cf-prev" type="button" aria-label="${tr('הסרטון הקודם','الفيديو السابق')}">${glyphs.step}</button>
          <button class="cf-jump cf-next" type="button" aria-label="${tr('הסרטון הבא','الفيديو التالي')}">${glyphs.step}</button>
          <button class="cf-main" type="button" tabindex="-1"></button>
          <span class="cf-load" aria-hidden="true"></span>
          <span class="cf-failure" role="status"></span>
        </div>
        <div class="cf-info">
          <div class="cf-desc">
            <h2 aria-live="polite" aria-atomic="true"></h2>
            <span>${tr('סרטון להמחשה','فيديو للتوضيح')}</span>
          </div>
          <button class="cf-add" type="button">${glyphs.bag}${tr('הוספה וצפייה בסל','إضافة وعرض السلّة')}</button>
          <a class="cf-ig" target="_blank" rel="noopener noreferrer">${glyphs.ig}${tr('למאפה המקורי באינסטגרם','شوفوا الصنف الأصلي على إنستغرام')}</a>
        </div>
      </div>`;
    document.body.append(dialog);
    const get=sel=>dialog.querySelector(sel);
    const toggle=get('.cf-toggle'), middle=get('.cf-main'), visual=get('.cf-visual');
    const segments=[...dialog.querySelectorAll('.cf-steps b')];
    const stage=get('.cf-stage');
    // Keep one visible clip and a single preloaded successor. During a handoff
    // the last decoded frame and its order controls stay together until playback.
    const clips=new Map();
    const wrap=i=>(i+titles.length)%titles.length;
    let now=0, shown=-1, video=null, start=null, suppressUntil=0, timer, spinner, state;
    let manualPause=false, resumeOnReturn=false, attempt=0, inline=false;
    function setState(next) {
      if(state===next)return;
      state=next;
      const running=next==='playing'||next==='loading';
      const label=next==='error'?tr('ניסיון חוזר','حاولوا مرّة تانية'):
        running?tr('השהיה','إيقاف مؤقّت'):tr('הפעלה','تشغيل');
      for(const button of [toggle,middle]){
        button.innerHTML=running?glyphs.pause:next==='error'?glyphs.replay:glyphs.play;
        button.setAttribute('aria-label', label);
      }
      dialog.dataset.state=next;
      get('.cf-failure').textContent=next==='error'?tr('הסרטון לא נטען. אפשר לנסות שוב.','ما قدرنا نشغّل الفيديو. جرّبوا كمان مرّة.'):'';
      clearTimeout(timer);
      clearTimeout(spinner);
      get('.cf-load').style.visibility='hidden';
      if(next==='loading'){
        spinner=setTimeout(()=>{get('.cf-load').style.visibility='visible';},260);
        timer=setTimeout(()=>{if(dialog.open && state==='loading')fail();},inline?8500:18000);
      }
    }
    function release(i){
      const clip=clips.get(i);
      if(!clip)return;
      clips.delete(i);
      clip.pause();
      clip.removeAttribute('src');
      clip.replaceChildren();
      clip.load();
      clip.remove();
    }
    function updateFilmPrice(film){
      const entry=window.CanelaPrices.options(film.product)[0];
      get('h2').textContent=film.name+' · '+window.CanelaPrices.money(entry.price);
      get('.cf-desc span').textContent=entry.label+' · '+tr('סרטון להמחשה','فيديو للتوضيح');
    }
    window.addEventListener('canela:pricechange',()=>{
      if(dialog.open&&titles[shown])updateFilmPrice(titles[shown]);
    });
    function present(){
      if(shown===now)return;
      const previous=shown;
      shown=now;
      const film=titles[shown];
      video.style.opacity='1';
      video.removeAttribute('aria-hidden');
      updateFilmPrice(film);
      get('.cf-add').lastChild.textContent=film.product===0 ? tr('לבחירת טעמים','اختيار النكهات') : tr('הוספה וצפייה בסל','إضافة وعرض السلّة');
      get('.cf-ig').href='https://www.instagram.com/canela.sweet.bakery/'+film.post;
      segments.forEach((seg,k)=>seg.style.transform='scaleX('+(k<shown?1:0)+')');
      release(previous);
    }
    function fail(){
      attempt++;
      video.pause();
      present();
      setState('error');
    }
    function prepare(i){
      if(clips.has(i))return clips.get(i);
      // Keep the player that received the initial tap on mobile. Switch its
      // source, poster and caption together without opening a hidden video.
      if(inline&&clips.has(shown)){
        const current=clips.get(shown);
        clips.delete(shown);
        clips.set(i,current);
        current.poster='/images/item-'+titles[i].product+'.webp';
        current.setAttribute('aria-label',titles[i].name);
        window.canelaVideo.attach(current,titles[i].file);
        return current;
      }
      const clip=document.createElement('video');
      const film=titles[i];
      clips.set(i,clip);
      clip.preload='auto';
      clip.disablePictureInPicture=true;
      clip.setAttribute('aria-label',film.name);
      clip.setAttribute('aria-hidden','true');
      clip.style.opacity='0';
      clip.poster='/images/item-'+film.product+'.webp';
      const listen=(event,fn)=>clip.addEventListener(event,()=>{
        if(clip===video && dialog.open)fn();
      });
      listen('playing',()=>{
        if(document.hidden||manualPause||clip.paused)return;
        present();
        setState('playing');
        if(!inline&&!navigator.connection?.saveData)prepare(wrap(now+1));
      });
      listen('waiting',()=>{if(!clip.paused && !document.hidden)setState('loading');});
      listen('pause',()=>{
        if(clip.paused&&!clip.ended&&!clip.error&&state!=='error')setState('paused');
      });
      listen('error',fail);
      listen('canela:media-failed',fail);
      listen('timeupdate',()=>{
        if(shown===now && clip.duration>0)segments[now].style.transform='scaleX('+Math.min(1,clip.currentTime/clip.duration)+')';
      });
      listen('ended',()=>{
        if(clip.ended && !manualPause && !document.hidden)show(now+1);
      });
      visual.append(clip);
      window.canelaVideo.attach(clip,film.file);
      return clip;
    }
    function play(){
      if (!video || !dialog.open || document.hidden)return;
      const request=++attempt;
      setState('loading');
      video.muted=true;
      video.play()?.catch(e=>{
        if(request!==attempt || !dialog.open || e.name==='AbortError')return;
        if(e.name==='NotAllowedError'){present();setState('paused');}
        else fail();
      });
    }
    function show(i) {
      if(!dialog.open)return;
      now=wrap(i);
      attempt++;
      video?.pause();
      for(const key of clips.keys()){
        if(key!==shown && key!==now)release(key);
      }
      video=prepare(now);
      if(inline || shown<0 || manualPause)present();
      state=null;
      if(video.error||video.dataset.mediaError)fail();
      else if(manualPause || document.hidden)setState('paused');
      else play();
    }
    function pause(){
      manualPause=true;
      resumeOnReturn=false;
      attempt++;
      video?.pause();
      if(video && state!=='error'){present();setState('paused');}
    }
    function flip(){
      if(state==='error'){
        video=null;
        release(now);
        shown=-1;
        manualPause=false;
        show(now);
      }else if(state==='loading'||state==='playing')pause();
      else{manualPause=false;play();}
    }
    stage.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null;},{passive:true});
    stage.addEventListener('touchcancel',()=>{start=null;});
    stage.addEventListener('touchend',e=>{
      if(!start)return;
      const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
      start=null;
      if(Math.abs(dx)>38 && Math.abs(dx)>1.35*Math.abs(dy)){
        suppressUntil=performance.now()+350;
        show(now+(dx>0?1:-1));
      }
    },{passive:true});
    stage.addEventListener('click',e=>{
      if(performance.now()<suppressUntil && e.detail)return;
      if(e.target.closest('.cf-next'))show(now+1);
      else if(e.target.closest('.cf-prev'))show(now-1);
      else flip();
    });
    toggle.addEventListener('click',flip);
    get('.cf-ig').addEventListener('click',pause);
    dialog.addEventListener('keydown',e=>{
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();show(now+(e.key==='ArrowLeft'?1:-1));
      } else if(e.key==='k'||e.key==='K'||(e.code==='Space'&&!e.target.closest('button,a'))){
        e.preventDefault();flip();
      }
    });
    function cleanup(){
      if(dialog.open)return;
      attempt++;
      clearTimeout(timer);
      clearTimeout(spinner);
      video=null;
      shown=-1;
      start=null;
      manualPause=resumeOnReturn=false;
      for(const key of clips.keys())release(key);
      document.documentElement.classList.remove('cf-lock');
    }
    function hide(){dialog.close();cleanup();}
    get('.cf-close').addEventListener('click',hide);
    dialog.addEventListener('click',e=>{if(e.target===dialog)hide();});
    dialog.addEventListener('close',cleanup);
    document.addEventListener('visibilitychange',()=>{
      if(!dialog.open || !video)return;
      if(document.hidden){
        resumeOnReturn=!manualPause && !video.paused && !video.ended;
        if(resumeOnReturn){
          attempt++;
          video.pause();
          setState('paused');
        }
      }else if(resumeOnReturn){
        resumeOnReturn=false;
        if(!manualPause)play();
      }
    });
    get('.cf-add').addEventListener('click',()=>{
      const product=titles[shown].product;
      hide();
      window.dispatchEvent(new CustomEvent('canela:filmadd',{detail:product}));
    });
    return index=>{
      if(dialog.open)return;
      document.documentElement.classList.add('cf-lock');
      manualPause=resumeOnReturn=false;
      inline=matchMedia('(max-width:740px), (pointer:coarse)').matches;
      dialog.showModal();
      show(index);
    };
  }
  document.addEventListener('click',event=>{
    const trigger=event.target.closest('[data-films]');
    if(!trigger || trigger.disabled)return;
    event.preventDefault();
    if(!modal)modal=makePlayer();
    const start=titles.findIndex(item=>item.file===trigger.dataset.films);
    modal(Math.max(0,start));
  });
})();
