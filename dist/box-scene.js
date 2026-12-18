/* Canela's folding carton. The SVG tray and the hinged HTML lid use the
   same perspective, so the flap meets all four corners when it closes. */
(() => {
  'use strict';
  const side=660, distance=1800, rad=Math.PI/180;
  const tilt=34*rad, turn=-6*rad;
  const colorStop=(color,index,palette)=>'<stop offset="'+index/(palette.length-1)+'" stop-color="'+color+'"/>';
  const gradient=(key,colors,dir='x2="0" y2="1"')=>'<linearGradient id="'+key+'" '+dir+'>'+colors.split(' ').map(colorStop).join('')+'</linearGradient>';
  const svg=(contents,view='0 0 660 660')=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'" preserveAspectRatio="none" aria-hidden="true" focusable="false">'+contents+'</svg>';
  const xy=([x,y,z])=>{
    const X=x-240,Y=y-183;
    const u=X*Math.cos(turn)-Y*Math.sin(turn),v=X*Math.sin(turn)+Y*Math.cos(turn);
    const size=distance/(distance-v*Math.sin(tilt)-z*Math.cos(tilt));
    return [338+size*u,394+size*(v*Math.cos(tilt)-z*Math.sin(tilt))];
  };
  const pair=p=>xy(p).map(n=>n.toFixed(2)).join(',');
  const corners=(z,w=0)=>[[w,w,z],[480-w,w,z],[480-w,366-w,z],[w,366-w,z]];
  const polygon=(p,fill,more='')=>'<polygon points="'+p.map(pair).join(' ')+'" fill="'+fill+'" '+more+'/>';
  const line=(p,stroke,width=1,extra='')=>'<polyline points="'+p.map(pair).join(' ')+'" fill="none" stroke="'+stroke+'" stroke-width="'+width+'" '+extra+'/>';
  const star='<path d="M0 -9Q1 -1 8 0Q1 1 0 9Q-1 1 -8 0Q-1 -1 0 -9" fill="currentColor"/>';
  const lidFrame='<rect x="13" y="13" width="454" height="340" rx="8" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M41 19H439Q439 41 461 41V325Q439 325 439 347H41Q41 325 19 325V41Q41 41 41 19Z" fill="none" stroke="currentColor"/>';
  const floret='<g stroke="currentColor" fill="none" stroke-linecap="round" stroke-width="2"><path d="M-80 2Q-50 -1 -13 0M80 2Q50 -1 13 0"/><path d="M-37 0q-10 -13 -17 -9Q-48 -1 -37 0Zm74 0q10 -13 17 -9Q48 -1 37 0Z"/></g>'+star;
  const seal=svg(lidFrame+'<g transform="translate(240 48) scale(1 1.6)">'+floret+'</g><g transform="translate(240 307) scale(1 1.6)">'+floret+'</g><g transform="translate(64 180) scale(1 2.2)">'+star+'</g><g transform="translate(416 180) scale(1 2.2)">'+star+'</g>','0 0 480 366');
  const paperCup=()=>{
    let folds='';
    for(let i=0;i<42;i++){
      folds+='<path d="M-7.7 -97Q0 -102 7.7 -97L6 -80Q0 -84 -6 -80Z" fill="url(#pleat)" transform="rotate('+(i*360/42)+')"/>';
    }
    return '<g id="liner"><ellipse cx="1" cy="5" rx="101" ry="100" fill="#8e5116" opacity=".16"/><circle r="98" fill="#f5dfb8"/>'+folds+
      '<circle r="83" fill="url(#paper)" stroke="#b07b4880" stroke-width="1.3"/><circle r="75" fill="none" stroke="#c7a16b" opacity=".55" stroke-width="1.3" stroke-dasharray="4 4"/>'+
      '<g stroke="#a57443" fill="none" opacity=".46" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M-26 -5C-29 -27 18 -29 25 -12C34 10 -17 20 -18 -2C-19 -16 17 -19 15 -7C14 5 -12 4 -7 -4Q-4 -8 2 -6M-26 -6L-23 8C-17 28 28 17 27 3L26 -9M-18 2L-16 14M8 11L10 19M20 7V13"/></g></g>';
  };
  function tray(){
    const u=corners(0),b=corners(-92,4),rim=corners(0,8),floor=corners(-68,14);
    const parts= [
      '<defs>',
      gradient('edge','#f9c987 #8d4c2a #69311e #ac5f37','x2="1" y2="0"'),
      gradient('wall','#522013 #753621 #542212 #351408','x2="1" y2=".1"'),
      gradient('front','#632b15 #8b4226 #75351b #512414 #5f2d17','x2="1" y2=".1"'),
      gradient('paperfloor','#cfaa75 #f1d6ac #f7e2be #fff3d4','x2=".28" y2=".94"'),
      gradient('inner','#b87d48 #e6be88 #f9e0b4'),
      gradient('pleat','#c69a65 #f8dfb7 #fff9de #ebce9f #c69a65','x2="1" y2=".18"'),
      gradient('paper','#e5bf90 #f8e2c0 #ffefd3 #fff2d7','x2=".6" y2=".82"'),
      gradient('foil','#9a5d2a #f9d694 #e9b364 #ffe7ae #bd8442','x2="1" y2=".2"'),
      gradient('band','#89461c #e2a351 #ffdf94 #daa05b #ad6028 #ffd087 #995326','x2="1" y2="0"'),
      '<filter id="drop" x="-40%" width="190%" y="-80%" height="300%"><feGaussianBlur stdDeviation="15"/></filter>',
      '<filter id="contact" x="-40%" width="190%" y="-80%" height="300%"><feGaussianBlur stdDeviation="5"/></filter>',
      '<clipPath id="floorCut">'+polygon(u,'white')+'</clipPath>',paperCup(),'</defs>',
      polygon(b,'#683514','opacity=".29" transform="translate(11 10)" filter="url(#drop)"'),
      polygon(b,'#4f260e','opacity=".38" transform="translate(4 4)" filter="url(#contact)"'),
      polygon(b,'url(#wall)'),
      polygon([u[0],b[0],b[3],u[3]],'#6d3019'),
      polygon([u[1],u[2],b[2],b[1]],'#4c2012'),
      polygon([u[3],u[2],b[2],b[3]],'url(#front)'),
      line([[4,366,-3],[476,366,-3]],'#321207',3,'opacity=".6"'),
      line([[8,366,-9],[472,366,-9]],'#f9bf76',1.2,'opacity=".8"'),
      line([[12,363,-78],[468,363,-78]],'#e8b071',1.3),
      line([[13,363,-72],[467,363,-72]],'#edae63',.7),
      polygon([[0,366,0],[6,362,-92],[19,362,-92],[8,366,-10]],'#4a1e0c','opacity=".5"'),
      polygon([[480,366,0],[474,362,-92],[461,362,-92],[472,366,-10]],'#36160b','opacity=".62"'),
      '<g transform="translate(355 574) rotate(-5.3)" fill="#f7d499" color="#f7d499">',
      '<path d="M-187 0H-119M119 0H187" stroke="currentColor"/>',
      '<g transform="translate(-106 0) scale(.65)">'+star+'</g><g transform="translate(106 0) scale(.65)">'+star+'</g>',
      '<text x="2" y="5" fill="#f7d499" font-family="Georgia,serif" font-weight="bold" text-anchor="middle" direction="ltr" font-size="16" letter-spacing="6">CANELA</text></g>',
      '<g class="cb-silk">'+polygon([[352,366,0],[391,366,0],[390,363,-92],[351,363,-92]],'url(#band)')+'</g>',
      '<g clip-path="url(#floorCut)">',polygon(u,'url(#edge)'),
      polygon(rim,'url(#inner)'),
      polygon([rim[0],rim[3],floor[3],floor[0]],'#deb483'),
      polygon([rim[1],rim[2],floor[2],floor[1]],'#ae713c'),
      polygon(floor,'url(#paperfloor)'),
      polygon([[8,8,0],[72,14,-68],[14,14,-68],[14,88,-68]],'#e7c38a'),
      polygon([[472,8,0],[466,67,-68],[466,14,-68],[412,14,-68]],'#dbb27c'),
      polygon([[8,358,0],[61,352,-68],[14,352,-68],[14,290,-68]],'#fff4d6'),
      polygon([[472,358,0],[417,352,-68],[466,352,-68],[466,287,-68]],'#efc993'),
      line([rim[3],rim[0],rim[1],rim[2]],'#f7cb82',1.7),
      line([u[3],u[0],u[1],u[2]],'#6b3217',1.4),
      '<g class="cb-liners"></g></g>'
    ];
    return '<div class="cb-base">'+svg(parts.join(''))+'</div><div class="cb-sweets"></div><div class="cb-lip">'+svg(
      polygon([u[3],rim[3],rim[2],u[2]],'url(#wall)')+
      line([rim[3],rim[2]],'#a46739',1.5)+line([u[3],u[2]],'#e6a052',1.4)+
      line([u[0],u[3],u[2],u[1]],'#4b2112',.85)
    )+'</div>';
  }
  function lid(){
    const bow=[
      '<defs>',
      gradient('satin','#995526 #e49745 #ffd888 #ffe6a6 #c67931 #efb258 #93451d','x2=".18" y2="1"'),
      gradient('satin2','#7e3918 #c5732b #f8bc64 #ffe4a2 #c07330 #985121','x2="1" y2=".2"'),
      gradient('ribbon','#8e421c #efaf5f #ffe4a7 #d68a41 #f8c678 #864018','x2="1" y2="0"'),
      gradient('ribbonBack','#65290e #a5551c #e89951 #713010'),
      '</defs>',
      '<rect x="351" width="42" height="366" fill="url(#ribbon)"/>',
      '<rect x="354" width="36" height="366" fill="none" stroke="#ffdf98" stroke-width="1.3" opacity=".7"/>',
      '<g transform="translate(370 221) rotate(-10)">',
      '<path d="M-13 3Q-21 29 -101 72L-78 76L-80 104Q-16 60 4 6Z" fill="url(#satin)"/>',
      '<path d="M13 1Q23 31 69 80L50 80L52 103Q4 51 -2 9Z" fill="url(#satin2)"/>',
      '<path d="M-2 0Q-95 41 -102 -20Q-118 -85 -10 -16Z" fill="url(#ribbonBack)"/>',
      '<path d="M-4 12C-44 -29 -96 -50 -100 -13C-115 -91 -58 -71 2 -11Z" fill="url(#satin)"/>',
      '<path d="M-3 6Q-61 30 -99 -10C-96 11 -42 27 -3 9Z" fill="#e2944b"/>',
      '<g transform="scale(-.94 1.02) rotate(10)">',
      '<path d="M-2 0Q-95 41 -102 -20Q-118 -85 -10 -16Z" fill="url(#ribbonBack)"/>',
      '<path d="M-4 12C-44 -29 -96 -50 -100 -13C-115 -91 -58 -71 2 -11Z" fill="url(#satin)"/>',
      '<path d="M-3 6Q-61 30 -99 -10C-96 11 -42 27 -3 9Z" fill="#e2944b"/></g>',
      '<path d="M-19 -10Q-7 -20 17 -13Q14 -7 14 14Q1 21 -16 13Z" fill="url(#ribbon)"/>',
      '</g>'
    ].join('');
    return '<div class="cb-joint" aria-hidden="true"><div class="cb-panel cb-outer">'+
      svg(lidFrame+'<g transform="translate(176 90)">'+floret+'</g><g transform="translate(176 278)">'+floret+'</g>', '0 0 480 366')+
      '<img draggable="false" alt="" src="/canela.svg"><div class="cb-silk">'+svg(bow,'0 0 480 366')+'</div></div>'+
      '<div class="cb-panel cb-inner">'+seal+'<img draggable="false" alt="" src="/canela.svg"></div></div>';
  }
  let serial=0;
  window.CanelaBox=function(el){
    if(el._canelaScene) return el._canelaScene;
    const prefix='cbx'+(++serial)+'-';
    const scope=markup=>markup.replace(/id="([^"]+)"/g,'id="'+prefix+'$1"').replace(/url\(#/g,'url(#'+prefix);
    const ar=el.closest('[lang]')?.lang==='ar'||document.documentElement.lang==='ar';
    const labels=ar?['سينامون رولز','كرامبل كوكيز','تشوروس','بوريك تركي']:['סינמון רולס','עוגיות קראמבל','צ׳ורוס','בורקס טורקי'];
    el.classList.add('cb-scene');
    el.innerHTML='<div class="cb-content" dir="ltr">'+scope(tray()+lid())+'</div>';
    const liners=el.querySelector('.cb-liners');
    const sweets=el.querySelector('.cb-sweets');
    const joint=el.querySelector('.cb-joint');
    let lastCap=0, positions=[];
    function resize(){
      const w=el.clientWidth;
      if(w) joint.style.setProperty('--cb-depth',(w*distance/side)+'px');
    }
    resize();
    const resizeObserver=window.ResizeObserver?new ResizeObserver(resize):null;
    if(resizeObserver)resizeObserver.observe(el); else window.addEventListener('resize',resize);
    function arrange(capacity){
      const columns=capacity===4?2:3,rows=capacity/columns;
      positions=[];
      const cellWidth=445/columns, cellHeight=334/rows;
      const d=Math.min(cellWidth*.985,cellHeight*1.015);
      let cups='';
      for(let i=0;i<capacity;i++){
        const row=Math.floor(i/columns),col=columns-1-i%columns;
        const u=240+(col-(columns-1)*.5)*cellWidth*(capacity===6?1:.90);
        const v=183+(row-(rows-1)*.5)*cellHeight;
        const [x,y]=xy([u,v,-42]);
        const [xx,yy]=xy([u+d/2,v,-42]);
        const [yx,y2]=xy([u,v+d/2,-42]);
        cups+='<use href="#'+prefix+'liner" transform="matrix('+[(xx-x)/100,(yy-y)/100,(yx-x)/100,(y2-y)/100,x,y].join(' ')+')"/>';
        const width=2*(xx-x)*1.03;
        const [centerX,centerY]=xy([u,v,-19]);
        positions.push({x:centerX,y:centerY,width});
      }
      liners.innerHTML=cups;
      sweets.replaceChildren();
      lastCap=capacity;
    }
    function open(){
      el.classList.remove('cb-closed');
      sweets.inert=false;
      resize();
    }
    function close(){
      el.classList.add('cb-closed');
      sweets.inert=true;
    }
    function render(items,capacity,animateIndex=-1){
      open();
      if(![4,6,9].includes(capacity))capacity=4;
      if(capacity!==lastCap)arrange(capacity);
      for(let i=0;i<capacity;i++){
        const item=items[i];
        const previous=sweets.querySelector('[data-piece="'+i+'"]');
        if(previous && +previous.dataset.product===item && animateIndex!==i)continue;
        if(previous)previous.remove();
        if(!Number.isInteger(item)||item<0||item>3)continue;
        const {x,y,width}=positions[i];
        const button=document.createElement('button');
        button.type='button';
        button.className='cb-piece'+(animateIndex===i?' cb-added':'');
        button.dataset.piece=i;button.dataset.product=item;
        button.setAttribute('aria-label',(ar?'إزالة ':'הסרת ')+labels[item]+' · '+(i+1));
        const pc=n=>(n*100/side).toFixed(3)+'%';
        Object.assign(button.style,{left:pc(x-width/2),top:pc(y-width*.49),width:pc(width),height:pc(width*.91),zIndex:String(i+1)});
        button.style.setProperty('--cb-spin',[-6,4,-3,6,1,-8,3,-2,2][i]+'deg');
        const img=new Image();
        img.alt='';img.draggable=false;
        img.src='/images/cut-'+item+'.webp';
        button.append(img);
        button.addEventListener('click',()=>{if(!el.classList.contains('cb-closed'))el.dispatchEvent(new CustomEvent('boxremove',{detail:i,bubbles:true}));});
        sweets.append(button);
      }
    }
    el._canelaScene={open,close,render};
    render([],4);
    return el._canelaScene;
  };
})();
