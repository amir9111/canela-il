(() => {
  'use strict';

  const arabic = document.documentElement.lang.startsWith('ar');
  const t = (he, ar) => arabic ? ar : he;
  const films = ['cinnamon', 'cookie', 'churros'];
  const icon = paths => '<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">' + paths + '</svg>';
  const closeIcon = icon('<path d="M6 6l12 12M6 18 18 6"/>');
  const playIcon = icon('<path fill="currentColor" d="M7 5v14l12-7z"/>');
  const bagIcon = icon('<path d="M4.8 7.6h14.4l1.2 12.2c.1.9-.4 1.4-1.4 1.4H5c-1 0-1.5-.5-1.4-1.4zM8.5 10V6a3.5 3.5 0 1 1 7 0v4"/>');
  const igIcon = icon('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.1"/><circle cx="17.6" cy="6.5" r="1.1" fill="currentColor" stroke="none"/>');
  const waIcon = icon('<path d="M4 16.7a9.4 9.4 0 1 1 3.5 3.4L2.7 21.4z"/><path stroke="none" fill="currentColor" d="M8.6 6.9c.3-.2.9-.2 1.2.4l1 2.1c.2.4 0 .7-.3 1l-.7.9a8 8 0 0 0 3.7 3.1l1-1.3c.2-.3.5-.4.9-.2l2.1 1c.4.2.4.5.3 1-.2 1.5-1.6 2.3-3 2.1-3.5-.5-7.3-4-7.9-7.2-.2-1.4.6-2.5 1.7-2.9z"/>');

  function inquiry(name, variant) {
    const item = name + ' (' + variant.label + ')';
    return t(
      'היי קנלה, אפשר להזמין היום ' + item + '?',
      'مرحبا كانيلا، ممكن أطلب ' + item + ' اليوم؟'
    );
  }

  function buildDialog() {
    const dialog = document.createElement('dialog');
    dialog.id = 'canela-product';
    dialog.dir = 'rtl';
    dialog.setAttribute('aria-labelledby', 'cp-name');
    dialog.setAttribute('aria-describedby', 'cp-taste cp-price');
    dialog.innerHTML = `
      <div class="cp-scroll">
        <div class="cp-photo">
          <img width="621" height="621" alt="">
          <button type="button" class="cp-close" autofocus aria-label="${t('סגירה','إغلاق')}">${closeIcon}</button>
          <button type="button" class="cp-play" hidden aria-haspopup="dialog">${playIcon}${t('לסרטון קצר','شوفوا الفيديو')}</button>
        </div>
        <div class="cp-copy">
          <h2 id="cp-name"></h2>
          <p id="cp-taste"></p>
          <div class="cp-options" role="group" aria-label="${t('אפשרויות ומחירים','الخيارات والأسعار')}"></div>
          <p id="cp-price">${t('התמונה להמחשה בלבד. הזמינות באישור קנלה.', 'الصورة للتوضيح فقط. كانيلا بتأكّد التوفّر.')}</p>
          <div class="cp-links">
            <a class="cp-question" target="_blank" rel="noopener noreferrer">${waIcon}${t('שאלה על המאפה','اسألونا عن هالصنف')}</a>
            <a class="cp-post" target="_blank" rel="noopener noreferrer" hidden>${igIcon}${t('באינסטגרם','على إنستغرام')}</a>
          </div>
        </div>
      </div>
      <div class="cp-actions">
        <div class="cp-count" role="group" aria-label="${t('כמות להוספה','الكمّية للإضافة')}">
          <button type="button" class="cp-plus" aria-label="${t('הגדלת הכמות','زيادة الكمّية')}">${icon('<path d="M5 12h14M12 5v14"/>')}</button>
          <output aria-live="polite" aria-atomic="true">1</output>
          <button type="button" class="cp-minus" aria-label="${t('הקטנת הכמות','تقليل الكمّية')}">${icon('<path d="M5 12h14"/>')}</button>
        </div>
        <button type="button" class="cp-add">${bagIcon}<span></span><bdi dir="ltr" aria-live="polite" aria-atomic="true"></bdi></button>
      </div>`;
    document.body.append(dialog);

    const get = selector => dialog.querySelector(selector);
    const plus = get('.cp-plus'), minus = get('.cp-minus'), add = get('.cp-add');
    const film = get('.cp-play'), post = get('.cp-post');
    const options = get('.cp-options');
    const prices = window.CanelaPrices;
    let index = 0, quantity = 1, variant;

    function setOptions(name) {
      const choices = prices.options(index);
      const active = window.canelaSelected(index);
      variant = choices.find(choice => choice.id === active) || choices[0];
      const select = choice => {
        variant = choice;
        get('.cp-question').href = 'https://wa.me/972545222945?text=' + encodeURIComponent(inquiry(name, choice));
      };
      select(variant);
      options.replaceChildren(...choices.map(choice => {
        const row = document.createElement(choices.length > 1 ? 'label' : 'div');
        row.className = 'cp-option';
        if (choices.length > 1) {
          const radio = document.createElement('input');
          radio.type = 'radio';
          radio.name = 'cp-variant';
          radio.value = choice.id;
          radio.checked = choice === variant;
          radio.addEventListener('change', () => {
            select(choice);
            update(quantity);
          });
          row.append(radio);
        }
        const label = document.createElement('span');
        label.textContent = choice.label;
        const amount = document.createElement('bdi');
        amount.dir = 'ltr';
        amount.textContent = prices.money(choice.price);
        row.append(label, amount);
        return row;
      }));
    }

    function capacity() {
      const count = Math.trunc(Number(window.canelaInCart?.(index, variant.id)) || 0);
      return Math.max(0, 99 - Math.max(0, count));
    }

    function update(requested) {
      const limit = capacity();
      quantity = Math.min(limit, Math.max(1, requested));
      get('output').textContent = String(quantity);
      plus.disabled = quantity >= limit;
      minus.disabled = quantity <= 1;
      add.disabled = !quantity;
      get('.cp-add span').textContent = !quantity ? t('כבר יש 99 בסל','في 99 بالسلّة') : t('הוספה לסל','أضف للسلّة');
      get('.cp-add bdi').textContent = quantity ? prices.money(variant.price * quantity) : '';
    }

    get('.cp-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
    // Close synchronously. The same click then reaches the story player's document listener.
    film.addEventListener('click', () => dialog.close());
    plus.addEventListener('click', () => update(quantity + 1));
    minus.addEventListener('click', () => update(quantity - 1));
    window.addEventListener('storage', () => { if (dialog.open) update(quantity); });
    add.addEventListener('click', () => {
      if (!dialog.open || !quantity) return;
      if (quantity > capacity()) {
        update(quantity);
        return;
      }
      const detail = {index, quantity, variant: variant.id};
      dialog.close();
      window.dispatchEvent(new CustomEvent('canela:details-add', {detail}));
    });

    return i => {
      if (dialog.open) return;
      const product = document.querySelectorAll('article.goodie')[i];
      const name = document.querySelector('.add-slot[data-slot="' + i + '"]')?.dataset.name;
      if (!product || !name) return;
      index = i;
      dialog.dataset.product = String(index);
      get('.cp-photo img').src = '/images/item-' + index + '.webp';
      get('#cp-name').textContent = name;
      get('#cp-taste').textContent = product.querySelector('[data-long]')?.dataset.long || '';
      setOptions(name);
      post.hidden = !product.dataset.post;
      if (!post.hidden) post.href = product.dataset.post;
      else post.removeAttribute('href');
      film.hidden = !films[index];
      if (!film.hidden) film.dataset.films = films[index];
      else delete film.dataset.films;
      update(1);
      dialog.showModal();
      get('.cp-scroll').scrollTop = 0;
    };
  }

  let openProduct;
  document.addEventListener('click', event => {
    const trigger = event.target.closest('button[data-detail]');
    if (!trigger || trigger.disabled || !/^[0-3]$/.test(trigger.dataset.detail)) return;
    event.preventDefault();
    if (trigger.dataset.detail === '0') { window.openMenuRolls(); return; }
    if (!openProduct) openProduct = buildDialog();
    openProduct(Number(trigger.dataset.detail));
  });
})();
