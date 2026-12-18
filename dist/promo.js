'use strict';
(()=>{
  const offer=document.getElementById('roll-offer-hero');
  const prices=window.CanelaPrices;
  if(!offer||!prices)return;
  function update(){
    const rate=prices.options(0)[0];
    const active=rate?.pieces===1 && rate.was>rate.price && typeof window.openRolls==='function';
    if(active){
      offer.querySelector('.promo-amount').textContent=prices.money(rate.price);
      offer.querySelector('del bdi').textContent=prices.money(rate.was);
    }
    offer.hidden=!active;
  }
  offer.addEventListener('click',()=>{
    update();
    if(!offer.hidden)window.openRolls();
  });
  window.addEventListener('canela:pricechange',update);
  update();
})();
