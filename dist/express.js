'use strict';
(()=>{
  const modal=$('#express'), launch=$('#express-open');
  const t=(he,arabic)=>ar?arabic:he;
  const prices=CanelaPrices, money=prices.money;
  const title=$('#ex-title'),next=$('#ex-next'),send=$('#express-send'),save=$('#ex-save');
  const existing=$('#ex-existing'),include=existing.querySelector('input');
  const sizes=all('[data-ex-size]'),tiles=all('[data-ex-key]');
  const headings=[t('כמה סינמון רולס תרצו?','كم قطعة سينامون بدّكم؟'),t('איזה טעמים תרצו?','شو النكهات اللي بتحبّوها؟'),t('הכול נראה טוב?','هيك طلبكم تمام؟')];
  let step=1,size=1,qty=1,chosen=[],cart;
  const slots=()=>size===1?qty:size;
  const offer=n=>prices.options(0).find(item=>item.pieces===n);
  function additions(){
    const counts=Array(prices.length).fill(0),rollFlavors=[],packs=[];
    if(size===1){
      counts[0]=qty;
      rollFlavors.push(...chosen);
    }else{
      for(let i=0;i<qty;i++)packs.push({
        items:Array(size).fill(0),flavors:chosen.slice(),theme:'',person:'',wish:'',ready:true
      });
    }
    return {counts,rollFlavors,packs};
  }
  function order(){
    const data=additions();
    if(include.checked&&cart.pieces){
      data.counts=data.counts.map((qty,i)=>qty+cart.counts[i]);
      data.rollFlavors=cart.rollFlavors.concat(data.rollFlavors);
      data.packs=cart.packs.concat(data.packs);
    }
    return data;
  }
  function reset(){
    size=1;qty=1;chosen=[];include.checked=true;step=1;
  }
  function summary(data){
    const ticket=CanelaTicket.make({...data,at:Date.now(),mode:'Q',ref:'CN-000000'});
    const out=$('#ex-items');
    out.replaceChildren();
    for(const row of ticket.rows){
      const line=document.createElement('div');
      const label=document.createElement('strong'),amount=document.createElement('bdi');
      label.textContent=row.quantity>1?row.quantity+' × '+row.name:row.name;amount.textContent=row.amount;
      line.append(label,amount);
      for(const detail of row.details){
        const info=document.createElement('span');info.dir='auto';info.textContent=detail;
        line.append(info);
      }
      out.append(line);
    }
    window.canelaDirect(send,data);
  }
  function refresh(){
    cart=window.canelaCartSnapshot();
    const full=size===1&&qty+cart.counts[0]>99;
    existing.hidden=!cart.pieces;
    if(full)include.checked=false;
    include.disabled=full;
    existing.querySelector('span').textContent=full?t('הסל נשאר בנפרד. עד 99 יחידות בודדות להזמנה.','السلّة بتضلّ منفصلة. الحدّ 99 قطعة فردية بالطلب.'):
      t('לכלול גם את הסל שלי','إضافة سلّتي كمان')+' · '+cart.pieces+t(' יח׳',' قطع')+
      (cart.partial?'': ' · '+money(cart.subtotal));
    const data=order(),totals=prices.totals(data.counts,data.packs);
    $('.ex-sum span').textContent=totals.partial?t('סכום חלקי לפני משלוח','مجموع جزئي قبل التوصيل'):t('סה״כ לפני משלוח','المجموع قبل التوصيل');
    $('.ex-sum strong').textContent=money(totals.subtotal);
    send.querySelector('bdi').textContent=totals.partial?'':money(totals.subtotal);
    save.hidden=step!==3||full||!!(cart.pieces&&!include.checked);
    if(step===1){
      sizes.forEach(b=>{
        const n=+b.dataset.exSize;b.setAttribute('aria-pressed',String(size===n));
        b.querySelector('bdi').textContent=money(offer(n).price);
      });
      $('#ex-qty-label').textContent=size===1?t('מספר יחידות','عدد القطع'):t('מספר מארזים זהים','عدد البوكسات المتطابقة');
      $('#ex-amount').textContent=qty;
      $('#ex-more').disabled=qty>=(size===1?99:Math.floor(99/size));
      $('#ex-less').disabled=qty===1;
    }
    if(step===2){
      const remaining=slots()-chosen.length;
      $('#ex-count').textContent=t('בחרתם ','اخترتوا ')+chosen.length+t(' מתוך ',' من ')+slots();
      $('#ex-fill').hidden=remaining===0;
      $('#ex-clear').disabled=!chosen.length;
      $('.ex-tip').textContent=(!remaining?
        t('לשינוי טעם לחצו על מינוס ובחרו טעם אחר.','للتبديل اضغطوا على ناقص واختاروا نكهة ثانية.'):
        t('לחצו על תמונה להוספה. אפשר לחזור על אותו טעם.','اضغطوا على الصورة للإضافة. بتقدروا تكرّروا نفس النكهة.'))+
        (size>1&&qty>1?t(' הבחירה תחול על כל מארז.',' الاختيار لكلّ بوكس.'):'');
      for(const tile of tiles){
        const n=chosen.filter(key=>key===tile.dataset.exKey).length;
        const minus=tile.querySelector('[data-ex-remove]'),value=tile.querySelector('b');
        tile.classList.toggle('picked',n>0);
        const add=tile.querySelector('[data-ex-add]');
        add.setAttribute('aria-disabled',String(!remaining));
        if(!n&&document.activeElement===minus)add.focus({preventScroll:true});
        value.textContent=n;minus.hidden=value.hidden=!n;
      }
    }
    next.disabled=step===2&&chosen.length!==slots();
    next.querySelector('span').textContent=step===1?t('לבחירת טעמים','لاختيار النكهات'):
      next.disabled?t('נותרו לבחירה ','باقي للاختيار ')+(slots()-chosen.length):t('לסיכום ההזמנה','لملخّص الطلب');
    if(step===3)summary(data);
    else {send.removeAttribute('href');send.onclick=null;$('#ex-items').replaceChildren();}
  }
  function show(n){
    step=n;
    modal.dataset.step=n;
    title.textContent=headings[n-1];
    $('#ex-index').textContent=n+' / 3';
    all('.ex-progress li').forEach((li,i)=>{
      li.classList.toggle('done',i<n);
      if(i+1===n)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current');
    });
    all('[data-ex-step]').forEach(el=>el.hidden=+el.dataset.exStep!==n);
    $('#ex-selection').hidden=n!==2;
    next.hidden=n===3;send.hidden=n!==3;$('.ex-back').hidden=n===1;
    refresh();
    $('.ex-body').scrollTop=0;$('.ex-sheet').scrollTop=0;
    title.focus({preventScroll:true});
    window.dispatchEvent(new CustomEvent('canela:express',{detail:{step:n}}));
  }
  launch.onclick=()=>{
    if(modal.open)return;
    reset();modal.showModal();show(1);
  };
  $('.ex-close').onclick=()=>modal.close();
  modal.addEventListener('click',e=>{if(e.target===modal)modal.close();});
  modal.addEventListener('close',()=>{
    send.removeAttribute('href');send.onclick=null;$('#ex-items').replaceChildren();
  });
  $('#ex-menu').onclick=()=>{modal.close();$('#menu').scrollIntoView();};
  sizes.forEach(b=>b.onclick=()=>{
    const n=+b.dataset.exSize;
    if(n!==size){size=n;qty=1;chosen=chosen.slice(0,slots());}
    refresh();
  });
  $('#ex-more').onclick=()=>{qty++;refresh();};
  $('#ex-less').onclick=()=>{qty--;chosen=chosen.slice(0,slots());refresh();};
  tiles.forEach(tile=>{
    const key=tile.dataset.exKey;
    tile.querySelector('[data-ex-add]').onclick=()=>{
      if(chosen.length>=slots())return;
      chosen.push(key);refresh();
    };
    tile.querySelector('[data-ex-remove]').onclick=()=>{
      const i=chosen.lastIndexOf(key);if(i>=0)chosen.splice(i,1);refresh();
    };
  });
  $('#ex-fill').onclick=()=>{
    const suggestion=window.CanelaReady.flavors(size===1?4:size);
    let i=0;
    while(chosen.length<slots())chosen.push(suggestion[i++%suggestion.length]);
    refresh();next.focus({preventScroll:true});
  };
  $('#ex-clear').onclick=()=>{chosen=[];refresh();tiles[0].querySelector('button').focus();};
  next.onclick=()=>{if(!next.disabled&&step<3)show(step+1);};
  $('.ex-back').onclick=()=>show(Math.max(1,step-1));
  $('#ex-edit').onclick=()=>show(2);
  include.onchange=refresh;
  save.onclick=()=>{
    if(step!==3||chosen.length!==slots()||save.hidden)return;
    if(!window.canelaAddExpress(additions()))return;
    modal.close();$('.cart-top').click();
  };
  for(const event of ['canela:pricechange','canela:cart-update']){
    window.addEventListener(event,()=>{if(modal.open)refresh();});
  }
})();
