'use strict';
window.RollMenu=(()=>{
  const t=(he,arabic)=>ar?arabic:he;
  const dialog=$('#roll-menu');
  const rows=all('#roll-menu [data-flavor]');
  const names=new Map(rows.map(row=>[row.dataset.flavor,row.dataset.name]));
  const clear=$('#roll-clear');
  const save=$('#roll-save');
  const guide=$('#roll-guide');
  let config, chosen=[], active=null;
  const zoom=$('#roll-zoom');
  const keys=Array.from(names.keys());
  const photo=key=>names.has(key)?'/images/flavors/'+key+'.webp':null;
  // Keep the last photo visible while the next one decodes, even on slow links.
  function showImage(stack,key){
    if(stack.dataset.key===key)return;
    stack.dataset.key=key;
    const img=new Image();
    img.alt=t('סינמון רול בטעם ','سينامون رول بنكهة ')+names.get(key)+t(' להמחשה',' للتوضيح');
    img.onload=()=>{
      if(stack.dataset.key!==key)return;
      const outgoing=stack.lastElementChild;
      if(outgoing && !reducedMotion.matches && img.animate){
        outgoing.setAttribute('aria-hidden','true');
        stack.replaceChildren(outgoing,img);
        const timing={duration:530,easing:'cubic-bezier(.22,.73,.23,1)',fill:'both'};
        const leave=outgoing.animate([{transform:'scale(1)',opacity:1},{transform:'scale(1.13) rotate(5deg)',opacity:0}],timing);
        const enter=img.animate([{transform:'scale(.91) rotate(-6deg)',opacity:0},{opacity:1,offset:.72},{transform:'scale(1) rotate(0deg)',opacity:1}],timing);
        leave.onfinish=()=>outgoing.remove();
        enter.onfinish=()=>enter.cancel();
      } else stack.replaceChildren(img);
    };
    img.onerror=()=>{if(stack.dataset.key===key){stack.replaceChildren();stack.dataset.key='';}};
    img.src=photo(key);
  }
  function preview(key,scroll=false){
    if(!names.has(key))return;
    active=key;
    const index=keys.indexOf(key);
    for(const row of rows)row.querySelector('.flavor-preview').setAttribute('aria-pressed',row.dataset.flavor===key);
    if(scroll)rows[index].scrollIntoView({block:'nearest',behavior:reducedMotion.matches?'instant':'smooth'});
    $('#roll-current').textContent=names.get(key);
    const idx=String(index+1).padStart(2,'0')+' / '+keys.length;
    for(const counter of all('.roll-index'))counter.textContent=idx;
    showImage($('#roll-photo .roll-stack'),key);
    if(zoom.open){
      $('#zoom-name').textContent=names.get(key);
      showImage($('#roll-zoom .roll-stack'),key);
    }
  }
  function slide(step){
    preview(keys[(keys.indexOf(active)+step+keys.length)%keys.length],true);
  }
  for(const b of all('[data-slide]'))b.onclick=()=>slide(Number(b.dataset.slide));
  for(const overlay of [dialog,zoom])overlay.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      slide(e.key==='ArrowLeft'?1:-1);
    }
  });
  $('#roll-photo').onclick=()=>{zoom.showModal();preview(active);};
  zoom.addEventListener('click',e=>{if(e.target===zoom||e.target.closest('.roll-dismiss'))zoom.close();});
  zoom.addEventListener('close',()=>{if(!zoom.open){const stack=$('#roll-zoom .roll-stack');stack.replaceChildren();stack.dataset.key='';}});

  // One id per roll, in the same order as the roll positions in a box.
  // Old baskets and automatically filled boxes may have unspecified flavors.
  function align(n,list) {
    return Array.from({length:n},(_,i)=>Array.isArray(list)&&names.has(list[i])?list[i]:null);
  }
  function describe(list) {
    const counts=new Map();
    for(const key of list) counts.set(key,(counts.get(key)||0)+1);
    return Array.from(counts,([key,n])=>
      (names.get(key)||t('טעם בתיאום','النكهة بالتنسيق'))+' × '+n).join(t(', ','، '));
  }
  function updatePrice(){
    const {mode,limit}=config;
    const pack=mode==='pack';
    const pricing=$('#roll-pricing');
    // A mixed box has its own quote. Its rolls are never billed individually.
    pricing.hidden=mode==='box';
    if(pricing.hidden){
      save.removeAttribute('aria-describedby');
      return;
    }
    const {options,money}=window.CanelaPrices;
    const rate=options(0).find(entry=>entry.pieces===(pack?limit:1));
    $('#roll-rate-label').textContent=pack?rate.label:t('ליחידה','للقطعة');
    $('#roll-price').textContent=money(rate.price);
    $('#roll-previous').hidden=!rate.was;
    $('#roll-previous bdi').textContent=rate.was?money(rate.was):'';
    $('#roll-offer').hidden=pack||!rate.was||chosen.length>0;
    const subtotal=$('#roll-subtotal');
    subtotal.hidden=pack||!chosen.length;
    subtotal.querySelector('strong').textContent=subtotal.hidden?'':money(rate.price*chosen.length);
    save.setAttribute('aria-describedby','roll-pricing');
  }
  window.addEventListener('canela:pricechange',()=>{if(dialog.open)updatePrice();});
  function render() {
    const {min,limit,mode,initial}=config;
    const n=chosen.length;
    const full=n>=limit;
    const box=mode==='box';
    const pack=mode==='pack';
    for(const row of rows) {
      const key=row.dataset.flavor;
      const qty=chosen.filter(id=>id===key).length;
      const [add,reduce]=row.querySelectorAll('[data-change]');
      const number=row.querySelector('b');
      add.disabled=full;
      number.textContent=qty;
      number.hidden=reduce.hidden=!qty;
      row.classList.toggle('picked',qty>0);
      row.querySelector('.flavor-step').setAttribute('aria-label',names.get(key)+' × '+qty);
    }
    clear.disabled=!n;
    save.disabled=n<min;
    const count=save.querySelector('b');
    count.textContent=pack?n+' / '+limit:n;
    count.classList.toggle('pack-progress',pack);
    count.hidden=!pack&&!n;
    updatePrice();
    save.querySelector('span').textContent=box?t('שמירת הטעמים במארז','حفظ النكهات في البوكس'):
      pack?(initial.length?t('עדכון המארז בסל','تحديث البوكس بالسلّة'):t('הוספת המארז לסל','أضيفوا البوكس للسلّة')):
      initial.length?t('עדכון הסל','تحديث السلّة'):t('הוספה לסל','أضيفوا للسلّة');
    if(full) guide.textContent=t('כדי להחליף טעם, הפחיתו קודם יחידה.','لتبديل نكهة، قلّلوا الكمية أولًا.');
    else if(pack)guide.textContent=t('בחרו טעמים ל־'+limit+' יחידות. אפשר לחזור על טעם.','اختاروا نكهات لـ'+limit+' قطع. فيكم تكرّروا النكهة.');
    else if(box && min===limit)guide.textContent=t('בחירת טעמים למארז','نكهات البوكس')+' · '+n+' / '+limit;
    else if(box && n<min && min>1)guide.textContent=t('בחרו בין '+min+' ל־'+limit+' יחידות למארז','اختاروا من '+min+' إلى '+limit+' قطع للبوكس');
    else if(box)guide.textContent=t('סינמון רולס במארז','سينامون رولز بالبوكس')+' · '+n+' / '+limit;
    else if(n)guide.textContent=t('יחידות שנבחרו','عدد القطع المختارة')+' · '+n;
    else if(initial.includes(null))guide.textContent=t('יחידות בסל לבחירת טעם','قطع في السلّة بحاجة لاختيار نكهة')+' · '+initial.length;
    else guide.textContent=t('לחצו על + להוספה ושילוב טעמים','اضغطوا على + لإضافة النكهات ومزجها');
  }
  function open(options){
    if(dialog.open)return;
    const pack=options.mode==='pack';
    if(pack&&![4,6,9].includes(options.limit))return;
    config=pack?{...options,min:options.limit}:options;
    chosen=options.initial.filter(id=>names.has(id)).slice(0,options.limit);
    render();
    dialog.showModal();
    dialog.querySelector('.roll-scroll').scrollTop=0;
    preview(chosen.at(-1)||keys[0],!!chosen.length);
  }
  dialog.addEventListener('click',e=>{
    if(e.target===dialog||e.target.closest('.roll-dismiss')){dialog.close();return;}
    const show=e.target.closest('.flavor-preview');
    if(show){preview(show.closest('[data-flavor]').dataset.flavor);return;}
    const button=e.target.closest('[data-change]');
    if(!button||button.disabled)return;
    const id=button.closest('[data-flavor]').dataset.flavor;
    if(button.dataset.change==='1' && chosen.length<config.limit) chosen.push(id);
    else if(button.dataset.change==='-1' && chosen.includes(id)) chosen.splice(chosen.lastIndexOf(id),1);
    preview(button.dataset.change==='-1'&&!chosen.includes(id)&&chosen.length?chosen.at(-1):id);
    render();
    if(button.hidden||button.disabled){
      const next=button.parentNode.querySelector('button:not([hidden]):enabled');
      (next||save).focus({preventScroll:true});
    }
  });
  clear.onclick=()=>{chosen=[];render();preview(keys[0],true);rows[0].querySelector('[data-change]').focus({preventScroll:true});};
  save.onclick=()=>{
    if(chosen.length<config.min||chosen.length>config.limit)return;
    dialog.close();
    config.onSave([...chosen]);
  };
  dialog.addEventListener('close',()=>{
    if(location.hash==='#flavors')history.replaceState(history.state,'',location.pathname+location.search+'#menu');
  });
  return {open,align,describe,photo};
})();
