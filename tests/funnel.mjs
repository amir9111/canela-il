import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { onRequest } from '../functions/funnel.js';

const origin = 'https://canela-il.pages.dev';
const url = origin + '/funnel';
const header = 'X-Canela-Event';
const writes = [];
const env = {FUNNEL: {writeDataPoint: point => writes.push(point)}};
const sources = {
  '.wa-quick': 'wa_cart', '.wa-send': 'wa_checkout', '.rp-order': 'wa_ready',
  '#express-send': 'wa_express', '#repeat-direct': 'wa_repeat'
};
const stages = ['view', 'menu', 'reviews', 'cart_add', 'cart_open',
  'express_1', 'express_2', 'express_3', ...Object.values(sources)];
function post(event, headers = {}, options = {}) {
  return new Request(url, {method: 'POST', headers: {Origin: origin, [header]: event, ...headers}, ...options});
}
function expect(request, status, context = env) {
  const response = onRequest({request, env:context});
  assert.equal(response.status, status);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), null);
}

// The health probe and rejected requests must never create data points.
expect(new Request(url), 204);
expect(new Request(url), 503, {});
expect(new Request(url + '?utm_source=test'), 404);
expect(new Request('https://preview.canela-il.pages.dev/funnel'), 404);
expect(new Request(url, {method:'OPTIONS'}), 405);
expect(new Request(url, {method:'POST'}), 403);
expect(post('ar:view', {Origin:'null'}), 403);
expect(post('ar:view', {Origin:'https://example.org'}), 403);
expect(post('ar:view', {'Sec-Fetch-Site':'cross-site'}), 403);
expect(post('ar:view', {'Sec-GPC':'1'}), 204);
expect(post('ar:view', {DNT:'1'}), 204);
expect(post('ar:view', {}, {body:'unexpected'}), 400);
expect(post('ar:view', {'Content-Length':'2'}), 400);
expect(post('ar:view', {'Transfer-Encoding':'chunked'}), 400);
for (const value of ['', 'en:view', 'ar:', 'ar:express_4', 'he:view:extra', 'he:constructor', 'ar:paid']) {
  expect(post(value), 400);
}
expect(post('ar:view'), 503, {});
expect(post('ar:view'), 503, {FUNNEL:{writeDataPoint(){ throw Error(); }}});
assert.equal(writes.length, 0);
for (const lang of ['ar','he']) {
  for (const event of stages) {
    expect(post(lang + ':' + event, lang === 'ar' ? {Origin:'null', 'Sec-Fetch-Site':'same-origin'} : {}), 204);
    assert.deepEqual(writes.splice(0), [{blobs:[event, lang]}]);
  }
}

// Drive the actual client script with mock DOM events. No real HTTP requests.
const source = readFileSync(new URL('../dist/funnel.js', import.meta.url), 'utf8');
function page({allow=false, lang='ar', hidden=false, pathname='/', host=origin, navigator={}, initial=0}={}) {
  const listeners = {};
  const addEventListener = (name, fn) => { listeners[name] = fn; };
  const emit = (name, event={}) => listeners[name]?.(event);
  const basket = {open:false};
  let detectOpen, pieces = initial;
  class MutationObserver {
    constructor(fn) { detectOpen = fn; }
    observe(target, filters) { assert.equal(target,basket); assert.equal(filters.attributeFilter[0],'open'); }
  }
  const window = {
    addEventListener, MutationObserver,
    canelaPrefs:{measurement:()=>allow},
    canelaCartSnapshot:()=>({pieces})
  };
  const document = {addEventListener, hidden, documentElement:{lang}, getElementById:id=>id==='basket'?basket:null};
  const calls = [];
  const fetch = async (path, opts) => { calls.push([path,opts]); };
  runInNewContext(source, {window, document, navigator, location:{origin:host, pathname}, MutationObserver, fetch});
  return {
    consent(value) {allow=value; emit('canela:storagechange');},
    reveal() {document.hidden=false; emit('visibilitychange');},
    update(next) {pieces=next; emit('canela:cart-update',{detail:{pieces}});},
    open() {basket.open=true; detectOpen?.();},
    step(step) {emit('canela:express',{detail:{step}});},
    click(selector, options={}, linkProps={}) {
      const link = {origin:'https://wa.me', pathname:'/972545222945', matches:s=>s===selector, ...linkProps};
      const target = {closest:s=>s==='a[href]'?link:s.split(', ').includes(selector)};
      emit('click',{target, isTrusted:true, defaultPrevented:false, ...options});
    },
    check(...expected) {
      const actual = JSON.parse(JSON.stringify(calls.splice(0)));
      assert.deepEqual(actual, expected.map(name=>['/funnel',{
        method:'POST', mode:'same-origin', credentials:'omit', referrerPolicy:'no-referrer',
        redirect:'error', keepalive:true, headers:{[header]:lang+':'+name}
      }]));
    }
  };
}
for (const conditions of [{host:'https://preview.canela-il.pages.dev'}, {pathname:'/bon/'}, {lang:'en'},
  {navigator:{globalPrivacyControl:true}}, {navigator:{doNotTrack:'1'}}, {hidden:true}]) {
  const p = page({allow:true, ...conditions});
  p.step(1);
  p.click('.rp-order');
  p.check();
}
const p = page({initial:2, hidden:true});
p.reveal();
p.step(1);
p.click('#express-send');
p.update(3);
p.consent('true');
p.check();
p.consent(true);
p.update(3);
p.update(2);
p.check('view');
p.update(3);
p.update(4);
p.open();
p.open();
p.click('#ex-menu');
p.click('#menu button');
p.click('.notes-gallery');
p.check('cart_add','cart_open','menu','reviews');
for (const n of [1,2,1,2,4,'3',3]) p.step(n);
p.check('express_1','express_2','express_3');
p.consent(false);
p.click('.wa-send');
p.check();
p.consent(true);
p.click('.wa-send');
p.check('wa_checkout');
for (const [selector,event] of Object.entries(sources)) {
  const client = page({allow:true, pathname:'/he/', lang:'he', hidden:true});
  client.reveal();
  client.click('.share-match');
  client.click(selector,{isTrusted:false});
  client.click(selector,{defaultPrevented:true});
  client.click(selector,{},{hidden:true});
  client.click(selector,{},{pathname:'/'});
  client.click(selector,{},{origin:'https://example.org'});
  client.check('view');
  client.click(selector);
  client.click(selector);
  client.click('.wa-send');
  client.check(event);
}
console.log('Consent, funnel milestones, first WhatsApp handoff, and aggregate endpoint checks passed.');
