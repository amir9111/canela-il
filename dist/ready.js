'use strict';
(()=>{
  const t=(he,arabic)=>ar?arabic:he;
  const root=$('#ready');
  const cards=all('.rp-choice'),tabs=all('[data-pick-size]');
  const names=new Map(all('#roll-menu [data-flavor]').map(el=>[el.dataset.flavor,el.dataset.name]));
  const recipes=new Map(),drafts=new Map();
  const storeKey='canela-preset-drafts';
  const blank=size=>({id:'',items:Array(size).fill(0),flavors:recipes.get(size).slice(),person:'',wish:'',theme:'',ready:true});
  const valid=(d,size)=>d&&Array.isArray(d.flavors)&&d.flavors.length===size&&d.flavors.every(key=>names.has(key));
  let selected=4;
  function keep(){
    try{sessionStorage.setItem(storeKey,JSON.stringify({selected,boxes:Object.fromEntries(drafts)}));}catch{}
  }
  function choose(n){
    selected=n;
    cards.forEach(card=>card.classList.toggle('is-picked',+card.dataset.count===n));
    tabs.forEach(button=>button.setAttribute('aria-pressed',String(+button.dataset.pickSize===n)));
    keep();
    window.dispatchEvent(new Event('canela:match-layout'));
  }
  function refresh(n,at=-1){
    const card=$('#ready-'+n),data=drafts.get(n);
    const price=CanelaPrices.options(0).find(item=>item.pieces===n);
    const text=CanelaPrices.money(price.price);
    const label=card.querySelector('h3').textContent;
    card.querySelector('.rp-cost strong').textContent=text;
    const old=card.querySelector('del');
    old.hidden=!price.was;
    old.textContent=price.was?CanelaPrices.money(price.was):'';
    $('[data-pick-size="'+n+'"] bdi').textContent=text;
    const totals=new Map();
    card.querySelectorAll('.rp-piece').forEach((piece,i)=>{
      const flavor=data.flavors[i],img=piece.querySelector('img');
      totals.set(flavor,(totals.get(flavor)||0)+1);
      if(img.getAttribute('src')!==RollMenu.photo(flavor))img.src=RollMenu.photo(flavor);
      const name=names.get(flavor);
      piece.setAttribute('aria-label',t('החלפת טעם ','تبديل النكهة ')+(i+1)+' · '+name);
      piece.title=name;
      if(at===i&&!reducedMotion.matches)img.animate?.(
        [{opacity:.2,transform:'scale(.55) rotate(-10deg)'},{opacity:1,transform:'scale(1.06)',offset:.75},{transform:'none'}],{duration:350});
    });
    card.querySelector('.rp-selection').textContent=Array.from(totals,([key,count])=>names.get(key)+(count>1?' × '+count:'')).join(' · ');
    card.querySelector('.rp-gift span').textContent=data.wish||data.person?t('עריכת הברכה','تعديل المعايدة'):t('הוספת ברכה','إضافة معايدة');
    card.querySelector('.rp-reset').hidden=data.flavors.every((key,i)=>key===recipes.get(n)[i]);
    const order=card.querySelector('.rp-order');
    order.setAttribute('aria-label',t('הזמנה בוואטסאפ','الطلب عبر واتساب')+' · '+label+' · '+text);
    window.canelaDirect(order,{counts:[],rollFlavors:[],packs:[data]});
    if(data.id&&!window.canelaPackExists(data.id))data.id='';
    const add=card.querySelector('.rp-add');
    add.querySelector('span').textContent=data.id?t('עדכון','تحديث'):t('לסל','للسلّة');
    add.setAttribute('aria-label',(data.id?t('עדכון בסל','تحديث السلّة'):t('הוספה לסל','إضافة للسلّة'))+' · '+label);
    card.querySelector('.rp-cancel').hidden=!data.id;
    keep();
  }
  let saved;
  try{saved=JSON.parse(sessionStorage.getItem(storeKey));}catch{}
  for(const card of cards){
    const n=Number(card.dataset.count);
    const pieces=Array.from(card.querySelectorAll('.rp-piece'));
    recipes.set(n,pieces.map(b=>b.dataset.original));
    const state=saved?.boxes?.[n],data=blank(n);
    if(valid(state,n)){
      data.flavors=state.flavors.slice();
      for(const k of ['person','wish','theme','id'])if(typeof state[k]==='string')data[k]=state[k].slice(0,150);
    }
    drafts.set(n,data);
    pieces.forEach((button,i)=>button.addEventListener('click',()=>{
      const d=drafts.get(n);
      window.canelaSwap(i,d.flavors,key=>{d.flavors[i]=key;refresh(n,i);});
    }));
    card.querySelector('.rp-reset').onclick=()=>{drafts.get(n).flavors=recipes.get(n).slice();refresh(n);pieces[0].focus({preventScroll:true});};
    card.querySelector('.rp-gift').onclick=()=>window.canelaCard(drafts.get(n),fields=>{Object.assign(drafts.get(n),fields);refresh(n);});
    card.querySelector('.rp-add').onclick=()=>{
      const draft=drafts.get(n);
      if(!valid(draft,n))return;
      window.dispatchEvent(new CustomEvent('canela:pack',{detail:{...draft,ready:true}}));
      drafts.set(n,blank(n));refresh(n);
      $('.cart-top').click();
    };
    card.querySelector('.rp-cancel').onclick=()=>{drafts.set(n,blank(n));refresh(n);$('.cart-top').click();};
    refresh(n);
  }
  tabs.forEach(button=>button.onclick=()=>choose(+button.dataset.pickSize));
  choose(recipes.has(saved?.selected)?saved.selected:4);
  window.CanelaReady=Object.freeze({flavors:size=>recipes.get(size)?.slice()||[]});
  window.addEventListener('canela:edit-ready',e=>{
    const d=e.detail,n=d.items.length;
    if(!recipes.has(n)||!valid(d,n))return;
    drafts.set(n,d);choose(n);refresh(n);
    root.scrollIntoView({block:'start',behavior:reducedMotion.matches?'instant':'smooth'});
    $('#ready-'+n+' .rp-piece').focus({preventScroll:true});
  });
  window.addEventListener('canela:removed',e=>{
    for(const [n,d] of drafts)if(d.id===e.detail){d.id='';refresh(n);}
  });
  window.addEventListener('canela:pricechange',()=>recipes.forEach((_,n)=>refresh(n)));
})();
