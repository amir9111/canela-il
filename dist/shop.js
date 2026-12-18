'use strict';
(() => {
const tr = (he,arabic) => ar ? arabic : he;
const slots = all('.add-slot');
const products = slots.map(slot => slot.dataset.name);
const addTemplates = slots.map(el => el.firstElementChild.cloneNode(true));
const basket = $('#basket');
const form = $('#details');
const dock = $('.dock');
const note = $('#note');
const priceNote = note.textContent;
const orderLink = $('.wa-send');
const businessChat = orderLink.href;
const quickLink = $('.wa-quick');
const itemList = $('#cart-items');
const readKey = 'canela-cart-v2';
const icons = $('#symbols').content;
const prices=window.CanelaPrices;
const {money}=prices;
const selected=products.map((_,i)=>prices.options(i)[0].id);
window.canelaSelected=i=>selected[i];
const emptyCounts=()=>Array(prices.length).fill(0);
let counts=emptyCounts();
let rollFlavors = [];
let page = 'empty';
let ref = '';
let refTime=0,quickRef=false;
let orderMessage='',quickMessage='';
const ticket=window.CanelaTicket;
let packs = [];
const packKey='canela-gifts-1';
const sum = () => prices.totals(counts,packs).pieces;
const cleanText=(s,max)=>String(s||'').trim().replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]+/g,' ').slice(0,max);
function validPack(p) {
  return p && typeof p.id==='string' && Array.isArray(p.items) && [4,6,9].includes(p.items.length) &&
    p.items.every(i=>Number.isInteger(i)&&products[i]) && typeof p.person==='string' && typeof p.wish==='string';
}
function packName(p,i) {
  return tr('מארז אישי ','بوكس خاص ')+(i+1)+' · '+p.items.length+tr(' יחידות',' قطع');
}
function productLine(i,n,flavors) {
  const title=products[i]+' × '+n;
  return i===0 ? title+' ('+RollMenu.describe(RollMenu.align(n,flavors))+')' : title;
}
function contents(p) {
  return products.flatMap((name,i)=>{
    const n=p.items.filter(f=>f===i).length;
    return n?[productLine(i,n,p.flavors)]:[];
  });
}
function greeting(p) {
  return [p.person?tr('עבור ','إلى ')+p.person:'',p.wish].filter(Boolean).join(' · ');
}
function rowName(k){
  const {index,label}=prices.item(k);
  return products[index]+' · '+label;
}
const quote=tr('מחיר בתיאום','السعر بالتنسيق');
function boxAmount(pack){
  const price=prices.pack(pack.items);
  return price===null?quote:money(price);
}
function tally(){
  const {partial,subtotal}=prices.totals(counts,packs);
  const label=partial?(subtotal?tr('סכום חלקי לפני משלוח','مجموع جزئي قبل التوصيل'):tr('סכום ההזמנה','مجموع الطلب')):tr('סה״כ לפני משלוח','المجموع قبل التوصيل');
  const amount=subtotal?money(subtotal):quote;
  return {partial,subtotal,label,amount};
}
function lineValue(text){
  const value=document.createElement('span');
  value.className='line-cost';value.textContent=text;
  return value;
}
function packRow(pack,index){
  const li=document.createElement('li');
  li.className='gift-line';
  const photo=document.createElement('div');
  photo.className='gift-thumb';
  photo.style.setProperty('--across',pack.items.length===4?2:3);
  let rollIndex=0;
  for (const i of pack.items) {
    const item=document.createElement('img');
    const src=i===0?RollMenu.photo(pack.flavors?.[rollIndex++]):null;
    item.alt=''; item.src=src||'/images/cut-'+i+'.webp';
    if(src)item.className='bun-crop';
    photo.append(item);
  }
  const details=document.createElement('div');
  const title=document.createElement('strong');
  title.textContent=packName(pack,index);
  const description=document.createElement('p');
  contents(pack).forEach((line,i)=>{
    const part=document.createElement('span');
    part.textContent=line;
    if(i)description.append(' · ');
    description.append(part);
  });
  details.append(title,description,lineValue(boxAmount(pack)));
  if(greeting(pack)){
    const card=document.createElement('p');
    card.className='card-line';card.dataset.theme=pack.theme||'';
    card.dir='auto';card.textContent=(pack.theme?window.canelaCard.label(pack.theme)+' · ':'')+greeting(pack);
    details.append(card);
  }
  const actions=document.createElement('div');
  const edit=document.createElement('button');
  const remove=document.createElement('button');
  edit.textContent=tr('עריכה','تعديل');
  remove.textContent=tr('הסרה','حذف');
  for(const b of [edit,remove])b.setAttribute('aria-label',b.textContent+' · '+title.textContent);
  edit.onclick=()=>{
    basket.close();
    document.documentElement.classList.remove('shopping');
    if(pack.menuRolls){choosePack(pack.items.length,pack);return;}
    const event=pack.ready?'canela:edit-ready':pack.challenge?'canela:edit-match':'canela:edit';
    window.dispatchEvent(new CustomEvent(event,{detail:{...pack,items:[...pack.items],flavors:[...(pack.flavors||[])]}}));
  };
  remove.onclick=()=>{
    packs=packs.filter(p=>p.id!==pack.id);
    ref='';save();syncAll();
    window.dispatchEvent(new CustomEvent('canela:removed',{detail:pack.id}));
  };
  actions.append(edit,remove);
  li.append(photo,details,actions);
  return li;
}
window.addEventListener('canela:pack',e=>{
  const {items,id,person,wish}=e.detail;
  const next={items:[...items],id:id||Array.from(crypto.getRandomValues(new Uint32Array(2))).join('-'),
    person:cleanText(person,42),wish:cleanText(wish,150)};
  if(!validPack(next))return;
  next.theme=['birthday','thanks','love'].includes(e.detail.theme)?e.detail.theme:'';
  if(e.detail.ready&&items.every(i=>i===0))next.ready=true;
  if(e.detail.menuRolls&&items.every(i=>i===0))next.menuRolls=true;
  if(e.detail.challenge && items.length===4 && items.every(i=>i===0)){
    next.challenge=true;
    next.winner=RollMenu.photo(e.detail.winner)?e.detail.winner:null;
  }
  next.flavors=RollMenu.align(items.filter(i=>i===0).length,e.detail.flavors);
  const idx=packs.findIndex(p=>p.id===next.id);
  if(idx<0)packs.push(next);else packs[idx]=next;
  ref='';save();syncAll();
});
function choosePack(size,editing){
  RollMenu.open({
    mode:'pack',min:size,limit:size,initial:editing?.flavors||[],
    onSave:flavors=>{
      if(flavors.length!==size)return;
      const detail={...editing,menuRolls:true,items:Array(size).fill(0),flavors};
      window.dispatchEvent(new CustomEvent('canela:pack',{detail}));
      if(!basket.open)openCart();
    }
  });
}
window.openMenuRolls=()=>{
  const choice=prices.options(0).find(o=>o.id===selected[0]);
  if(choice.pieces>1)choosePack(choice.pieces);else window.openRolls();
};
window.openRolls=()=>RollMenu.open({
  mode:'cart',initial:rollFlavors,min:1,limit:99,
  onSave:list=>{
    rollFlavors=list;
    counts[0]=list.length;
    ref='';save();syncAll();
    if(!basket.open)openCart();
  }
});
window.addEventListener('canela:favorite',e=>{
  const id=e.detail;
  if(!RollMenu.photo(id))return;
  if(counts[0]>=99){window.openRolls();return;}
  rollFlavors.push(id);
  counts[0]=rollFlavors.length;
  ref='';save();syncAll();openCart();
});
function quickAdd(index,amount=1,variant){
  if(index===0){window.openRolls();return;}
  if(!Number.isInteger(index)||!products[index])return;
  if(!Number.isInteger(amount)||amount<1)return;
  const k=prices.row(index,variant);
  if(k<0)return;
  selected[index]=prices.item(k).id;
  counts[k]=Math.min(99,counts[k]+amount);
  ref='';save();syncAll();openCart();
}
window.canelaInCart=(index,id)=>counts[prices.row(index,id)]||0;
window.canelaPackExists=id=>packs.some(pack=>pack.id===id);
window.canelaHasMatch=id=>packs.some(pack=>pack.challenge&&pack.id===id);
window.addEventListener('canela:details-add',e=>quickAdd(e.detail.index,e.detail.quantity,e.detail.variant));
window.addEventListener('canela:cookie',()=>quickAdd(1));
window.addEventListener('canela:filmadd',e=>{
  if(e.detail!==0 && $('#roll-menu').open) $('#roll-menu').close();
  quickAdd(e.detail);
});
$('.more-box').onclick=()=>{
  basket.close();
  document.documentElement.classList.remove('shopping');
  $('#box').scrollIntoView();
};
function restore() {
  try {
    const saved=JSON.parse(sessionStorage.getItem(packKey)||'[]');
    if(Array.isArray(saved)) packs=saved.filter(validPack);
  } catch {}
  try {
    const data = JSON.parse(window.canelaPrefs.read(readKey));
    const saved=Array.isArray(data) ? data : data?.counts;
    if (!Array.isArray(saved) || ![products.length,prices.length].includes(saved.length)) return;
    counts=emptyCounts().map((_,k)=>{
      const n=saved[k];
      return Number.isSafeInteger(n)&&n>0&&n<=99?n:0;
    });
    rollFlavors=RollMenu.align(counts[0],data.flavors);
  } catch {}
}
function save() {
  try { sessionStorage.setItem(packKey,JSON.stringify(packs)); } catch {}
  try { window.canelaPrefs.write(readKey,counts.some(Boolean)?JSON.stringify({counts,flavors:rollFlavors}):null); } catch {}
}
function actionButton(index,change,symbol,label) {
  const el=document.createElement('button');
  el.dataset.index=index;
  el.dataset.delta=change;
  el.type='button';
  el.setAttribute('aria-label',label+' · '+rowName(index));
  const icon=icons.querySelector('[data-icon="'+symbol+'"] svg').cloneNode(true);
  el.append(icon);
  if(change===1 && counts[index]>=99) el.disabled=true;
  return el;
}
function quantity(i) {
  const row=document.createElement('div');
  row.className='quantity';
  row.setAttribute('role','group');
  row.setAttribute('aria-label',rowName(i));
  const plus=actionButton(i,1,'plus',tr('הגדלת כמות','زيادة الكمية'));
  const digit=document.createElement('b');
  digit.textContent=counts[i];
  const minus=counts[i]===1 ? actionButton(i,-1,'delete',tr('הסרה מהסל','حذف من السلّة')) : actionButton(i,-1,'minus',tr('הקטנת כמות','تقليل الكمية'));
  row.append(plus,digit,minus);
  return row;
}
function renderOptions(){
  const note=$('.season-note');
  const cookie=$('.bite-add');
  if(!cookie.querySelector('bdi')){
    const cost=document.createElement('bdi');
    cost.textContent=money(prices.item(1).price);
    cookie.append(cost);
  }
  note.hidden=!prices.onSale();
  note.querySelector('bdi').textContent=money(prices.item(0).price);
  all('.buy-options').forEach((area,i)=>{
    const options=prices.options(i);
    area.replaceChildren(...options.map(o=>{
      const one=options.length===1;
      const row=document.createElement(one?'div':'label');
      row.className='offer'+(one?' only-offer':'');
      if(!one){
        const radio=document.createElement('input');
        radio.type='radio';radio.name='goodie-'+i;radio.value=o.id;
        radio.checked=o.id===selected[i];
        radio.onchange=()=>{
          if(!radio.checked)return;
          selected[i]=o.id;
          updateListing(i);
        };
        row.append(radio);
      }
      const caption=document.createElement('span');
      caption.textContent=o.label;
      const amount=document.createElement('span');
      amount.className='rate';
      if(o.was){
        const was=document.createElement('del');
        was.setAttribute('aria-label',tr('מחיר קודם ','السعر السابق ')+money(o.was));
        was.textContent=o.was;
        amount.append(was);
      }
      const value=document.createElement('bdi');
      value.dir='ltr';value.textContent=money(o.price);
      amount.append(value);
      row.append(caption,amount);
      return row;
    }));
  });
}
function updateListing(i) {
  const radio=slots[i].parentElement.querySelector('.buy-options input[value="'+selected[i]+'"]');
  if(radio)radio.checked=true;
  if(i===0){
    const image=$('#flavors .photo img');
    if(!image.dataset.original)image.dataset.original=image.getAttribute('src');
    const src=RollMenu.photo(rollFlavors.at(-1))||image.dataset.original;
    if(image.getAttribute('src')!==src){
      image.src=src;
      if(!reducedMotion.matches)image.animate?.([{opacity:.6},{opacity:1}],{duration:320,easing:'ease-out'});
    }
    const trigger=addTemplates[0].cloneNode(true);
    if(counts[0]&&selected[0]==='single')trigger.querySelector('span').textContent=tr('עריכת טעמים','تعديل النكهات')+' · '+counts[0];
    slots[0].replaceChildren(trigger);
    return;
  }
  const k=prices.row(i,selected[i]);
  const action=addTemplates[i].cloneNode(true);
  action.dataset.add=k;
  action.setAttribute('aria-label',tr('הוספה לסל','إضافة للسلّة')+' · '+rowName(k)+' · '+money(prices.item(k).price));
  slots[i].replaceChildren(counts[k] ? quantity(k) : action);
}
// Expose an independent draft, so previewing a quick order never mutates the basket.
window.canelaCartSnapshot=()=>({
  counts:counts.slice(),rollFlavors:rollFlavors.slice(),
  packs:packs.map(p=>({...p,items:p.items.slice(),flavors:(p.flavors||[]).slice()})),
  ...prices.totals(counts,packs)
});
window.canelaAddExpress=({counts:extra,rollFlavors:flavors,packs:boxes})=>{
  if(counts[0]+extra[0]>99)return false;
  counts[0]+=extra[0];
  rollFlavors.push(...flavors);
  for(const box of boxes)packs.push({...box,id:Array.from(crypto.getRandomValues(new Uint32Array(2))).join('-')});
  ref='';save();syncAll();return true;
};
function showOrderCost(link){
  let value=link.querySelector('.wa-amount');
  if(!value){
    value=document.createElement('bdi');
    value.className='wa-amount';link.append(value);
  }
  const {partial,amount}=tally();
  value.textContent=partial?quote:amount;
  value.dir=partial?'rtl':'ltr';
}
function updateCounters() {
  const total=sum();
  all('[data-total]').forEach(el=>el.textContent=total);
  $('.cart-top').setAttribute('aria-label',tr('הסל שלי, כמות כוללת ','سلّتي، مجموع القطع ')+total);
  document.body.classList.toggle('has-items', total>0);
  const {partial,label,amount}=tally();
  const cost=$('.dock-cost');
  const cart=$('#dock-cart');
  cart.hidden=!total;
  cost.dir=partial?'rtl':'ltr';
  cost.textContent=partial?(tally().subtotal?tr('חלקי ','جزئي ')+amount:quote):amount;
  cart.setAttribute('aria-label',total+' '+tr('לסל','للسلّة')+' '+cost.textContent+' · '+label);
  dock.classList.toggle('with-cart',total>0);
  const sumLine=$('.basket-amount');
  sumLine.hidden=!total;
  sumLine.querySelector('span').textContent=label;
  sumLine.querySelector('strong').textContent=amount;
  dock.hidden=basket.open;
  window.dispatchEvent(new CustomEvent('canela:cart-update',{detail:{pieces:total}}));
}
function cartRow(i) {
  const {index,price}=prices.item(i);
  const li=document.createElement('li');
  li.dataset.row=i;
  const photos=i===0?[...new Set(rollFlavors)].map(key=>RollMenu.photo(key)).filter(Boolean):[];
  const picture=document.createElement(photos.length>1?'div':'img');
  if(photos.length>1){
    picture.className='roll-swatches';
    for(const src of photos){
      const thumb=document.createElement('img');
      thumb.alt='';thumb.src=src;
      picture.append(thumb);
    }
  }else{
    picture.src=photos[0]||'/images/item-'+index+'.webp';picture.alt='';
  }
  const details=document.createElement('div');
  const name=document.createElement('strong');
  name.textContent=i===0?products[0]:rowName(i);
  details.append(name);
  if(i===0){
    li.className='gift-line roll-line';
    name.textContent+=' × '+counts[0];
    const flavors=document.createElement('p');
    flavors.textContent=RollMenu.describe(rollFlavors);
    details.append(flavors,lineValue(money(counts[i]*price)));
    const actions=document.createElement('div');
    const edit=document.createElement('button');
    edit.textContent=tr('עריכה','تعديل');
    edit.setAttribute('aria-label',tr('עריכת טעמים','تعديل النكهات')+' · '+products[0]);
    edit.onclick=window.openRolls;
    const remove=document.createElement('button');
    remove.textContent=tr('הסרה','حذف');
    remove.setAttribute('aria-label',remove.textContent+' · '+products[0]);
    remove.onclick=()=>{
      counts[0]=0;
      rollFlavors=[];
      ref='';save();syncAll();
    };
    actions.append(edit,remove);
    li.append(picture,details,actions);
    return li;
  }
  details.append(lineValue(money(counts[i]*price)));
  if(counts[i]>1) {
    const remove=actionButton(i,-counts[i],'delete',tr('הסרה מהסל','حذف من السلّة'));
    remove.className='remove-line';
    remove.append(tr('הסרה','حذف'));
    details.append(remove);
  }
  li.append(picture, details, quantity(i));
  return li;
}
function renderCart() {
  const suggestion=$('#cart-cookie');
  suggestion.hidden=!sum()||counts.some((qty,k)=>qty&&prices.item(k).index===1)||packs.some(pack=>pack.items.includes(1));
  suggestion.querySelector('bdi').textContent=money(prices.item(1).price);
  const lines=[];
  counts.forEach((qty,i)=>{if(qty) lines.push(cartRow(i));});
  itemList.replaceChildren(...lines,...packs.map(packRow));
  if(page==='cart')syncQuickOrder();
}
function syncAll() {
  slots.forEach((_,i)=>updateListing(i));
  updateCounters();
  if(basket.open){renderCart();setPanel(sum()?'cart':'empty');}
}
function fly(i) {
  if(reducedMotion.matches || basket.open) return;
  const img=slots[i].closest('article').querySelector('img');
  const start=img.getBoundingClientRect();
  const dest=$('.cart-top').getBoundingClientRect();
  const ghost=img.cloneNode(false);
  ghost.alt='';ghost.loading='eager';ghost.className='fly';
  ghost.style.left=(start.left+start.width/2-34)+'px';
  ghost.style.top=(Math.max(100,start.top+start.height*.52)-34)+'px';
  document.body.append(ghost);
  const x=dest.left+dest.width/2-parseFloat(ghost.style.left)-34;
  const y=dest.top+dest.height/2-parseFloat(ghost.style.top)-34;
  if(!ghost.animate) {ghost.remove();return;}
  const a=ghost.animate([{opacity:.5,transform:'scale(1.1)'},{offset:.33,opacity:1, transform:'translate('+x*.24+'px,'+(y*.34-40)+'px) scale(.92)'},{opacity:.3,transform:'translate('+x+'px,'+y+'px) scale(.2)'}],{duration:620,easing:'cubic-bezier(.42,0,.2,1)'});
  a.onfinish=a.oncancel=()=>ghost.remove();
}
document.addEventListener('click',e=>{
  const target=e.target.closest('.add-slot [data-add],.quantity [data-index],.remove-line[data-index]');
  if (!target) return;
  const i=Number(target.dataset.add ?? target.dataset.index);
  const index=prices.item(i).index;
  const delta=Number(target.dataset.delta||1);
  const keyboard=e.detail===0;
  const inBasket=basket.open;
  const rowIndex=inBasket?Array.from(itemList.children).indexOf(target.closest('li')):-1;
  counts[i]=Math.max(0,Math.min(99,counts[i]+delta));
  ref='';
  save();
  if(delta>0) fly(index);
  updateListing(index);
  updateCounters();
  if(inBasket){
    renderCart();
    if(!sum()) setPanel('empty');
  }
  if(keyboard) {
    const parent=inBasket?itemList.children[Math.max(0,Math.min(rowIndex,itemList.children.length-1))]:slots[index];
    const next=parent?.querySelector('[data-delta="'+delta+'"]:not(:disabled)')||parent?.querySelector('button:not(:disabled)')||$('.advance');
    next.focus({preventScroll:true});
  }
  $('#notice').textContent=rowName(i)+' · '+counts[i]+' · '+tr('בסל ','في السلّة ')+sum();
});
function localDay() {
  const parts = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jerusalem',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  return ['year','month','day'].map(type=>parts.find(p=>p.type===type).value).join('-');
}
function selectedWallet(){
  const method=form.elements.payment.value;
  return method==='bit'?'bit':method==='paybox'?'PayBox':'';
}
const defaultPaymentHelp=$('#pay-help').textContent;
function updatePayment(){
  const wallet=selectedWallet();
  $('#pay-help').textContent=wallet?
    tr('נבקש מקנלה בוואטסאפ לשלוח בקשת תשלום ב־','سنطلب من كانيلا عبر واتساب إرسال طلب دفع عبر ')+wallet+
    tr(' אחרי אישור המחיר וההזמנה.',' بعد تأكيد السعر والطلب.'):defaultPaymentHelp;
}
function address() {
  const needed=form.elements.method.value==='delivery';
  $('.address').hidden=!needed;
  $('#city').required=needed;
  $('#city').disabled=!needed;
}
function validate() {
  const date=$('#wanted');
  date.min=localDay();
  const tests=[
    [$('#customer'),!$('#customer').value.trim(), tr('נא למלא שם להזמנה.','اكتبوا اسم صاحب الطلب.')],
    [$('#city'),$('#city').required && !$('#city').value.trim(),tr('נא לציין יישוב או שכונה למשלוח.','اكتبوا بلد التوصيل أو الحيّ.')],
    [date,date.validity.badInput || (date.value && date.value<date.min),tr('נא לבחור את היום או תאריך עתידי.','اختاروا تاريخ اليوم أو تاريخ لاحق.')]
  ];
  for (const [input,bad,text] of tests) if (bad) {
    input.setAttribute('aria-invalid','true');
    $('.error').textContent=text;
    input.focus();
    return false;
  }
  return true;
}
function newReference(){
  const rand=crypto.getRandomValues(new Uint32Array(1))[0];
  return 'CN-'+rand.toString(36).padStart(6,'0').slice(-6).toUpperCase();
}
function orderRef(quick) {
  if(!ref||quickRef!==quick) {
    quickRef=quick;
    refTime=Date.now();
    ref=newReference();
  }
  return ref;
}
function makeOrder(quick){
  const data={ref:orderRef(quick),at:refTime,counts,rollFlavors,packs,mode:'Q'};
  if(!quick){
    const fields=new FormData(form);
    const delivery=fields.get('method')==='delivery';
    data.mode=delivery?'D':'C';
    data.info={name:fields.get('customer'),city:delivery?fields.get('city'):'',
      wanted:fields.get('wanted'),wallet:selectedWallet(),extras:fields.get('extras')};
  }
  return ticket.make(data);
}
function renderOrder(target,order){
  const paper=document.createElement('article');
  paper.className='receipt';
  paper.setAttribute('aria-label',order.title);
  ticket.paint(paper,order);
  const print=document.createElement('a');
  print.className='show-ticket';
  print.textContent=tr('פתיחת פירוט המוצרים להדפסה','فتح تفاصيل الأصناف للطباعة');
  print.target='_blank';
  print.rel='noopener noreferrer';
  print.href=order.link;
  target.replaceChildren(paper,print);
}
function orderUrl(text){
  // URLSearchParams handles reserved characters in greetings and incomplete Unicode.
  const url=new URL(businessChat);
  url.searchParams.set('text',text);
  return url.href.replace(/\+/g,'%20');
}
// The instant order is an independent draft, never a silent merge with the cart.
window.canelaDirect=(anchor,data)=>{
  const refresh=()=>{
    const order=ticket.make({...data,ref:newReference(),at:Date.now(),mode:'Q'});
    anchor.href=orderUrl(ticket.message(order));
  };
  refresh();
  if(anchor.id==='repeat-direct'){
    const {partial,subtotal}=prices.totals(data.counts,data.packs);
    let cost=anchor.querySelector('.wa-amount');
    if(!cost){cost=document.createElement('bdi');cost.className='wa-amount';anchor.append(cost);}
    cost.textContent=partial?quote:money(subtotal);
  }
  anchor.onclick=()=>{
    refresh();
    window.canelaRemember(data);
  };
};
for(const link of [orderLink,quickLink])link.addEventListener('click',()=>{
  if(!link.hidden&&sum())window.canelaRemember({counts,rollFlavors,packs});
});
window.addEventListener('canela:repeat',event=>{
  const data=event.detail;
  const removed=packs.map(pack=>pack.id);
  counts=[...data.counts];
  rollFlavors=RollMenu.align(counts[0],data.rollFlavors);
  packs=data.packs.map(p=>({items:p.items.slice(),flavors:p.flavors.slice(),id:Array.from(crypto.getRandomValues(new Uint32Array(2))).join('-'),
    person:'',wish:'',theme:'',ready:p.items.every(i=>i===0)&&p.flavors.every(Boolean)}));
  for(const id of removed)window.dispatchEvent(new CustomEvent('canela:removed',{detail:id}));
  form.reset();address();updatePayment();
  ref='';save();syncAll();openCart();
});
$('#cart-cookie button').addEventListener('click',()=>{
  quickAdd(1);
  $('#notice').textContent=tr('העוגייה נוספה לסל','أضفنا الكوكيز للسلّة');
});
function syncQuickOrder(){
  quickLink.hidden=page!=='cart'||!sum();
  if(quickLink.hidden){
    quickLink.removeAttribute('href');
    quickMessage='';
    $('.quick-ticket').open=false;
    $('#quick-preview').replaceChildren();
    return;
  }
  const order=makeOrder(true);
  quickMessage=ticket.message(order);
  quickLink.href=orderUrl(quickMessage);
  showOrderCost(quickLink);
  renderOrder($('#quick-preview'),order);
  $('#quick-copied').textContent='';
}
function formatDraft(){
  const order=makeOrder(false);
  orderMessage=ticket.message(order);
  renderOrder($('#preview'),order);
  orderLink.href=orderUrl(orderMessage);
  showOrderCost(orderLink);
  $('#copied').textContent='';
}
const panels={
  empty:[tr('הסל שלי','سلّتي'),tr('לבחירת מאפים','اختيار المخبوزات')],
  cart:[tr('הסל שלי','سلّتي'),tr('הוספת פרטים ובחירת אמצעי תשלום','إضافة تفاصيل واختيار طريقة الدفع')],
  details:[tr('פרטי ההזמנה','تفاصيل الطلب'),tr('לבדיקת ההזמנה','مراجعة الطلب')],
  review:[tr('בדיקת ההזמנה','مراجعة الطلب'),'']
};
function setPanel(next) {
  page=next;
  basket.dataset.page=page;
  $('#basket-title').textContent=panels[page][0];
  for(const section of all('[data-panel]'))section.hidden=section.dataset.panel!==next;
  $('.advance').hidden=page==='review';
  $('.advance').textContent=panels[page][1];
  $('.go-back').hidden=['cart','empty'].includes(page);
  orderLink.hidden=page!=='review';
  if(orderLink.hidden){
    orderLink.removeAttribute('href');
    orderMessage='';
    $('#preview').replaceChildren();
  }
  $('.review-instagram').hidden=page!=='review';
  $('.error').textContent='';
  all('#details [aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));
  note.hidden=page==='empty';
  note.textContent=page==='cart'?tr(
    'שלחו את ההזמנה בוואטסאפ לאישור המחיר והזמינות. אין חיוב באתר.',
    'ابعتوا الطلب عبر واتساب لتأكيد السعر والتوفّر. ما في دفع بالموقع.'
  ):priceNote;
  syncQuickOrder();
  if(page==='details') {$('#wanted').min=localDay();address();updatePayment();
    note.textContent=tr('בחירת אמצעי תשלום אינה מבצעת חיוב.','اختيار طريقة الدفع لا يخصم أيّ مبلغ.');}
  if(page==='review') {
    formatDraft();
    note.textContent=tr('ההזמנה תיסגר רק אחרי אישור המחיר והפרטים משני הצדדים.','يتمّ الطلب بعد تأكيد الطرفين للسعر والتفاصيل.');
  }
  $('.sheet-main').scrollTop=0;
  if(basket.open) $('#basket-title').focus({preventScroll:true});
}
function openCart() {
  restore();
  renderCart();
  setPanel(sum()?'cart':'empty');
  basket.showModal();
  document.documentElement.classList.add('shopping');
  updateCounters();
}
function goShop() {
  basket.close();
  document.documentElement.classList.remove('shopping');
  $('#menu').scrollIntoView({behavior:reducedMotion.matches?'instant':'smooth'});
}
$('#basket-title').tabIndex=-1;
all('[data-opencart]').forEach(el=>el.addEventListener('click',openCart));
$('.keep-shopping').addEventListener('click',goShop);
$('.dismiss').addEventListener('click',()=>basket.close());
basket.addEventListener('click',e=>{if(e.target===basket)basket.close();});
basket.addEventListener('close',()=>{
  document.documentElement.classList.remove('shopping');
  updateCounters();
});
function nextStep(){
  if(page==='empty') goShop();
  else if(page==='cart') setPanel('details');
  else if(page==='details' && validate()) setPanel('review');
}
$('.advance').addEventListener('click',nextStep);
$('.go-back').addEventListener('click',()=>setPanel(page==='review'?'details':'cart'));
form.addEventListener('change',e=>{if(e.target.name==='payment')updatePayment();});
form.addEventListener('submit',e=>{e.preventDefault();nextStep();});
form.addEventListener('input',e=>{ref='';address();e.target.removeAttribute('aria-invalid');$('.error').textContent='';});
async function copyTicket(quick){
  const message=quick?quickMessage:orderMessage;
  if(!message)return;
  const status=$(quick?'#quick-copied':'#copied');
  status.replaceChildren();
  try{
    await navigator.clipboard.writeText(message);
    status.textContent=tr('הבון הועתק','تمّ نسخ الطلب');
  }catch{
    const area=document.createElement('textarea');
    area.readOnly=true;area.dir='rtl';area.value=message;
    area.setAttribute('aria-label',tr('העתקת הבון','نسخ الطلب'));
    status.append(area);
    area.focus();area.select();
    try{
      if(document.execCommand('copy')){status.textContent=tr('הבון הועתק','تمّ نسخ الطلب');return;}
    }catch{}
    status.prepend(tr('העתיקו את הטקסט המסומן','انسخوا النص المحدّد'));
  }
}
$('.copy-quick').onclick=()=>copyTicket(true);
$('.copy-order').onclick=()=>copyTicket(false);
window.addEventListener('canela:pricechange',()=>{
  ref='';
  renderOptions();
  slots.forEach((_,i)=>updateListing(i));
  updateCounters();
  if(basket.open){
    renderCart();
    if(page==='review')formatDraft();
  }
});
renderOptions();
restore();syncAll();
function followFlavorLink(){
  if(location.hash==='#flavors' && !document.querySelector('dialog[open]'))window.openRolls();
}
window.addEventListener('hashchange',followFlavorLink);
followFlavorLink();
function refreshBasket(){
  if(basket.open && (page==='details'||page==='review'))return;
  counts=emptyCounts();rollFlavors=[];
  restore();ref='';syncAll();
}
window.addEventListener('canela:storagechange',refreshBasket);
window.addEventListener('storage',e=>{if(e.key===readKey&&window.canelaPrefs.persistent())refreshBasket();});
window.addEventListener('pageshow',e=>{if(e.persisted){restore();syncAll();}});
})();
