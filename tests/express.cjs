'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const script=name=>fs.readFileSync('dist/'+name+'.js','utf8');
const at=Date.parse('2026-12-19T10:00:00Z');

// Simulate only the control surface. Prices, ticket rows and print links use the storefront code.
for(const lang of ['ar','he']){
  const ar=lang==='ar';
  const html=fs.readFileSync('dist/'+(ar?'':'he/')+'index.html','utf8');
  const catalog=html.match(/id="ticket-catalog">([^<]+)<\/script>/)[1];
  const {flavors}=JSON.parse(catalog);
  function node(dataset={}){
    const nested=new Map(),el=new EventTarget();
    return Object.assign(el,{
      dataset,children:[],classList:{toggle(){}},
      querySelector(key){if(!nested.has(key))nested.set(key,node());return nested.get(key);},
      setAttribute(key,value){this[key]=value;},removeAttribute(key){delete this[key];},
      replaceChildren(...items){this.children=items;},append(...items){this.children.push(...items);},
      focus(){document.activeElement=this;},showModal(){this.open=true;},
      close(){this.open=false;this.dispatchEvent(new Event('close'));},
      click(){if(!this.disabled&&!this.hidden)this.onclick();}
    });
  }
  const document=Object.assign(node(),{
    documentElement:{lang},createElement:()=>node(),getElementById:()=>({textContent:catalog})
  });
  const $=key=>document.querySelector(key);
  const controls=(attribute,key)=>Array.from(html.matchAll(new RegExp(attribute+'="([^"]+)"','g')),m=>node({[key]:m[1]}));
  const sizes=controls('data-ex-size','exSize'),tiles=controls('data-ex-key','exKey');
  const steps=controls('data-ex-step','exStep');
  assert.deepEqual(sizes.map(b=>+b.dataset.exSize),[1,4,6,9]);
  assert.equal(steps.length,3);
  const groups={
    '[data-ex-size]':sizes,'[data-ex-key]':tiles,'[data-ex-step]':steps,
    '.ex-progress li':steps.map(()=>node()),
    '#roll-menu [data-flavor]':Object.entries(flavors).map(([flavor,name])=>node({flavor,name}))
  };
  const app=new EventTarget();
  Object.assign(app,{ar,window:app,document,$,all:key=>groups[key],setTimeout(){},Event,CustomEvent,
    Date:class extends Date{static now(){return at;}}});
  vm.createContext(app);
  for(const file of ['prices','ticket'])vm.runInContext(script(file),app);
  const prices=app.CanelaPrices,ticket=app.CanelaTicket;
  const counts=Array(prices.length).fill(0),packs=[],rollFlavors=[];
  const next=$('#ex-next'),send=$('#express-send'),save=$('#ex-save'),include=$('#ex-existing').querySelector('input');
  let draft,bon,added,openedCart=false;
  app.canelaCartSnapshot=()=>({counts,rollFlavors,packs,...prices.totals(counts,packs)});
  app.CanelaReady={flavors:()=>['classic','oreo','lotus','dubai']};
  app.canelaDirect=(anchor,data)=>{
    assert.equal(anchor,send);
    draft=structuredClone(data);
    bon=ticket.make({...data,ref:'CN-ABC123',mode:'Q',at});
    anchor.href='https://wa.me/972545222945?text='+encodeURIComponent(ticket.message(bon));
  };
  app.canelaAddExpress=data=>{added=structuredClone(data);return true;};
  $('.cart-top').onclick=()=>{openedCart=true;};
  vm.runInContext(script('express'),app);
  const select=(key,action='add')=>tiles.find(b=>b.dataset.exKey===key).querySelector('[data-ex-'+action+']').click();
  function step(n){
    assert.equal($('#ex-index').textContent,n+' / 3');
    assert.deepEqual(steps.map(item=>!item.hidden),steps.map(item=>+item.dataset.exStep===n));
    assert.equal(send.hidden,n!==3);
    if(n!==3)assert.equal(send.href,undefined);
  }
  function summary(amount,partial=false){
    step(3);
    const money=prices.money(amount);
    assert.equal($('.ex-sum strong').textContent,money);
    assert.equal(send.querySelector('bdi').textContent,partial?'':money);
    assert.equal(new URL(send.href).searchParams.get('text'),ticket.message(bon));
    assert.equal(bon.due[1].includes('₪'),!partial);
    if(!partial)assert.equal(bon.due[1],money);
    else assert.ok(bon.sums.some(row=>row[1]===money));
    const rows=$('#ex-items').children;
    assert.equal(rows.length,bon.rows.length);
    rows.forEach((row,i)=>assert.deepEqual(row.children.map(c=>c.textContent),
      [(bon.rows[i].quantity>1?bon.rows[i].quantity+" × ":"")+bon.rows[i].name,bon.rows[i].amount,...bon.rows[i].details]));
    assert.equal(ticket.make(ticket.decode(new URL(bon.link).hash.slice(1))).due[1],bon.due[1]);
  }

  // Loose rolls, incomplete selection, repeat flavour, edit and close.
  $('#express-open').click();step(1);
  assert.equal($('#ex-existing').hidden,true);
  $('#ex-more').click();next.click();step(2);
  select('lotus');next.click();step(2);
  select('lotus');select('oreo');next.click();summary(60);
  assert.deepEqual(draft.rollFlavors,['lotus','lotus']);
  $('#ex-edit').click();step(2);
  select('lotus','remove');select('oreo');next.click();summary(60);
  assert.deepEqual(draft.rollFlavors,['lotus','oreo']);
  $('.ex-close').click();assert.equal(send.href,undefined);

  // Two identical packs plus loose rolls and cookies. Saving adds only the new packs.
  counts[0]=1;counts[1]=1;rollFlavors.push('dubai');
  $('#express-open').click();step(1);
  sizes[1].click();$('#ex-more').click();next.click();step(2);
  select('pistachio');$('#ex-fill').click();next.click();summary(295);
  assert.deepEqual(draft.rollFlavors,['dubai']);
  assert.equal(draft.packs.length,2);
  for(const pack of draft.packs)assert.deepEqual(pack.flavors,['pistachio','classic','oreo','lotus']);
  include.checked=false;include.onchange();summary(240);
  assert.ok(save.hidden);assert.equal(draft.counts[0]+draft.counts[1],0);
  include.checked=true;include.onchange();summary(295);
  save.click();assert.ok(openedCart);assert.equal(added.packs.length,2);
  assert.ok(added.counts.every(n=>!n));assert.equal($('#express').open,false);

  // A mixed box requires confirmation. Never show its known subtotal as a final amount.
  packs.push({items:[0,1,2,3],flavors:['classic']});
  $('#express-open').click();next.click();select('oreo');next.click();summary(85,true);
  assert.deepEqual(draft.rollFlavors,['dubai','oreo']);
  assert.equal(draft.packs.length,1);
  include.checked=false;include.onchange();summary(30);
  assert.equal(draft.packs.length,0);assert.deepEqual(draft.rollFlavors,['oreo']);
  assert.deepEqual(rollFlavors,['dubai']);assert.equal(packs.length,1);
  console.log(lang,'express checkout, cart inclusion and partial tickets passed');
}
