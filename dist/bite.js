(() => {
  'use strict';
  const root = document.querySelector('#bite');
  if (!root) return;
  const cookie = root.querySelector('.bite-cookie');
  const sound = root.querySelector('.bite-sound');
  const [left,right] = cookie.querySelectorAll('img');
  const glaze = cookie.querySelectorAll('.bite-glaze path');
  const dust = cookie.querySelector('.bite-dust');
  const reduce = window.canelaMotion || matchMedia('(prefers-reduced-motion: reduce)');
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  let audio, enabled=false, isOpen=false, position=0, frame=0;
  if(!AudioEngine) sound.style.display='none';
  sound.addEventListener('click', () => {
    enabled = !enabled;
    if (enabled) {
      try {
        audio ||= new AudioEngine();
        if(audio.state==='suspended') audio.resume().catch(disableSound);
      } catch {disableSound();}
    }
    sound.setAttribute('aria-pressed', String(enabled));
  });
  function disableSound() {
    enabled=false;
    sound.setAttribute('aria-pressed','false');
  }
  function crunch(){
    if(!enabled || !audio) return;
    const data=audio.createBuffer(1,Math.round(audio.sampleRate*.36),audio.sampleRate);
    const noise=data.getChannelData(0);
    // A quick snap, followed by quieter, staggered cracks.
    for (let j=0; j<19; j++) {
      const offset=j===0?0:Math.floor(Math.random()**2*audio.sampleRate*.23);
      const size=Math.round(audio.sampleRate*(j===0?.073:.012+Math.random()*.024));
      const volume=j===0?.34:.105*Math.exp(-offset/audio.sampleRate*9);
      let low=0;
      for(let k=0;k<size;k++){
        const sample=Math.random()*2-1;
        low=low*.72+sample*.28;
        noise[offset+k]+=(sample*.58+low)*volume*Math.exp(-k/size*5);
      }
    }
    const source=audio.createBufferSource();
    source.buffer=data;
    source.connect(audio.destination);
    source.start();
  }
  function scatter(){
    if(!dust.animate) return;
    const w=cookie.offsetWidth;
    for(let i=0;i<49;i++){
      const bit=document.createElement('i');
      const startY=17+Math.random()*57;
      bit.style.cssText='left:'+(46+Math.random()*8)+'%;top:'+startY+'%;width:'+(.45+Math.random()*1.65)+'%';
      dust.append(bit);
      const vx=(Math.random()-.5)*1.25,vy=Math.random()*.7-.53,vz=(Math.random()-.4)*.6;
      const duration=.58+Math.random()*.52,spin=160+Math.random()*520;
      const path=Array.from({length:19},(_,j)=>{
        const t=j/18*duration;
        return {
          transform:'translate3d('+vx*t*w+'px,'+(vy*t+1.28*t*t)*w+'px,'+vz*t*w+'px) rotate3d(1,.4,1,'+spin*t+'deg)',
          opacity:Math.min(1,(18-j)/7)
        };
      });
      const motion=bit.animate(path,{duration:duration*1000,delay:Math.random()*115,fill:'both'});
      motion.onfinish=motion.oncancel=()=>bit.remove();
    }
  }
  const clamp=v=>Math.min(1,Math.max(0,v));
  function render(p) {
    position=p;
    const offset=(52-156*p)/3.8;
    left.style.transform='translate('+offset+'%,'+(2*p)+'%) rotate('+(-10*p)+'deg)';
    right.style.transform='translate('+(-offset)+'%,'+(-2*p)+'%) rotate('+(8*p)+'deg)';
    // The warm filling stretches between two rigid halves, then retracts.
    [[226,24,.52],[375,37,.94],[495,22,.7]].forEach(([y,h,limit],i)=>{
      const t=clamp(p/limit),path=glaze[i];
      if(t>=1 || p===0){path.removeAttribute('d');return;}
      const a=417-150*p,b=1000-a;
      const l=y-15*p,r=y+9*p;
      const sag=26*t*t;
      const width=h*(1-.94*t);
      const top=y+sag-width,base=y+sag+width;
      const join=clamp((t-.84)/.16);
      const x=500-(500-a)*join, xx=1000-x;
      const m=(x+a)/2,n=1000-m;
      const near='M'+a+' '+(l-h)+' C'+m+' '+(l-h)+' '+m+' '+top+' '+x+' '+top;
      const far='C'+n+' '+top+' '+n+' '+(r-h)+' '+b+' '+(r-h)+' V'+(r+h)+' C'+n+' '+(r+h)+' '+n+' '+base+' '+xx+' '+base;
      const back='C'+m+' '+base+' '+m+' '+(l+h)+' '+a+' '+(l+h)+' Z';
      path.setAttribute('d',join ? near+' Q'+(x+12)+' '+(base+6)+' '+x+' '+base+' '+back+' M'+xx+' '+top+' '+far+' Q'+(xx-12)+' '+(base+6)+' '+xx+' '+top+' Z':near+' '+far+' '+back);
    });
  }
  cookie.addEventListener('click',()=>{
    cancelAnimationFrame(frame);
    isOpen=!isOpen;
    const text=isOpen?cookie.dataset.reset:cookie.dataset.split;
    cookie.setAttribute('aria-label',text);
    cookie.setAttribute('aria-pressed',String(isOpen));
    cookie.querySelector('.bite-hint span').textContent=text;
    if(isOpen) crunch();
    const start=position,end=Number(isOpen);
    if(reduce.matches){render(end);return;}
    if(isOpen) scatter();
    const now=performance.now(),duration=Math.max(1,Math.abs(end-start)*(isOpen?910:470));
    function tick(time){
      const t=clamp((time-now)/duration);
      const eased=isOpen ? 1-(1-t)**2 : t*t*(3-2*t);
      render(start+(end-start)*eased);
      if(t<1) frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  });
  root.querySelector('.bite-add').addEventListener('click',()=>{
    window.dispatchEvent(new CustomEvent('canela:cookie'));
  });
})();
