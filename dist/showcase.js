'use strict';
(() => {
  const t=(he,arabic)=>ar?arabic:he;
  const mobile=matchMedia('(max-width:740px)');
  const dataSaver=!!navigator.connection?.saveData;
  const phoneFilms=['cinnamon','cookie','churros','oven'];
  // A mobile browser's native lazy-load margin can include several sections.
  // Start those downloads just before the visitor reaches the actual section.
  function loadPhotos(section){
    for(const image of section.querySelectorAll('img[data-near-src]')){
      if(!image.hasAttribute('src'))image.src=image.dataset.nearSrc;
      delete image.dataset.nearSrc;
    }
  }
  const photoSections=new Set(all('img[data-near-src]').map(img=>img.closest('section')||img.parentElement));
  if('IntersectionObserver' in window){
    const near=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        near.unobserve(entry.target);
        loadPhotos(entry.target);
      }
    },{rootMargin:'560px 0px'});
    for(const section of photoSections)near.observe(section);
  }else photoSections.forEach(loadPhotos);

  function loadFrame(index){
    const image=slides[index].querySelector('img[data-frame-src]');
    if(!image)return;
    const source=slides[index].querySelector('source[data-frame-srcset]');
    if(source){
      source.srcset=source.dataset.frameSrcset;
      delete source.dataset.frameSrcset;
    }
    image.src=image.dataset.frameSrc;
    delete image.dataset.frameSrc;
  }
  // Source hints must match the actual device capabilities. Don't assume
  // a single AVC level for the mobile, desktop and vertical encodes.
  function attach(video,file){
    video.setAttribute('muted','');
    video.defaultMuted=video.muted=video.playsInline=true;
    video.setAttribute('playsinline','');
    video.setAttribute('webkit-playsinline','');
    video.disablePictureInPicture=true;
    video.disableRemotePlayback=true;
    delete video.dataset.mediaError;
    const light=mobile.matches&&phoneFilms.includes(file);
    const urls=[(light?'phone/':'')+file+'.mp4',file+'.webm'];
    // The VP9 reel has the same 22s edit at 576px, with 43% fewer bytes.
    // Keep H.264 first on iOS and retain both sources on all phones.
    const preferWebm=mobile.matches && /Android/i.test(navigator.userAgent) &&
      video.canPlayType('video/webm; codecs="vp9"')==='probably';
    if(preferWebm||!video.canPlayType('video/mp4'))urls.reverse();
    if(light)urls.push(file+'.mp4');
    video.replaceChildren(...urls.map((url,i)=>{
      const src=document.createElement('source');
      src.src='/media/'+url;
      src.type=url.endsWith('.webm')?'video/webm':'video/mp4';
      // Some engines emit only the last source error, not a media error.
      if(i===urls.length-1)src.addEventListener('error',()=>{
        if(src.parentNode!==video)return;
        video.dataset.mediaError='1';
        video.dispatchEvent(new Event('canela:media-failed'));
      },{once:true});
      return src;
    }));
    video.load();
  }
  window.canelaVideo=Object.freeze({attach});
  const screen=$('#livefood'), hero=$('.hero'), control=$('.toggle-motion');
  const reel=$('#mobile-reel'), start=$('.start-reel');
  const oven=$('.baking video'), ovenButton=$('.oven-switch');
  const films=['cinnamon','cookie','churros',null], intro=2700;
  const fileOf=i=>slides[i].dataset.key+'-wide';
  const players=Array.from({length:2},()=>{
    const player=document.createElement('video');
    player.setAttribute('aria-hidden','true');
    player.preload='auto';
    screen.append(player);
    return player;
  });
  // Both mobile encodes have the same chapter times. Seek on the inline player.
  const chapters=[0,6,12,18,22];
  const total=i=>mobile.matches?(chapters[i+1]-chapters[i])*1000:films[i]?6500:5300;
  let enabled=!reducedMotion.matches, useVideo=!dataSaver;
  let inView=false, ovenVisible=false, ovenEnabled=enabled&&!dataSaver;
  let active=null,running=false,elapsed=0,started=0,following=false;
  let timer,bufferTimer,fadeTimer,watchdog,ring,blocked=false,ovenBlocked=false;
  let pendingSeek=null,attempt=0,ovenRunning=false;
  const time=()=>elapsed+(running?performance.now()-started:0);
  const willing=()=>useVideo&&!blocked;
  const canRun=()=>!document.hidden&&!document.querySelector('dialog[open]:not(#storage-dialog)');
  function paint(){
    control.classList.toggle('still',!enabled);
    control.setAttribute('aria-label',!enabled?t('הפעלת הסרטון והגלריה','تشغيل الفيديو والمعرض'):
      willing()?t('השהיית הסרטון והגלריה','إيقاف الفيديو والمعرض مؤقتًا'):t('השהיית הגלריה','إيقاف المعرض مؤقتًا'));
    hero.classList.toggle('paused-hero',!enabled);
    start.hidden=enabled&&willing();
    const ovenOn=ovenEnabled&&!ovenBlocked;
    ovenButton.classList.toggle('still',!ovenOn);
    ovenButton.setAttribute('aria-label',ovenOn?t('השהיית הסרטון','إيقاف الفيديو مؤقتًا'):t('הפעלת הסרטון','تشغيل الفيديو'));
  }
  function progress(){
    ring?.cancel();
    ring=null;
    const circle=dots[position].querySelector('circle');
    if(!circle?.animate||reducedMotion.matches)return;
    ring=circle.animate([{strokeDashoffset:100},{strokeDashoffset:0}],
      {duration:total(position),fill:'both',easing:'linear'});
    ring.currentTime=Math.min(total(position),time());
    if(!running)ring.pause();
  }
  function uncover(){
    loadFrame(position);
    for(const video of [reel,...players])video.classList.remove('on-air');
  }
  function clearTimers(){
    clearTimeout(timer);clearTimeout(bufferTimer);clearTimeout(fadeTimer);clearTimeout(watchdog);
  }
  function stopPlayers(){
    ++attempt;
    clearTimers();
    for(const video of [reel,...players]){video.autoplay=false;video.pause();}
  }
  function fallback(video){
    if(!running||video!==active||blocked||!canRun())return;
    blocked=true;
    stopPlayers();
    uncover();
    paint();
    // Keep the photo gallery rotating independently of any failed play promise.
    elapsed=0;started=performance.now();schedule();progress();
  }
  function watch(video){
    if(video!==active||!running||!willing())return;
    clearTimeout(watchdog);
    watchdog=setTimeout(()=>fallback(video),4800);
  }
  function reveal(video){
    if(!running||video!==active||!willing()||video.paused||video.readyState<2)return;
    clearTimeout(fadeTimer);
    video.classList.add('on-air');
    for(const other of players)if(other!==video)other.classList.remove('on-air');
    watch(video);
  }
  function play(video){
    const request=++attempt;
    video.muted=true;
    video.autoplay=true;
    watch(video);
    if(!video.paused){reveal(video);return;}
    const reject=()=>{if(request===attempt)fallback(video);};
    try{video.play()?.catch(reject);}catch{reject();}
  }
  function seek(){
    if(pendingSeek===null||!reel.readyState||!running||active!==reel||!willing())return;
    try{
      if(Math.abs(reel.currentTime-pendingSeek)>.08)reel.currentTime=pendingSeek;
      pendingSeek=null;
    }catch{/* Retry at canplay if the range is not ready. */}
  }
  function startReel(){
    active=reel;
    if(!reel.querySelector('source')||reel.error||reel.dataset.mediaError){
      reel.preload='auto';
      // Keep the initial poster when resuming; the reel already holds a frame.
      reel.poster='/images/'+slides[position].dataset.key+'-tall.webp';
      attach(reel,'tray');
      pendingSeek=chapters[position];
    }
    reel.classList.add('on-air');
    seek();
    play(reel);
  }
  reel.addEventListener('loadedmetadata',seek);
  reel.addEventListener('canplay',seek);
  reel.addEventListener('timeupdate',()=>{
    if(!running||active!==reel||!willing()||reel.paused||reel.seeking||pendingSeek!==null)return;
    const at=reel.currentTime;
    const index=at>=18?3:at>=12?2:at>=6?1:0;
    elapsed=Math.max(0,(at-chapters[index])*1000);started=performance.now();
    if(index!==position){
      following=true;
      try{show(index);}finally{following=false;}
    }
    if(ring&&Math.abs(ring.currentTime-elapsed)>180)ring.currentTime=elapsed;
  });
  screen.classList.add('is-playing');
  for(const video of [reel,...players]){
    video.addEventListener('playing',()=>reveal(video));
    video.addEventListener('timeupdate',()=>{if(!video.paused&&!video.seeking)watch(video);});
    video.addEventListener('error',()=>fallback(video));
    video.addEventListener('canela:media-failed',()=>fallback(video));
    video.addEventListener('pause',()=>{
      if(video.paused&&!video.ended&&video===active&&running&&willing()&&!video.seeking)fallback(video);
    });
  }
  function prepare(player,file){
    if(player.dataset.file===file&&!player.error&&!player.dataset.mediaError&&!player.ended)return;
    player.autoplay=false;player.pause();
    player.dataset.file=file;
    player.classList.toggle('cutaway',films.includes(file));
    player.loop=!films.includes(file);
    attach(player,file);
  }
  function switchShot(){
    const file=time()>=intro&&films[position]||fileOf(position);
    const incoming=players.find(p=>p.dataset.file===file) ||
      players.find(p=>!p.classList.contains('on-air')&&p!==active) ||
      players.find(p=>p!==active);
    const outgoing=players.find(p=>p!==incoming);
    const changed=incoming!==active||incoming.dataset.file!==file;
    active=incoming;
    prepare(incoming,file);
    play(incoming);
    clearTimeout(bufferTimer);
    if(changed){
      clearTimeout(fadeTimer);
      fadeTimer=setTimeout(()=>outgoing.classList.remove('on-air'),420);
    }
    bufferTimer=setTimeout(()=>{
      if(!running||active!==incoming||!willing())return;
      outgoing.autoplay=false;outgoing.pause();
      const after=films.includes(file)||!films[position]?fileOf((position+1)%slides.length):films[position];
      prepare(outgoing,after);
    },1150);
  }
  function schedule(){
    clearTimeout(timer);
    if(!running)return;
    if(mobile.matches&&willing()){startReel();return;}
    // Only the still gallery needs the next full-size photo in advance.
    if(!willing()&&!dataSaver)loadFrame((position+1)%slides.length);
    const ms=time(),end=total(position);
    if(ms>=end-4){show(position+1);return;}
    if(willing())switchShot();
    const next=willing()&&ms<intro&&films[position]?intro:end;
    timer=setTimeout(schedule,Math.max(10,next-ms+5));
  }
  function ovenFail(){
    if(!ovenRunning||!canRun())return;
    oven.parentNode.classList.remove('is-playing');
    ovenBlocked=true;ovenRunning=false;
    oven.autoplay=false;oven.pause();paint();
  }
  function sync(){
    const clear=canRun();
    const run=clear&&enabled&&inView;
    if(run!==running){
      if(run){running=true;started=performance.now();schedule();}
      else{elapsed=time();running=false;stopPlayers();}
      progress();
    }
    paint();
    ovenRunning=ovenVisible&&clear&&ovenEnabled&&!ovenBlocked;
    if(!ovenRunning){oven.autoplay=false;oven.pause();return;}
    if(!oven.querySelector('source')||oven.error||oven.dataset.mediaError)attach(oven,'oven');
    oven.autoplay=true;
    if(oven.paused)oven.play()?.catch(e=>{if(e.name!=='AbortError')ovenFail();});
  }
  oven.addEventListener('playing',()=>oven.parentNode.classList.add('is-playing'));
  oven.addEventListener('error',ovenFail);
  oven.addEventListener('canela:media-failed',ovenFail);
  oven.addEventListener('pause',()=>{if(oven.paused&&!oven.ended)ovenFail();});
  ovenButton.addEventListener('click',()=>{
    ovenEnabled=ovenBlocked||!ovenEnabled;
    ovenBlocked=false;sync();
  });
  function resume(){
    const retry=blocked||!useVideo;
    enabled=useVideo=true;blocked=false;
    if(retry){
      elapsed=0;started=performance.now();pendingSeek=chapters[position];
      if(running){schedule();progress();}
    }
    sync();
  }
  start.addEventListener('click',resume);
  control.addEventListener('click',()=>{
    if(enabled){enabled=false;sync();}
    else resume();
  });
  window.addEventListener('pastry',()=>{
    if(!following){
      loadFrame(position);
      elapsed=0;started=performance.now();
      if(mobile.matches)pendingSeek=chapters[position];
      if(!running)uncover();
      schedule();
    }
    progress();
  });
  // Only a genuine click can recover permission. Never cancel the visitor's pause.
  document.addEventListener('click',e=>{
    if(!e.isTrusted||!running||!blocked||!useVideo||!canRun())return;
    if(e.target.closest('[data-choice],.dots button'))resume();
  });
  mobile.addEventListener?.('change',()=>{
    stopPlayers();uncover();active=null;
    elapsed=0;started=performance.now();pendingSeek=chapters[position];
    schedule();progress();
  });
  reducedMotion.addEventListener?.('change',()=>{
    enabled=!reducedMotion.matches;
    ovenEnabled=enabled&&!dataSaver;
    sync();progress();
  });
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      for(const e of entries){
        if(e.target===screen)inView=e.isIntersecting;
        else ovenVisible=e.isIntersecting;
      }
      sync();
    });
    observer.observe(screen);observer.observe(oven.parentNode);
  }else inView=ovenVisible=true;
  new MutationObserver(sync).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pageshow',sync);
  sync();
})();
