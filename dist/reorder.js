'use strict';
(()=>{
  const key='canela-repeat-1';
  const t=(he,arabic)=>document.documentElement.lang==='ar'?arabic:he;
  const get=id=>document.getElementById(id);
  const strip=get('reorder'),dialog=get('repeat-dialog');
  const prices=window.CanelaPrices, prefs=window.canelaPrefs;
  const direct=get('repeat-direct');
  const quoted=t('מחיר בתיאום','السعر بالتنسيق');
  let saved=null;

  // Allow-list only quantities, product indexes and known cinnamon flavors.
  // Never clone a ticket object, gift, reference, timestamp or customer fields.
  function clean(data){
    if(!data||!Array.isArray(data.counts)||!Array.isArray(data.packs))return null;
    if(data.counts.length!==prices.length&&data.counts.length!==0)return null;
    const counts=data.counts.length?Array.from(data.counts):Array(prices.length).fill(0);
    if(counts.some(qty=>!Number.isInteger(qty)||qty<0||qty>99))return null;
    if(!counts.some(Boolean)&&!data.packs.length)return null;
    function pick(n,list){
      if(n===0&&list==null)return [];
      if(!Array.isArray(list)||list.length!==n)return null;
      const values=Array.from(list);
      return values.every(k=>k===null||(typeof k==='string'&&window.RollMenu.photo(k)))?values:null;
    }
    const rollFlavors=pick(counts[0],data.rollFlavors);
    if(!rollFlavors)return null;
    const packs=[];
    for(const pack of data.packs){
      if(!Array.isArray(pack?.items)||![4,6,9].includes(pack.items.length))return null;
      const items=Array.from(pack.items);
      if(items.some(i=>!Number.isInteger(i)||i<0||i>3))return null;
      const flavors=pick(items.filter(i=>i===0).length,pack.flavors);
      if(!flavors)return null;
      packs.push({items,flavors});
    }
    return {counts,rollFlavors,packs};
  }
  function amount({partial,subtotal}){
    if(!subtotal)return quoted;
    return (partial?t('סכום חלקי ','مجموع جزئي '):'')+prices.money(subtotal);
  }
  function rowFor(item){
    const li=document.createElement('li');
    const top=document.createElement('div');
    const title=document.createElement('strong');
    title.textContent=(item.quantity>1?item.quantity+' × ':'')+item.name;
    const total=document.createElement('bdi');
    total.textContent=item.amount;
    top.append(title,total);li.append(top);
    for(const line of item.details){
      const details=document.createElement('p');
      details.textContent=line;
      li.append(details);
    }
    return li;
  }
  function renderDialog(){
    const tally=prices.totals(saved.counts,saved.packs);
    const ticket=window.CanelaTicket.make({...saved,at:Date.now(),mode:'Q',ref:'CN-REPEAT'});
    get('repeat-list').replaceChildren(...ticket.rows.map(rowFor));
    const total=get('repeat-total');
    total.firstElementChild.textContent=tally.partial?t('סכום למוצרים שתומחרו','المجموع للأصناف المسعّرة'):t('סה״כ לפני משלוח','المجموع قبل التوصيل');
    if(!tally.subtotal)total.firstElementChild.textContent=t('סכום ההזמנה','مجموع الطلب');
    total.lastElementChild.textContent=tally.subtotal?prices.money(tally.subtotal):quoted;
    get('repeat-quote').hidden=!tally.partial;
    if(typeof window.canelaDirect==='function'){
      window.canelaDirect(direct,clean(saved));
      direct.hidden=!direct.hasAttribute('href');
    }
  }
  function display(data){
    saved=data;
    strip.hidden=!saved;
    if(!saved){
      if(dialog.open)dialog.close();
      get('repeat-list').replaceChildren();
      direct.removeAttribute('href');
      return;
    }
    const tally=prices.totals(saved.counts,saved.packs);
    const n=tally.pieces;
    const pieces=n===1?t('יחידה אחת','قطعة واحدة'):n===2?t('2 יחידות','قطعتان'):n+t(' יחידות',n<11?' قطع':' قطعة');
    get('repeat-summary').textContent=pieces+' · '+amount(tally);
  }
  function refresh(){
    let data;
    try{data=clean(JSON.parse(prefs.read(key)));}catch{data=null;}
    if(dialog.open&&JSON.stringify(data)!==JSON.stringify(saved))dialog.close();
    display(data);
  }
  window.canelaRemember=data=>{
    const selection=clean(data);
    if(!selection)return;
    try{prefs.write(key,JSON.stringify(selection));}catch{}
    display(selection);
  };
  window.canelaRecallRefresh=refresh;
  get('repeat-open').addEventListener('click',()=>{
    if(!saved||dialog.open)return;
    renderDialog();
    dialog.showModal();
    dialog.scrollTop=0;
  });
  get('repeat-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  get('repeat-replace').addEventListener('click',()=>{
    if(!saved)return;
    const detail=clean(saved);
    dialog.close();
    if(detail)window.dispatchEvent(new CustomEvent('canela:repeat',{detail}));
  });
  get('repeat-forget').addEventListener('click',()=>{
    try{prefs.write(key,null);}catch{}
    display(null);
    const notice=get('notice');
    if(notice)notice.textContent=t('הטיוטה השמורה נמחקה','انحذفت المسوّدة المحفوظة');
    document.querySelector('.hero .buttons a')?.focus({preventScroll:true});
  });
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null)refresh();});
  window.addEventListener('canela:storagechange',refresh);
  window.addEventListener('pageshow',event=>{if(event.persisted)refresh();});
  window.addEventListener('canela:pricechange',()=>{
    display(saved);
    if(saved&&dialog.open)renderDialog();
  });
  refresh();
})();
