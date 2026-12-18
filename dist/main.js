'use strict';
const $ = (s) => document.querySelector(s);
const all = (s) => [...document.querySelectorAll(s)];
const ar = document.documentElement.lang === 'ar';
const header = $('header');
const navLinks = all('#nav a');
const sections = navLinks.map(link => $(link.hash));
const menuToggle = $('.hamburger');

function menu(open) {
  header.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
}
menuToggle.addEventListener('click', () => menu(!header.classList.contains('open')));
document.addEventListener('click', event => {
  if (!event.target.closest('.hamburger')) menu(false);
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) menu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    menu(false);
    menuToggle.focus();
  }
});
function navState() {
  header.classList.toggle('solid', scrollY > 34);
  let current = sections.filter(el => el.getBoundingClientRect().top <= innerHeight*.32).length - 1;
  if (scrollY+innerHeight >= document.documentElement.scrollHeight - 4) current = sections.length - 1;
  navLinks.forEach((el,i) => {
    el.classList.toggle('active', i === current);
    if (i === current) el.setAttribute('aria-current','location');
    else el.removeAttribute('aria-current');
  });
  const lang = $('.language a:not([aria-current])');
  const game = $('#challenge').getBoundingClientRect();
  const atGame = game.top <= innerHeight*.32 && game.bottom > innerHeight*.32;
  lang.hash = atGame ? 'challenge' : current >= 0 ? sections[current].id : '';
  const chosen=$('#challenge').dataset.mix;
  const query=atGame&&chosen?'?box='+chosen:'';
  if(lang.search!==query)lang.search=query;
}
navState();
window.addEventListener('scroll', navState, {passive:true});
window.addEventListener('resize', () => {navState(); if (innerWidth > 740) menu(false);});
window.addEventListener('pageshow', navState);

const reducedMotion = window.canelaMotion || matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const enter = new IntersectionObserver(changes => {
    for (const entry of changes) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in');
      enter.unobserve(entry.target);
    }
  }, {rootMargin:'0px 0px 25px 0px',threshold:0.03});
  all('.reveal').forEach(el => enter.observe(el));
  document.body.classList.add('ready');
  const dust = $('.light');
  for (let i=0; i<30; i++) {
    const flake = document.createElement('i');
    const size = 1 + Math.random()*3;
    Object.assign(flake.style, {
      width:size+'px',height:size*.8+'px',
      top:10+Math.random()*80+'%', left:Math.random()*57+'%',
      animationDuration:4+Math.random()*8+'s',
      animationDelay:-Math.random()*12+'s'
    });
    dust.append(flake);
  }
}
const slides = all('.frame');
const dots = all('.dots button');
const signed = $('.signature');
let position = 0;
function show(index) {
  const next = (index+slides.length)%slides.length;
  if (next === position) {
    window.dispatchEvent(new CustomEvent('pastry',{detail:next}));
    return;
  }
  position = next;
  dots.forEach((dot,i) => {
    dot.setAttribute('aria-pressed',String(i === next));
    slides[i].classList.toggle('shown',i === next);
  });
  $('#home .track-count b').textContent=String(next+1).padStart(2,'0');
  signed.textContent = dots[next].getAttribute('aria-label');
  $('.active-food').dataset.detail=next;
  $('.see-films').dataset.films=['cinnamon','cookie','churros',''][next];
  window.dispatchEvent(new CustomEvent("pastry",{detail:next}));
  if (!reducedMotion.matches && signed.animate) {
    signed.animate([{opacity:0,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:550});
  }
}
dots.forEach((dot,i) => dot.addEventListener('click',() => show(i)));
$('.switcher').addEventListener('keydown',event => {
  if (['ArrowLeft','ArrowRight'].includes(event.key)) {
    event.preventDefault();
    show(position+(event.key==='ArrowLeft'?-1:1));
    dots[position].focus({preventScroll:true});
  }
});
let start;
const scene = $('.scene');
scene.addEventListener('touchstart', e => {start=e.touches.length===1?e.touches[0]:null;},{passive:true});
scene.addEventListener('touchend', e => {
  if (!start) return;
  const dx = e.changedTouches[0].clientX-start.clientX;
  const dy = e.changedTouches[0].clientY-start.clientY;
  if (Math.abs(dx)>42 && Math.abs(dx)>Math.abs(dy)*1.3) show(position+(dx<0?1:-1));
  start=null;
},{passive:true});
