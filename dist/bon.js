'use strict';
(()=>{
  const ticket=window.CanelaTicket;
  const button=document.getElementById('print-ticket');
  const paper=document.querySelector('article.receipt');
  const help=document.getElementById('ticket-help');
  const error=document.getElementById('ticket-error');
  const lang=document.getElementById('ticket-language');
  function show(){
    const hash=location.hash.slice(1);
    // A demo must be explicitly requested. A broken link never looks like a genuine ticket.
    const data=hash==='demo'?{ref:'CN-DEMO',demo:true,at:Date.now(),mode:'Q',
      counts:[0,0,0,0,2,0,1],rollFlavors:[],packs:[{items:[0,0,0,0],flavors:['pistachio','pistachio','caramel','oreo']}]}:ticket.decode(hash);
    lang.hash=location.hash;
    button.hidden=paper.hidden=help.hidden=!data;
    error.hidden=!!data;
    if(!data){paper.replaceChildren();return;}
    ticket.paint(paper,ticket.make(data),true);
    document.title='Canela · '+data.ref;
  }
  button.addEventListener('click',()=>{if(!paper.hidden)window.print();});
  window.addEventListener('hashchange',show);
  show();
})();
