'use strict';
// Run with node tests/rates.cjs. The same client-side catalog drives both languages.
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const catalog=fs.readFileSync('dist/prices.js','utf8');
const shop=fs.readFileSync('dist/shop.js','utf8');
const extract=(from,to)=>shop.slice(shop.indexOf(from),shop.indexOf(to,shop.indexOf(from)));
for(const ar of [false,true]){
  let instant=Date.parse('2026-12-18T21:00:00Z'),changed=0;
  class TestDate extends Date{static now(){return instant;}}
  const listeners={};
  const view={documentElement:{lang:ar?'ar':'he'},addEventListener:(key,fn)=>{listeners[key]=fn;},dispatchEvent(e){if(e.type==='canela:pricechange')changed++;}};
  const x={ar,Date:TestDate,setTimeout:()=>0,window:view,document:view,Event,tr:(he,a)=>ar?a:he,products:['roll','cookie','churro','borek'],
    RollMenu:{align:(n,list)=>list,describe:list=>list.join('/')},counts:[],packs:[],rollFlavors:[]};
  vm.createContext(x);
  vm.runInContext(catalog,x);
  const prices=x.prices=x.window.CanelaPrices;
  x.money=prices.money;
  vm.runInContext(extract('const sum =','function packRow('),x);
  const values=i=>Array.from(prices.options(i),o=>[o.price,o.was,o.pieces]);
  assert.deepEqual(values(0),[[30,35,1],[120,140,4],[190,210,6],[270,null,9]]);
  assert.deepEqual(values(1),[[25,null,1],[30,null,1],[100,null,4]]);
  assert.deepEqual(values(2),[[25,null,4],[60,null,12]]);
  assert.deepEqual(values(3),[[40,null,1]]);
  for(let k=0;k<prices.length;k++){
    const item=prices.item(k);
    assert.equal(prices.row(item.index,item.id),k);
  }
  for(const [type,q,price] of [[0,4,120],[0,6,190],[0,9,270],[1,4,100],[2,4,25],[1,6,null],[3,4,null],[2,9,null]]){
    assert.equal(prices.pack(Array(q).fill(type)),price);
  }
  const box=items=>({items,person:'',wish:'',flavors:[]});
  x.counts=[6,0,0,0,0,0,0];
  assert.equal(x.tally().subtotal,180);
  x.counts=[0,1,1,2,2,1,1];
  x.packs=[box(Array(6).fill(0))];
  assert.equal(vm.runInContext('sum()',x),31);
  assert.equal(x.tally().subtotal,540);
  assert.ok(!x.tally().partial);
  x.packs.push(box([0,1,2,3]));
  assert.ok(x.tally().partial);
  assert.equal(x.tally().subtotal,540);
  assert.equal(x.tally().amount,prices.money(540));
  x.packs.shift();
  x.counts=[];
  assert.ok(!x.tally().amount.includes('₪'));
  x.packs=[];
  x.counts=[1];
  instant=Date.parse('2026-12-31T21:59:59.999Z');
  listeners.focus();
  assert.equal(x.tally().subtotal,30);
  assert.equal(changed,0);
  instant++;
  listeners.focus();
  assert.equal(changed,1);
  assert.equal(x.tally().subtotal,35);
  assert.equal(prices.options(0)[0].was,null);
  assert.deepEqual(values(0).slice(1),[[120,140,4],[190,210,6],[270,null,9]]);
  console.log(ar?'Arabic rates OK':'Hebrew rates OK');
}
