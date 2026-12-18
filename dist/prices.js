'use strict';
// Prices apply to the selected offering, never to a threshold quantity of individual items.
window.CanelaPrices=(()=>{
  const t=(he,arabic)=>document.documentElement.lang==='ar'?arabic:he;
  // Midnight in Israel, from December 2026 until the first instant of 2027.
  const start=Date.parse('2026-12-01T00:00:00+02:00');
  const end=Date.parse('2027-01-01T00:00:00+02:00');
  const onSale=(at=Date.now())=>at>=start&&at<end;
  const money=value=>value+'\u00a0₪';
  const option=(id,label,price,pieces=1,was=null)=>({id,label,price,pieces,was});
  const box=n=>t('מארז '+n,'بوكس '+n);
  const rolls=[
    option('four',box(4),120,4,140),
    option('six',box(6),190,6,210),
    option('nine',box(9),270,9)
  ];
  const other=[
    [],
    [option('plain',t('בלי תוספות','بدون إضافات'),25),
     option('topped',t('עם תוספות','مع إضافات'),30),
     option('four',box(4),100,4)],
    [option('personal',t('אישי · 4 יח׳','فردي · 4 قطع'),25,4),
     option('family',t('משפחתי · 12 יח׳','عائلي · 12 قطعة'),60,12)],
    [option('meal',t('מנה עם תוספות','وجبة مع إضافات'),40)]
  ];
  function options(index,at){
    if(index!==0)return other[index]||[];
    const deal=onSale(at);
    return [option('single',t('יחידה','قطعة'),deal?30:35,1,deal?35:null),...rolls];
  }
  function pack(items,at){
    if(!items.length||!items.every(i=>i===items[0]))return null;
    return options(items[0],at).find(o=>o.pieces>1&&o.pieces===items.length)?.price??null;
  }
  // Retain v2 storage positions 0..3. Additional cookie/churro variants have their own rows.
  const catalog=[0,1,2,3].map(i=>[i,options(i)[0].id]);
  for(const i of [1,2,3])for(const o of options(i).slice(1))catalog.push([i,o.id]);
  const row=(i,id)=>id===undefined?i:catalog.findIndex(([j,key])=>j===i&&key===id);
  const item=(k,at)=>{const [index,id]=catalog[k];return {...options(index,at).find(o=>o.id===id),index};};
  function totals(counts,packs,at=Date.now()){
    let pieces=0,subtotal=0,partial=false;
    counts.forEach((n,k)=>{
      if(!n)return;
      const offer=item(k,at);
      pieces+=offer.pieces*n;
      subtotal+=offer.price*n;
    });
    for(const box of packs){
      const rate=pack(box.items,at);
      pieces+=box.items.length;
      if(rate===null)partial=true;
      else subtotal+=rate;
    }
    return {pieces,subtotal,partial};
  }
  let last=onSale();
  function check(){
    if(last===onSale())return;
    last=!last;
    window.dispatchEvent(new Event('canela:pricechange'));
  }
  function schedule(){
    check();
    const now=Date.now();
    if(now<end)setTimeout(schedule,Math.min(2147483000,(now<start?start:end)-now+20));
  }
  schedule();
  window.addEventListener('pageshow',check);
  document.addEventListener('visibilitychange',check);
  window.addEventListener('focus',check);
  return Object.freeze({money,options,pack,row,item,totals,length:catalog.length,onSale});
})();
