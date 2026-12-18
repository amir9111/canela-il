'use strict';
// One order model for the WhatsApp message, the inline preview and the printable slip.
window.CanelaTicket=(()=>{
  const arabic=document.documentElement.lang==='ar';
  const t=(he,ar)=>arabic?ar:he;
  const {names,flavors,site}=JSON.parse(document.getElementById('ticket-catalog').textContent);
  const prices=window.CanelaPrices;
  const {money}=prices;
  const flavorKeys=['classic','mix','glaze','caramel','oreo','dubai','snickers','blueberry','pistachio','lotus'];
  const nil=t('בתיאום','بالتنسيق');
  const digits='ABCDEFGHIJ';
  const encodeFlavor=id=>digits[flavorKeys.indexOf(id)]||'X';
  const decodeFlavor=ch=>flavorKeys[digits.indexOf(ch)]||null;
  const two=n=>n.toString(36).padStart(2,'0');
  const stamp=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Jerusalem',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const clean=value=>String(value||'').replace(/[\u0000-\u001f\u007f-\u009f\u2028-\u202e\u2066-\u2069]+/gu,' ').trim();
  // The print link is an allow-list. No free text, names, pickup dates or payment fields.
  // Only package codes are read from a URL. All prices are recalculated from the menu.
  function packCode(pack){
    let index=0;
    return pack.items.map(k=>k===0?encodeFlavor(pack.flavors?.[index++]):String(k)).join('');
  }
  function encode(data){
    const {ref,at,mode,counts,rollFlavors,packs}=data;
    const qty=Array.from({length:prices.length},(_,i)=>two(counts[i]||0)).join('');
    const loose=Array.from({length:counts[0]||0},(_,i)=>encodeFlavor(rollFlavors[i])).join('');
    return ['1',ref.slice(3),Math.floor(at/1000).toString(36),mode,qty+loose,...packs.map(packCode),'T'].join('-');
  }
  function decode(token){
    if(!token||token.length>16000)return null;
    const [version,id,sec,mode,items,...encoded]=token.split('-');
    if(version!=='1'||!id||!/^[A-Z0-9]{6}$/.test(id)||!sec||!/^[0-9a-z]{6,7}$/.test(sec)||
       !['Q','C','D'].includes(mode)||!items||encoded.pop()!=='T')return null;
    const at=parseInt(sec,36)*1000;
    if(at<Date.UTC(2026,0,1)||at>Date.UTC(2100,0,1))return null;
    const qty=items.slice(0,prices.length*2);
    const rolls=items.slice(prices.length*2);
    if(qty.length!==prices.length*2||!/^[a-z0-9]+$/.test(qty)||!/^[A-JX]*$/.test(rolls))return null;
    const counts=qty.match(/../g).map(s=>parseInt(s,36));
    if(counts.some(n=>n>99)||counts[0]!==rolls.length)return null;
    const packs=[];
    for(const code of encoded){
      if(![4,6,9].includes(code.length)||!/^[123A-JX]+$/.test(code))return null;
      const pack={items:[],flavors:[]};
      for(const ch of code){
        if('123'.includes(ch))pack.items.push(Number(ch));
        else {pack.items.push(0);pack.flavors.push(decodeFlavor(ch));}
      }
      packs.push(pack);
    }
    if(!packs.length&&!counts.some(Boolean))return null;
    return {ref:'CN-'+id,at,mode,counts,rollFlavors:Array.from(rolls,decodeFlavor),packs};
  }
  function flavorsFor(amount,list){
    const totals=new Map();
    for(let i=0;i<amount;i++){
      const name=flavors[list?.[i]]||t('טעם בתיאום','النكهة بالتنسيق');
      totals.set(name,(totals.get(name)||0)+1);
    }
    return Array.from(totals,([name,count])=>name+' ×\u00a0'+count).join(t(', ','، '));
  }
  function boxLines(pack){
    return names.flatMap((name,i)=>{
      const n=pack.items.filter(k=>i===k).length;
      if(!n)return [];
      return [i===0?t('סינמון','سينامون')+' · '+flavorsFor(n,pack.flavors):name+' ×\u00a0'+n];
    });
  }
  function make(data){
    const {at,ref,counts,packs,mode,rollFlavors}=data;
    const {partial,subtotal,pieces}=prices.totals(counts,packs,at);
    const delivery=mode==='D',quick=mode==='Q';
    const fields=quick?{}:data.info||{};
    const meta=[];
    const add=(label,text)=>{if(clean(text))meta.push(label+' · '+clean(text));};
    add(t('שם','الاسم'),fields.name);
    if(delivery)meta.push(t('בקשת משלוח','طلب توصيل')+(clean(fields.city)?' · '+clean(fields.city):''));
    else meta.push(t('אופן מסירה בתיאום','طريقة الاستلام بالتنسيق'));
    if(fields.wanted)add(t('תאריך מבוקש','التاريخ المطلوب'),fields.wanted.split('-').reverse().join('/'));
    add(t('העדפת תשלום','طريقة الدفع المفضّلة'),fields.wallet);
    add(t('הערות','ملاحظات'),fields.extras);
    const rows=[];
    counts.forEach((quantity,k)=>{
      if(!quantity)return;
      const option=prices.item(k,at);
      const label=names[option.index]+(option.index===0?'':' · '+option.label);
      rows.push({name:quantity===1?'1 × '+label:label,amount:money(quantity*option.price),quantity,unit:option.price,
        details:k===0?[flavorsFor(quantity,rollFlavors)]:[]});
    });
    packs.forEach((pack,index)=>{
      const amount=prices.pack(pack.items,at);
      const size=pack.items.length;
      const name=t('מארז מס׳ ','بوكس رقم ')+(index+1)+' · '+size+t(' יחידות',' قطع');
      const details=boxLines(pack);
      const card=[clean(pack.person),clean(pack.wish)].filter(Boolean).join(' · ');
      if(card){
        const theme=({birthday:t('יום הולדת','عيد ميلاد'),thanks:t('תודה','شكر'),love:t('באהבה','بمحبّة')})[pack.theme];
        details.push(t('ברכה','معايدة')+(theme?' · '+theme:'')+' · '+card);
      }
      rows.push({name,amount:amount===null?t('מחיר בתיאום','السعر بالتنسيق'):money(amount),quantity:1,unit:amount,details});
    });
    const sums=[[t('סה״כ יחידות','مجموع القطع'),String(pieces)]];
    if((partial||delivery)&&subtotal)sums.push([partial?t('סכום חלקי','مجموع جزئي'):t('סה״כ מוצרים','مجموع الأصناف'),money(subtotal)]);
    if(delivery)sums.push([t('דמי משלוח','رسوم التوصيل'),nil]);
    if(partial)sums.push([t('מארזים ללא מחיר','بوكسات دون سعر'),nil]);
    const due=[t('סה״כ לתשלום','المبلغ المطلوب'),partial||delivery?t('לאחר תמחור','بعد التسعير'):money(subtotal)];
    const foot=[t('ממתין לאישור קנלה','بانتظار تأكيد كانيلا')];
    if(!partial&&!delivery)foot.push(t('לפני דמי משלוח, אם יידרשו','قبل رسوم التوصيل إن وُجدت'));
    if(fields.wallet)foot.push(t('נא לשלוח בקשת תשלום ב־','يرجى إرسال طلب دفع عبر ')+fields.wallet+t(' לאחר האישור',' بعد التأكيد'));
    const path=(arabic?'/':'/he/')+'bon/#';
    const title=quick?t('בון הזמנה מהירה','تذكرة طلب سريع'):t('בון הזמנה','تذكرة طلب');
    const date=stamp.format(at).replace(',',' ·');
    return {title,ref,date,at,meta,rows,sums,due,foot,link:site+path+encode(data),demo:data.demo};
  }
  const unitText=row=>row.quantity+' × '+money(row.unit);
  function message(order){
    // Short lines and bidi isolation keep quantities readable in RTL without fixed columns.
    const bold=text=>'*'+text+'*';
    const rule='------------------------';
    const lines=[bold('Canela Sweet Bakery'),bold(order.title+' · '+order.ref),order.date,rule,...order.meta,rule];
    for(const row of order.rows){
      if(row.unit===null||row.quantity===1)lines.push(bold(row.name+' · '+row.amount));
      else lines.push(bold(row.name),'\u200e'+unitText(row)+' = '+row.amount);
      for(const detail of row.details)lines.push('  '+detail);
    }
    lines.push(rule,...order.sums.map(pair=>pair.join(' · ')),bold(order.due.join(' · ')),rule,...order.foot,
      '',t('להדפסת פירוט המוצרים','لطباعة تفاصيل الأصناف'),order.link);
    return lines.join('\n');
  }
  function node(tag,cls,value){
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(value!==undefined)el.textContent=value;
    return el;
  }
  function pair([label,value],highlight=false){
    const line=node('div','rc-row'+(highlight?' rc-due':''));
    line.append(node(highlight?'strong':'span','',label),node('bdi','rc-value',value));
    return line;
  }
  function paint(el,order,printable=false){
    el.replaceChildren();
    const head=node('div','rc-head');
    const brand=node('img','rc-brand');
    brand.src='/canela.svg';brand.alt='Canela Sweet Bakery';brand.width=112;brand.height=50;
    const when=node('time','',order.date);
    when.dateTime=new Date(order.at).toISOString();when.dir='ltr';
    if(order.demo)head.append(node('div','rc-demo',t('דוגמה בלבד · לא להזמנה','نموذج فقط · ليس طلبًا')));
    head.append(brand,node('strong','rc-title',order.title),node('bdi','rc-ref',order.ref),when);
    const meta=node('div','rc-meta');
    order.meta.forEach(line=>meta.append(node('p','',line)));
    const items=node('div','rc-section');
    for(const row of order.rows){
      const section=node('div','rc-item');
      const label=node('div','rc-row');
      label.append(node('strong','',row.name),node('bdi','rc-value',row.amount));
      section.append(label);
      if(row.unit!==null&&row.quantity>1){
        const units=node('p','rc-unit');
        const calc=node('bdi','',unitText(row));calc.dir='ltr';units.append(calc);
        section.append(units);
      }
      row.details.forEach(detail=>section.append(node('p','rc-sub',detail)));
      items.append(section);
    }
    const totals=node('div','rc-totals');
    order.sums.forEach(s=>totals.append(pair(s)));
    totals.append(pair(order.due,true));
    const foot=node('div','rc-foot');
    order.foot.forEach(line=>foot.append(node('p','',line)));
    if(printable)foot.append(node('p','',t('לפרטי הלקוח ולהערות ראו וואטסאפ','بيانات الزبون والملاحظات في واتساب')));
    foot.append(node('p','',t('בון הזמנה בלבד · אינו אישור תשלום','تذكرة طلب فقط · لا تثبت الدفع')));
    el.append(head,meta,items,totals,foot);
  }
  return Object.freeze({make,message,encode,decode,paint});
})();
