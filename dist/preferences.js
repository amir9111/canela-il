'use strict';
(() => {
  const decisionKey='canela-storage-choice-v2';
  const optionalKeys=['canela-cart-v2','canela-access-v1','canela-repeat-1'];
  const modal=document.getElementById('storage-dialog');
  const reader=document.getElementById('policy-reader');
  const langLink=modal.querySelector('.storage-language');
  const policyLink=modal.querySelector('.storage-more');
  const status=modal.querySelector('.storage-status');
  const t=(he,ar)=>document.documentElement.lang==='ar'?ar:he;
  const durable='localStorage', temporary='sessionStorage';
  function get(store,key) {
    try { return window[store].getItem(key); } catch { return null; }
  }
  function put(store,key,value) {
    try {
      if(value==null)window[store].removeItem(key);
      else window[store].setItem(key,value);
      return true;
    } catch { return false; }
  }
  function readDecision(){
    const choice=get(durable,decisionKey) || get(temporary,decisionKey);
    return choice==='allow'||choice==='essential'?choice:null;
  }
  let choice=readDecision();
  // Only an explicit opt-in in this browser can enable persistent basket and display settings.
  function persistent(){return choice==='allow' && get(durable,decisionKey)==='allow';}
  window.canelaPrefs=Object.freeze({
    persistent,
    measurement:()=>choice==='allow' && readDecision()==='allow',
    read(key){return get(persistent()?durable:temporary,key);},
    write(key,value){
      const ok=put(persistent()?durable:temporary,key,value);
      if(!ok)throw new Error('Storage unavailable');
    }
  });
  function refresh(){
    window.dispatchEvent(new Event('canela:storagechange'));
  }
  function choose(next){
    const prior=choice || get(durable,'canela-storage-choice-v1');
    const saved=put(durable,decisionKey,next);
    put(temporary,decisionKey,saved?null:next);
    choice=next;
    put(durable,'canela-storage-choice-v1',null);
    put(temporary,'canela-storage-choice-v1',null);
    for(const key of optionalKeys){
      if(persistent()){
        const active=get(temporary,key);
        if(active!==null && put(durable,key,active))put(temporary,key,null);
      }else{
        // During revocation preserve the active order only for this tab.
        const stored=prior==='allow'?get(durable,key):null;
        if(stored!==null)put(temporary,key,stored);
        put(durable,key,null);
      }
    }
    modal.close();
    refresh();
  }
  function openSettings(){
    if(modal.open)return;
    langLink.hash=choice?'cookie-settings':location.hash;
    // When reached from the full policy, avoid linking back into the same dialog.
    policyLink.hidden=!!reader?.open||/\/cookies\/?$/.test(location.pathname);
    status.hidden=!choice;
    status.textContent=choice==='allow'
      ?t('כרגע השמירה לביקור הבא פעילה.','الحفظ للزيارة القادمة مفعّل حاليًّا.')
      :t('כרגע השמירה לביקור הבא כבויה.','الحفظ للزيارة القادمة غير مفعّل حاليًّا.');
    modal.querySelector('.storage-about').open=false;
    modal.showModal();
    modal.scrollTop=0;
  }
  modal.querySelectorAll('[data-choice]').forEach(button=>{
    button.addEventListener('click',()=>choose(button.dataset.choice));
  });
  modal.addEventListener('cancel',event=>{
    if(!choice){event.preventDefault();choose('essential');}
  });
  modal.addEventListener('close',()=>{
    if(location.hash==='#cookie-settings')history.replaceState(history.state,'',location.pathname+location.search);
  });
  document.querySelectorAll('[data-storage-settings]').forEach(button=>{
    button.hidden=false;
    button.addEventListener('click',()=>{
      if(modal.open && reader?.open){reader.close();return;}
      openSettings();
    });
  });
  function reconcile(){
    const updated=readDecision();
    if(updated===choice)return;
    choice=updated;
    if(choice && modal.open)modal.close();
    refresh();
    if(!choice && !reader?.open)openSettings();
  }
  window.addEventListener('storage',e=>{if(e.key===decisionKey||e.key===null)reconcile();});
  window.addEventListener('pageshow',e=>{if(e.persisted)reconcile();});
  function initial(){
    if(location.hash==='#cookie-settings'){openSettings();return;}
    if(choice)return;
    // Keep the full cookie and privacy documents readable before a decision.
    if(/\/(?:cookies|privacy)\/?$/.test(location.pathname))return;
    if(reader?.open)reader.addEventListener('close',()=>{if(!choice)openSettings();},{once:true});
    else openSettings();
  }
  window.addEventListener('DOMContentLoaded',initial,{once:true});
})();
