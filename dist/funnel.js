'use strict';
(() => {
  const lang = document.documentElement.lang;
  if (location.origin !== 'https://canela-il.pages.dev' ||
      !['/', '/he/', '/ar/'].includes(location.pathname) || !['ar', 'he'].includes(lang)) return;

  // A page can reach each stage only once. There is no cross-page identifier,
  // browser storage, order payload, user input or full referrer in these events.
  const seen = new Set();
  let active = false, pieces = null;
  function consent() {
    return !document.hidden && !document.prerendering &&
      navigator.globalPrivacyControl !== true && navigator.doNotTrack !== '1' &&
      window.canelaPrefs?.measurement?.() === true;
  }
  function record(name) {
    if (!active || !consent() || seen.has(name)) return;
    seen.add(name);
    try {
      fetch('/funnel', {
        method: 'POST', mode: 'same-origin', credentials: 'omit', referrerPolicy: 'no-referrer',
        redirect: 'error', keepalive: true, headers: {'X-Canela-Event': lang + ':' + name}
      }).catch(() => {});
    } catch {} // Measurement can never hold up checkout.
  }
  function refresh() {
    active = consent();
    pieces = active ? window.canelaCartSnapshot?.()?.pieces ?? null : null;
    if (active) record('view');
  }
  window.addEventListener('canela:storagechange', refresh);
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('canela:cart-update', e => {
    const next = e.detail?.pieces;
    if (!active || !Number.isSafeInteger(next) || next < 0) return;
    if (pieces !== null && next > pieces) record('cart_add');
    pieces = next;
  });
  window.addEventListener('canela:express', e => {
    const step = e.detail?.step;
    if ([1, 2, 3].includes(step)) record('express_' + step);
  });
  const cart = document.getElementById('basket');
  if (cart && 'MutationObserver' in window) {
    new MutationObserver(() => {
      if (cart.open && pieces > 0) record('cart_open');
    }).observe(cart, {attributes: true, attributeFilter: ['open']});
  }

  // One first order handoff per consenting page, grouped by the clicked route.
  // Sharing with friends, enquiries and testimonials are separate actions.
  const sources = [
    ['#express-send', 'wa_express'], ['.wa-quick', 'wa_cart'], ['.wa-send', 'wa_checkout'],
    ['.rp-order', 'wa_ready'], ['#repeat-direct', 'wa_repeat']
  ];
  document.addEventListener('click', e => {
    if (!active || !e.isTrusted || e.defaultPrevented || !e.target?.closest) return;
    if (e.target.closest('a[href="#menu"], #ex-menu, #menu button, #menu input, #menu label, [data-detail], #roll-offer-hero')) record('menu');
    if (e.target.closest('a[href="#reviews"], .rp-proof-toggle, .notes-gallery, .notes-choose')) record('reviews');
    const link = e.target.closest('a[href]');
    if (!link || link.hidden || seen.has('handoff') || link.origin !== 'https://wa.me' ||
        link.pathname !== '/972545222945') return;
    const source = sources.find(([selector]) => link.matches(selector));
    if (source && consent()) {
      seen.add('handoff');
      record(source[1]);
    }
  });
  refresh();
})();
