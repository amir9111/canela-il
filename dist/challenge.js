'use strict';
(() => {
  const game=$('#challenge');
  const t=(he,arabic)=>ar?arabic:he;
  const names=new Map(all('#roll-menu [data-flavor]').map(el=>[el.dataset.flavor,el.dataset.name]));
  const buttons=all('.match-choice');
  const copy=$('.match-copy'), pair=$('.match-pair'), result=$('.match-result');
  const status=$('.match-status');
  const options=[...names.keys()];
  if(options.length<4)return;
  let firstPair=buttons.map(b=>b.dataset.flavorChoice);
  let secondPair, finalists=[], favorite, busy=false;
  function shuffle(keys){
    const items=[...keys];
    for(let n=items.length-1;n>0;n--){
      const pick=Math.floor(Math.random()*(n+1));
      [items[n],items[pick]]=[items[pick],items[n]];
    }
    return items;
  }
  function display(keys,step){
    const round=t('סיבוב '+step+' מתוך 3','الجولة '+step+' من 3');
    $('.match-round span').textContent=round;
    all('.match-round i').forEach((line,i)=>line.classList.toggle('lit',i<step));
    buttons.forEach((btn,i)=>{
      const key=keys[i];
      btn.dataset.flavorChoice=key;
      btn.querySelector('img').src=RollMenu.photo(key);
      btn.querySelector('b').textContent=names.get(key);
      btn.classList.remove('picked');
      if(step>1&&!reducedMotion.matches)btn.animate?.(
        [{opacity:.1, transform:'translateY(8px) scale(.96)'},{opacity:1,transform:'none'}],
        {duration:340,easing:'ease-out'});
    });
    status.textContent=round+' · '+keys.map(k=>names.get(k)).join(t(' או ',' أو '));
    const preload=step===1?secondPair:[];
    for(const key of preload){const next=new Image();next.src=RollMenu.photo(key);}
  }
  function begin(again){
    if(again){
      const last=[...firstPair,...secondPair];
      firstPair=shuffle(options.filter(x=>!last.includes(x))).slice(0,2);
      if(firstPair.length<2)firstPair=shuffle(options).slice(0,2);
    }
    secondPair=shuffle(options.filter(x=>!firstPair.includes(x))).slice(0,2);
    finalists=[];favorite=null;
    result.hidden=true;copy.hidden=pair.hidden=false;
    game.setAttribute('aria-labelledby','match-title');
    display(firstPair,1);
    delete game.dataset.mix;
    if(again){
      if(new URL(location.href).searchParams.has('box')){
        const url=new URL(location.href);
        url.searchParams.delete('box');
        history.replaceState(history.state,'',url);
      }
      $('.storage-language').search='';
      navState();
      $('#match-title').focus({preventScroll:true});
      revealGame();
    }
  }
  const carton=$('#challenge-carton'),picker=$('#match-picker');
  const add=$('.final-cart'),link=$('.share-match'),card=$('.match-gift');
  const single=$('.match-single'),copied=$('.match-copy-state'),copyURL=$('.match-copy-url');
  const switches=all('#match-picker [data-swap]');
  const handoff='canela-box-language';
  let model, draft, editing=0, shareURL='', dirty=false;
  const valid=keys=>Array.isArray(keys)&&keys.length===4&&keys.every(key=>names.has(key));
  const matchId=()=>Array.from(crypto.getRandomValues(new Uint32Array(2))).join('-');
  const focusGame=() => $('#match-winner').focus({preventScroll:true});
  function revealGame(instant=false){
    game.scrollIntoView({block:'start',behavior:instant||reducedMotion.matches?'instant':'smooth'});
  }
  function updateLinks(){
    // Only the four validated flavour keys are public. Start from a clean
    // URL, excluding the giver, greeting, cart, reference and tracking params.
    const base=new URL('/',document.querySelector('link[rel=canonical]').href);
    const mix=draft.flavors.join('.');
    base.searchParams.set('box',mix);
    base.hash='challenge';
    shareURL=base.href;
    game.dataset.mix=mix;
    $('.storage-language').search=base.search;
    navState();
    const message=[
      '*Canela Sweet Bakery*',
      t('זה המארז שבחרתי 🍥','هيك اخترت بوكس السينامون تبعي 🍥'),
      RollMenu.describe(draft.flavors),'',
      t('איזה טעם הייתם מחליפים?','أيّ نكهة بتبدّلوا؟'),
      shareURL
    ].join('\n');
    link.href='https://wa.me/?text='+encodeURIComponent(message);
    copyURL.value=shareURL;
    copied.hidden=copyURL.hidden=true;
  }
  function paintActions(){
    const hasCard=!!(draft.person||draft.wish);
    card.querySelector('span').textContent=hasCard?t('עריכת הברכה האישית','تعديل المعايدة'):t('הוספת ברכה אישית','أضيفوا بطاقة معايدة');
    if(draft.id&&!window.canelaHasMatch(draft.id))draft.id='';
    add.querySelector('span').textContent=!draft.id?t('הוספת המארז לסל','أضيفوا البوكس للسلّة'):
      dirty?t('עדכון המארז בסל','تحديث البوكس بالسلّة'):t('צפייה במארז בסל','شوفوا البوكس بالسلّة');
    single.hidden=!favorite;
    single.textContent=favorite?(window.canelaInCart(0)>=99?t('עריכת הטעמים בסל','تعديل نكهات السلّة'):
      t('הוספת יחידה של ','أضيفوا قطعة ')+names.get(favorite)+' · '+
      window.CanelaPrices.money(window.CanelaPrices.options(0)[0].price)):'';
  }
  function paint(changed=-1){
    if(!model){
      model=window.CanelaBox(carton);
      model.render([0,0,0,0],4);
    }
    for(const piece of carton.querySelectorAll('[data-piece]')){
      const i=Number(piece.dataset.piece),key=draft.flavors[i];
      const img=piece.querySelector('img');
      const name=names.get(key);
      piece.setAttribute('aria-haspopup','dialog');
      piece.setAttribute('aria-label',t('החלפת טעם ביחידה ','تبديل نكهة القطعة ')+(i+1)+' · '+name);
      piece.title=name;
      if(!piece.querySelector('.swap-mark'))piece.append($('#match-pencil').content.cloneNode(true));
      img.classList.add('bun-crop');
      if(img.getAttribute('src')!==RollMenu.photo(key))img.src=RollMenu.photo(key);
      if(i===changed&&!reducedMotion.matches)img.animate?.(
        [{transform:'translateY(-16%) rotate(-9deg) scale(.67)',opacity:.5},
         {transform:'translateY(3%) scale(1.06)',offset:.74},{transform:'none'}],
        {duration:370,easing:'ease-out'});
    }
    $('.final-selection').textContent=RollMenu.describe(draft.flavors);
    window.canelaBoxPrice($('#match-price'),draft.items,draft.items.length);
    updateLinks();paintActions();
  }
  function present(data,mode){
    if(!valid(data.flavors))return;
    favorite=names.has(data.winner)?data.winner:null;
    draft={id:data.id||'',items:[0,0,0,0],flavors:data.flavors.slice(),
      person:data.person||'',wish:data.wish||'',theme:data.theme||'',challenge:true,winner:favorite};
    dirty=!!data.dirty;
    copy.hidden=pair.hidden=true;result.hidden=false;
    game.setAttribute('aria-labelledby','match-winner');
    $('.match-champion').textContent=favorite?
      t('הטעם המנצח · ','النكهة الفايزة · ')+names.get(favorite):
      mode==='shared'?t('מארז ששיתפו איתכם','بوكس شاركوه معكم'):t('המארז האישי שלי','البوكس الخاص فيّي');
    paint();
    status.textContent=$('.match-champion').textContent+' · '+RollMenu.describe(draft.flavors);
    if(!reducedMotion.matches&&mode!=='edit'){
      model.close();
      // Let the closed lid paint once before revealing the four pieces.
      requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!result.hidden)model.open();}));
    }else model.open();
    if(mode==='edit'||mode==='win'){focusGame();revealGame();}
    window.dispatchEvent(new Event('canela:match-layout'));
  }
  function win(key){
    const other=finalists.find(id=>id!==key);
    present({winner:key,flavors:[key,other,other,key]},'win');
  }
  for(const button of buttons)button.addEventListener('click',()=>{
    if(busy||!result.hidden)return;
    const key=button.dataset.flavorChoice;
    busy=true;
    button.classList.add('picked');
    setTimeout(()=>{
      if(finalists.length===2)win(key);
      else{
        finalists.push(key);
        display(finalists.length===1?secondPair:finalists,finalists.length+1);
      }
      busy=false;
    },reducedMotion.matches?0:245);
  });
  // The challenge carton edits one position. The independent custom carton
  // farther down the page still removes a position on the same local event.
  let chooseFlavor=null;
  window.canelaSwap=(index,list,apply)=>{
    editing=index;
    chooseFlavor=apply;
    $('#swap-index').textContent=t('יחידה ','القطعة ')+(index+1)+t(' מתוך ',' من ')+list.length;
    for(const btn of switches)btn.setAttribute('aria-pressed',String(btn.dataset.swap===list[index]));
    picker.showModal();
    picker.scrollTop=0;
  };
  carton.addEventListener('boxremove',event=>{
    event.stopPropagation();
    window.canelaSwap(event.detail,draft.flavors,key=>{
      if(draft.flavors[editing]===key)return;
      draft.flavors[editing]=key;
      dirty=true;
      paint(editing);
      status.textContent=t('הטעם החדש ביחידה ','النكهة الجديدة للقطعة ')+(editing+1)+' · '+names.get(key);
    });
  });
  picker.addEventListener('click',e=>{
    if(e.target===picker||e.target.closest('.swap-close')){picker.close();return;}
    const button=e.target.closest('[data-swap]');
    if(!button||!names.has(button.dataset.swap))return;
    const apply=chooseFlavor;
    chooseFlavor=null;
    picker.close();
    apply?.(button.dataset.swap);
  });
  card.addEventListener('click',()=>window.canelaCard(draft,fields=>{
    Object.assign(draft,fields);dirty=true;paintActions();
  }));
  add.addEventListener('click',()=>{
    if(!valid(draft?.flavors)||$('#basket').open)return;
    if(!draft.id||dirty||!window.canelaHasMatch(draft.id)){
      if(!draft.id)draft.id=matchId();
      window.dispatchEvent(new CustomEvent('canela:pack',{detail:{...draft,flavors:[...draft.flavors]}}));
      dirty=false;
      paintActions();
    }
    $('.cart-top').click();
  });
  single.addEventListener('click',()=>{
    if(favorite)window.dispatchEvent(new CustomEvent('canela:favorite',{detail:favorite}));
  });
  window.addEventListener('canela:edit-match',e=>present(e.detail,'edit'));
  window.addEventListener('canela:removed',e=>{
    if(draft&&draft.id===e.detail){draft.id='';paintActions();}
  });
  $('#basket').addEventListener('close',()=>{if(!result.hidden)paintActions();});
  window.addEventListener('canela:pricechange',()=>{if(!result.hidden)paintActions();});
  $('.match-repeat').addEventListener('click',()=>{
    begin(true);
    window.dispatchEvent(new Event('canela:match-layout'));
  });
  $('.copy-match').addEventListener('click',async()=>{
    const url=shareURL;
    try{
      await navigator.clipboard.writeText(url);
      if(url!==shareURL)return;
      copied.textContent=t('הקישור למארז הועתק','نسخنا رابط البوكس');
    }catch{
      if(url!==shareURL)return;
      copyURL.hidden=false;copyURL.focus();copyURL.select();
      copied.textContent=t('בחרו העתקה לשמירת הקישור','اختاروا نسخ لحفظ الرابط');
    }
    copied.hidden=false;
  });
  // Carry private edits only within the current tab on a language change.
  // Visitors following a shared link always start with a separate, unsaved box.
  for(const lang of all('.language a:not([aria-current]),.storage-language')){
    lang.addEventListener('click',e=>{
      if(result.hidden||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||lang.hash!=='#challenge')return;
      try{sessionStorage.setItem(handoff,JSON.stringify({lang:lang.lang,at:Date.now(),draft:{...draft,dirty}}));}catch{}
    });
  }
  function readShared(){
    const flavors=new URL(location.href).searchParams.get('box')?.split('.');
    let carry=null;
    try{
      carry=JSON.parse(sessionStorage.getItem(handoff));
      sessionStorage.removeItem(handoff);
    }catch{}
    if(!valid(flavors))return;
    const fromSwitch=carry?.lang===document.documentElement.lang&&Date.now()-carry.at<30000&&
      valid(carry.draft?.flavors)&&carry.draft.flavors.join('.')===flavors.join('.');
    present(fromSwitch?carry.draft:{flavors},fromSwitch?'switch':'shared');
    const onOpen=()=>{if(!result.hidden&&location.hash==='#challenge')revealGame(true);};
    if(location.hash==='#challenge'){
      window.addEventListener('load',onOpen,{once:true});
      $('#storage-dialog').addEventListener('close',onOpen,{once:true});
    }
  }
  begin(false);
  game.hidden=false;
  readShared();
})();
