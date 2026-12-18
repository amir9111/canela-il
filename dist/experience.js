'use strict';
(() => {
  const t=(he,arabic)=>ar?arabic:he;
  const model=window.CanelaBox($('#carton'));
  const choices=all('[data-pastry]');
  const chooseRolls=$('#choose-rolls');
  const rollName=$('.add-slot[data-slot="0"]').dataset.name;
  choices[0].setAttribute('aria-haspopup','dialog');
  const sizes=all('[data-size]');
  const commit=$('#add-pack');
  const gift=$('#card-dialog');
  const storage='canela-box-draft';
  const empty=()=>({size:4,items:[],flavors:[],person:'',wish:'',theme:'',id:''});
  let box=empty(), packing=false, timer;
  // Shared by the challenge and custom builders. Only quote listed combinations.
  window.canelaBoxPrice=(node,items,size)=>{
    const prices=window.CanelaPrices;
    const same=items.length>0&&items.every(i=>i===items[0]);
    const full=items.length===size;
    const price=same?prices.pack(full?items:Array(size).fill(items[0])):null;
    if(price==null){
      node.textContent=items.length?t('מחיר המארז בתיאום בוואטסאפ','سعر البوكس بالتنسيق على واتساب'):
        t('המחיר תלוי בתכולת המארז','السعر حسب محتويات البوكس');
      return;
    }
    const {was}=prices.options(items[0]).find(o=>o.pieces===size)||{};
    const product=choices[items[0]].querySelector('span').textContent;
    const label=document.createElement('span');
    label.textContent=full?t('מארז של '+size+' יחידות','بوكس من '+size+' قطع'):
      t('למארז של '+size+' '+product,'لبوكس من '+size+' قطع '+product);
    const current=document.createElement('strong');
    current.dir='ltr';
    current.textContent=prices.money(price);
    node.replaceChildren(label,' ',current);
    if(was>price){
      const previous=document.createElement('del');
      previous.dir='ltr';
      previous.textContent=prices.money(was);
      node.append(t(' במקום ',' بدل '),previous);
    }
  };
  function saveDraft() {
    try {
      if(!box.items.length&&!box.id&&!box.person&&!box.wish&&box.size===4)sessionStorage.removeItem(storage);
      else sessionStorage.setItem(storage,JSON.stringify(box));
    }catch{}
  }
  function refresh(){
    try {
      const draft=JSON.parse(sessionStorage.getItem(storage));
      if([4,6,9].includes(draft?.size)&&Array.isArray(draft.items)&&draft.items.length<=draft.size &&
        draft.items.every(i=>Number.isInteger(i)&&i>=0&&i<4) &&
        ['person','wish','id'].every(k=>typeof draft[k]==='string'))box=draft;
      else box=empty();
    }catch{}
  }
  let previous=null;
  const snapshot=()=>({...box,items:box.items.slice(),flavors:box.flavors.slice()});
  // Flavors correspond to the rolls in carton order, skipping other pastries.
  const rollIndex=i=>box.items.slice(0,i).filter(v=>v===0).length;
  function pickRolls(){
    if(packing)return;
    const count=box.flavors.length;
    const limit=count+box.size-box.items.length;
    if(!limit)return;
    RollMenu.open({
      mode:'box',initial:box.flavors.slice(),min:Math.max(1,count),limit,
      onSave:list=>{
        const extra=list.length-count;
        box.flavors=list.slice();
        for(let i=0;i<extra;i++)box.items.push(0);
        paint(extra ? box.items.length-1 : -1,!extra);
      }
    });
  }
  chooseRolls.onclick=pickRolls;
  function paint(at=-1,keep=false){
    if(!keep)previous=null;
    const {size,items,person,wish,id}=box;
    const full=size===items.length;
    window.canelaBoxPrice($('#box-price'),items,size);
    box.flavors=RollMenu.align(rollIndex(items.length),box.flavors);
    const needsFlavors=box.flavors.includes(null);
    chooseRolls.hidden=!box.flavors.length;
    chooseRolls.querySelector('span').textContent=box.flavors.length?RollMenu.describe(box.flavors):'';
    chooseRolls.querySelector('b').textContent=needsFlavors?t('בחירת טעמים','اختيار النكهات'):t('עריכת טעמים','تعديل النكهات');
    sizes.forEach(b=>{
      b.setAttribute('aria-pressed',Number(b.dataset.size)===size);
      b.disabled=Number(b.dataset.size)<items.length;
    });
    choices.forEach((b,i)=>{
      const n=items.filter(v=>v===i).length;
      const count=b.querySelector('b');
      count.hidden=!n;
      count.textContent=n;
      b.disabled=full;
      b.classList.toggle('has-piece',n>0);
      const action=i===0?t('בחירת טעמים למארז · ','اختيار نكهات البوكس · '):t('הוספת ','إضافة ');
      b.setAttribute('aria-label',action+$('.add-slot[data-slot="'+i+'"]').dataset.name+
        (n?t(', במארז ', '، بالبوكس ')+n:''));
    });
    $('#fill-caption').textContent=full?t('המארז מלא! לחצו על מאפה להסרה','البوكس مليان! اضغطوا على قطعة لإزالتها'):
      items.length?t('לחצו על מאפה במארז להסרה','اضغطوا على قطعة بالبوكس لإزالتها'):t('בחרו מאפים למארז','اختاروا قطع للبوكس');
    $('#fill-count').textContent=items.length+' / '+size;
    $('#undo-piece').disabled=!items.length;
    $('.box-meter i').style.width=100*items.length/size+'%';
    $('#gift span').textContent=person||wish?t('עריכת הברכה','تعديل المعايدة'):t('הוספת ברכה אישית','أضيفوا بطاقة معايدة');
    $('.box-tag').hidden=!(person||wish);
    $('.box-tag').dataset.theme=box.theme||'';
    $('.box-tag b').textContent=person||wish;
    $('#new-box').hidden=!id;
    $('#complete-box span').textContent=previous?t('ביטול המילוי','إلغاء التعبئة'):full?t('ניקוי המארז','تفريغ البوكس'):
      items.length?t('השלימו לי את המארז','كمّلولي البوكس'):t('מלאו לי את המארז','عبّولي البوكس');
    commit.disabled=!full;
    if(full&&needsFlavors)commit.setAttribute('aria-haspopup','dialog');
    else commit.removeAttribute('aria-haspopup');
    commit.querySelector('span').textContent=full&&needsFlavors?t('בחירת טעמי הסינמון','اختيار نكهات السينامون'):
      id?t('עדכון המארז בסל','تحديث البوكس بالسلّة'):t('הוספת המארז לסל','أضيفوا البوكس للسلّة');
    model.render(items,size,at);
    // A piece may keep its DOM node when editing just its flavor.
    const showRoll=(image,key)=>{
      const photo=RollMenu.photo(key);
      const src=photo||'/images/cut-0.webp';
      if(image.getAttribute('src')!==src)image.src=src;
      image.classList.toggle('bun-crop',!!photo);
    };
    showRoll(choices[0].querySelector('img'),box.flavors.filter(Boolean).at(-1));
    all('#carton [data-product="0"]').forEach(piece=>{
      const i=Number(piece.dataset.piece);
      const key=box.flavors[rollIndex(i)];
      showRoll(piece.querySelector('img'),key);
      const flavor=RollMenu.describe([key]);
      piece.setAttribute('aria-label',t('הסרת ','إزالة ')+rollName+' · '+flavor+' · '+(i+1));
      piece.title=flavor;
    });
    saveDraft();
  }
  function view(){
    $('#box').scrollIntoView({behavior:reducedMotion.matches?'instant':'smooth',block:'start'});
  }
  function remove(i){
    if(packing||!Number.isInteger(i)||i<0||i>=box.items.length)return;
    if(box.items[i]===0)box.flavors.splice(rollIndex(i),1);
    box.items.splice(i,1);
    paint();
  }
  $('#carton').addEventListener('boxremove',e=>remove(e.detail));
  $('#undo-piece').onclick=()=>remove(box.items.length-1);
  sizes.forEach(b=>b.onclick=()=>{
    if(packing||+b.dataset.size<box.items.length)return;
    box.size=+b.dataset.size;
    paint();
  });
  choices.forEach((b,i)=>b.onclick=()=>{
    if(packing||box.items.length>=box.size)return;
    if(i===0)return pickRolls();
    box.items.push(i);paint(box.items.length-1);
  });
  $('#new-box').onclick=()=>{box=empty();paint();};
  $('#complete-box').onclick=()=>{
    if(packing)return;
    if(previous){box=previous;paint();return;}
    previous=snapshot();
    if(box.items.length===box.size){
      box.items=[];paint(-1,true);
      $('#complete-box span').textContent=t('שחזור המארז','استرجاع البوكس');
      return;
    }
    // Start with a priced selection. Never replace an existing piece or flavour.
    if(box.items.every(i=>i===0)){
      const pool=[...window.CanelaReady.flavors(box.size)];
      for(const key of box.flavors){
        const match=pool.indexOf(key);
        if(match!==-1)pool.splice(match,1);
      }
      box.items=Array(box.size).fill(0);
      box.flavors=box.items.map((_,i)=>box.flavors[i]||pool.shift());
    }else if(box.size===4&&[1,2].includes(box.items[0])&&box.items.every(i=>i===box.items[0])){
      box.items=Array(box.size).fill(box.items[0]);
    }else{
      const preferred=[0,1,2,3];
      while(box.items.length<box.size){
        const frequency=preferred.map(i=>box.items.filter(n=>n===i).length);
        box.items.push(preferred[frequency.indexOf(Math.min(...frequency))]);
      }
    }
    paint(box.items.length-1,true);
  };
  $('#recommend').onclick=()=>{if(!packing)window.openTasteQuiz();};
  window.addEventListener('canela:mix',e=>{
    if(packing)return;
    previous=snapshot();
    box.items=e.detail.slice();box.flavors=[];box.size=4;
    paint(-1,true);view();
  });
  window.addEventListener('canela:edit',e=>{
    finish();
    box={...e.detail,size:e.detail.items.length};
    paint();view();
  });
  window.addEventListener('canela:removed',e=>{
    if(box.id===e.detail){box.id='';paint();}
  });
  // All builders share an editor. Drafts change only on an explicit save or removal.
  const personField=$('#person'),wishField=$('#wish');
  const designs=all('#card-form [name="gift-design"]');
  const paper=$('#card-form .gift-paper');
  const designFor=key=>designs.find(r=>r.value===key)||designs[0];
  let applyCard,activeDesign=designs[0];
  function countWish(){
    $('#wish-length').textContent=wishField.value.length+' / '+wishField.maxLength;
    $('#card-form [type="submit"]').disabled=!(personField.value.trim()||wishField.value.trim());
  }
  function displayDesign(r,opening=false){
    const custom=wishField.value.trim()&&wishField.value!==activeDesign.dataset.greeting;
    if(!opening&&!custom)wishField.value=r.dataset.greeting;
    activeDesign=r;
    r.checked=true;
    paper.dataset.theme=r.value;
    const symbol=r.parentElement.querySelector('svg').cloneNode(true);
    $('.card-vignette span').replaceChildren(symbol);
    if(!opening&&!reducedMotion.matches)symbol.animate?.(
      [{transform:'rotate(-10deg) scale(.7)',opacity:.35},{transform:'rotate(0) scale(1)',opacity:1}],
      {duration:300,easing:'ease-out'});
    $('#wish-help').textContent=(!opening&&custom)
      ?t('העיצוב השתנה והטקסט שלך נשמר.','غيّرنا التصميم وتركنا كلامك زيّ ما هو.')
      :t('אפשר לערוך את הברכה ישירות בכרטיס.','ممكن تعدّلوا النصّ على البطاقة مباشرة.');
    countWish();
  }
  for(const r of designs)r.onchange=()=>{if(r.checked)displayDesign(r);};
  personField.addEventListener('input',countWish);
  wishField.addEventListener('input',countWish);
  window.canelaCard=(draft,apply)=>{
    if(gift.open)return;
    applyCard=apply;
    personField.value=draft.person||'';
    wishField.value=draft.wish||'';
    displayDesign(designFor(draft.theme),true);
    $('#remove-card').hidden=!(draft.person||draft.wish);
    gift.showModal();
    gift.scrollTop=0;
  };
  window.canelaCard.label=key=>designFor(key).dataset.label;
  $('#gift').onclick=()=>{
    if(!packing)window.canelaCard(box,card=>{Object.assign(box,card);paint();});
  };
  $('#no-card').onclick=()=>gift.close();
  gift.addEventListener('click',e=>{if(e.target===gift)gift.close();});
  gift.addEventListener('close',()=>{
    if(gift.open)return;
    applyCard=null;
    personField.value=wishField.value='';
  });
  function submitCard(person,wish){
    const apply=applyCard;
    const theme=person||wish?activeDesign.value:'';
    gift.close();
    applyCard=null;
    apply?.({person,wish,theme});
  }
  $('#card-form').onsubmit=e=>{
    e.preventDefault();
    submitCard(personField.value.trim(),wishField.value.trim());
  };
  $('#remove-card').onclick=()=>submitCard('','');
  function finish(){
    if(!packing)return;
    clearTimeout(timer);
    packing=false;
    $('#box').inert=false;
    paint();
  }
  commit.onclick=()=>{
    if(packing||box.size!==box.items.length)return;
    if(box.flavors.includes(null))return pickRolls();
    packing=true;
    const cart={...box};
    box=empty();
    saveDraft();
    model.close();
    $('#box').inert=true;
    commit.querySelector('span').textContent=t('אורזים…','عم نغلّف…');
    window.dispatchEvent(new CustomEvent('canela:pack',{detail:cart}));
    const bounds=$('#carton').getBoundingClientRect();
    if(!reducedMotion.matches&&(bounds.top<60||bounds.bottom>innerHeight)){
      $('#carton').scrollIntoView({behavior:'smooth',block:'center'});
    }
    timer=setTimeout(()=>{
      if(!document.querySelector('dialog[open]'))$('.cart-top').click();
      finish();
    },reducedMotion.matches?0:1470);
  };
  refresh();paint();
  if('IntersectionObserver' in window && !reducedMotion.matches && !box.items.length){
    model.close();
    const firstView=new IntersectionObserver(entries=>{
      if(entries[0].isIntersecting){
        if(!packing)model.open();
        firstView.disconnect();
      }
    },{threshold:.22});
    firstView.observe($('#carton'));
  }
  window.addEventListener('pageshow',e=>{if(e.persisted){finish();refresh();paint();}});
})();
