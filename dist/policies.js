'use strict';
(()=>{
  const reader=$('#policy-reader');
  const panels=all('[data-info]');
  const scroller=reader.querySelector('.policy-scroll');
  const historyStack=[];
  function read(key,restore){
    const page=panels.find(el=>el.dataset.info===key);
    if(!page)return;
    for(const panel of panels)panel.hidden=panel!==page;
    reader.setAttribute('aria-labelledby','title-'+key);
    if(!reader.open)reader.showModal();
    const target=restore?.focus||page.querySelector('h2');
    target.focus({preventScroll:true});
    scroller.scrollTop=restore?.top||0;
  }
  function leave(){
    const back=historyStack.pop();
    if(back)read(back.key,back);
    else reader.close();
  }
  document.addEventListener('click',e=>{
    const link=e.target.closest('a[data-policy]');
    if(!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.defaultPrevented)return;
    e.preventDefault();
    if(reader.open){
      historyStack.push({key:link.closest('[data-info]').dataset.info,focus:link,top:scroller.scrollTop});
    }
    read(link.dataset.policy);
  });
  reader.querySelector('.policy-exit').addEventListener('click',leave);
  reader.addEventListener('cancel',e=>{e.preventDefault();leave();});
  reader.addEventListener('click',e=>{if(e.target===reader)reader.close();});
  reader.addEventListener('close',()=>{
    historyStack.length=0;
    if(panels.some(el=>'#'+el.dataset.info===location.hash)){
      history.replaceState(history.state,'',location.pathname+location.search);
    }
  });
  function deepLink(){if(!reader.open)read(location.hash.slice(1));}
  window.addEventListener('hashchange',deepLink);
  deepLink();
})();
