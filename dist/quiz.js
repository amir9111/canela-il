(() => {
  'use strict';
  const ar = document.documentElement.lang.startsWith('ar');
  const t = (he, arabic) => ar ? arabic : he;
  const names = [
    t('סינמון רולס', 'سينامون رولز'),
    t('עוגיות קראמבל', 'كرامبل كوكيز'),
    t('צ׳ורוס', 'تشوروس'),
    t('בורקס טורקי', 'بوريك تركي')
  ];
  const questions = [
    {
      title: t('מה מתחשק לכם עכשיו?', 'شو عبالكم هلّق؟'),
      answers: [
        [t('קינמון חם ומתוק', 'قرفة وسكّر'), 0],
        [t('שוקולד נמס', 'شوكولاتة سايحة'), 1],
        [t('בורקס זהוב עם חמוצים', 'بوريك دهبي مع مخلّلات'), 3]
      ]
    },
    {
      title: t('איזה ביס אתם אוהבים?', 'أيّ لقمة بتحبّوا؟'),
      answers: [
        [t('רך ואוורירי', 'طريّة وهشّة'), 0],
        [t('פריך עם לב רך', 'مقرمشة من برّا وطريّة من جوّا'), 1],
        [t('קראנצ׳י, עם טבילה', 'مقرمشة ومعها تغميسة'), 2]
      ]
    },
    {
      title: t('כמה בא לכם לגוון?', 'قدّيش بتحبّوا تنوّعوا؟'),
      answers: [
        [t('רק הטעם האהוב', 'بس النكهة المفضّلة')],
        [t('שני טעמים, חצי־חצי', 'نكهتين، نصّ نصّ')],
        [t('לטעום שלושה סוגים', 'نجرب تلات أصناف')]
      ]
    }
  ];

  // Each ordered trio pairs a flavour (row) with a texture (column).
  const pairings = [
    [[0, 2, 1], [0, 1, 2], [2, 0, 1]],
    [[1, 0, 2], [1, 2, 0], [2, 1, 0]],
    [[3, 0, 1], [3, 1, 0], [3, 2, 1]]
  ];
  function match(flavour, texture, variety) {
    const [a, b, c] = pairings[flavour][texture];
    return [a, a, variety ? b : a, [a, b, c][variety]];
  }

  let dialog, step, picks, origin;
  function node(tag, cls, value) {
    const el = document.createElement(tag);
    if (cls) el.className = 'ctq-' + cls;
    if (value !== undefined) el.textContent = value;
    return el;
  }
  function button(cls, text, handler) {
    const b = node('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', handler);
    return b;
  }
  function pastry(i) {
    const img = node('img', 'piece');
    img.src = '/images/cut-' + i + '.webp';
    img.alt = '';
    img.width = img.height = 80;
    return img;
  }
  function option(label, index, product) {
    const b = button('answer', '', () => {
      picks[step] = index;
      step++;
      paint();
    });
    const preview = node('span', 'sample');
    preview.setAttribute('aria-hidden', 'true');
    if (step === 2) {
      const mix = match(picks[0], picks[1], index);
      preview.classList.add('ctq-mini');
      mix.forEach(i => preview.append(pastry(i)));
    } else {
      preview.append(pastry(product));
    }
    const badge = node('span', 'mark', picks[step] === index ? '✓' : '');
    badge.setAttribute('aria-hidden', 'true');
    if (picks[step] === index) {
      b.classList.add('ctq-selected');
      b.setAttribute('aria-current', 'true');
    }
    b.append(preview, node('span', 'choice', label), badge);
    return b;
  }
  function result(body) {
    const items = match(...picks);
    const grid = node('div', 'tray');
    grid.setAttribute('aria-hidden', 'true');
    items.forEach((id, i) => {
      const img = pastry(id);
      img.style.setProperty('--delay', (i * 72) + 'ms');
      grid.append(img);
    });
    const list = node('ul', 'list');
    for (const id of new Set(items)) {
      const count = items.filter(i => i === id).length;
      const li = node('li');
      const qty = node('b', '', '× ' + count);
      qty.dir = 'ltr';
      li.append(node('span', '', names[id]), qty);
      list.append(li);
    }
    const confirm = button('continue', t('למארז שלי', 'شوفوا البوكس'), () => {
      dialog.close();
      window.dispatchEvent(new CustomEvent('canela:mix', {detail: items.slice()}));
    });
    body.append(grid, list,
      node('p', 'hint', t('אפשר לשנות את הבחירה במארז. ההרכב כפוף לאישור קנלה.', 'فيكم تغيّروا الأصناف بالبوكس. التشكيلة بدها تأكيد من كانيلا.')),
      confirm
    );
  }
  function paint() {
    const final = step === questions.length;
    const back = button('back', t('חזרה', 'رجوع'), () => {step--; paint();});
    back.disabled = step === 0;
    const close = button('close', '', () => dialog.close());
    close.setAttribute('aria-label', t('סגירה', 'إغلاق'));
    const bar = node('div', 'bar');
    const brand = node('img', 'brand');
    brand.src = '/canela.svg';
    brand.alt = 'Canela';
    bar.append(back, brand, close);
    const progress = node('div', 'progress');
    progress.setAttribute('aria-hidden', 'true');
    for (let i=0; i<3; i++) progress.append(node('i', i<=step ? 'lit' : 'dim'));
    const body = node('div', 'body');
    const info = final ? t('ארבעה מאפים לבחירתכם', 'أربع قطع على ذوقكم') :
      t('שאלה ' + (step+1) + ' מתוך 3', 'السؤال ' + (step+1) + ' من 3');
    const title = node('h2', 'title', final ? t('המארז שמתאים לכם', 'البوكس اللي بناسبكم') : questions[step].title);
    title.id = 'canela-quiz-heading';
    title.tabIndex = -1;
    const part = node('p', 'step', info);
    part.id = 'canela-quiz-step';
    title.setAttribute('aria-describedby',part.id);
    body.append(progress, part, title);
    if (final) {
      result(body);
    } else {
      const group = node('div', 'answers');
      group.setAttribute('role','group');
      group.setAttribute('aria-labelledby',title.id);
      questions[step].answers.forEach(([label, product], i) => group.append(option(label,i,product)));
      body.append(group);
    }
    if (step) body.append(button('reset', t('להתחיל מחדש', 'نبلّش من أوّل وجديد'), restart));
    dialog.replaceChildren(bar, body);
    dialog.scrollTop = 0;
    if (dialog.open) title.focus({preventScroll:true});
  }
  function restart() {
    step = 0;
    picks = [];
    paint();
  }
  window.openTasteQuiz = () => {
    if (dialog?.open) return;
    if (!dialog) {
      dialog = node('dialog');
      dialog.id = 'canela-quiz';
      dialog.dir = 'rtl';
      dialog.setAttribute('aria-labelledby', 'canela-quiz-heading');
      dialog.addEventListener('click', e => {
        if (e.target !== dialog) return;
        const r = dialog.getBoundingClientRect();
        if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dialog.close();
      });
      dialog.addEventListener('close', () => {
        if (dialog.open) return;
        document.documentElement.classList.remove('ctq-lock');
        if (origin?.isConnected && !document.querySelector('dialog[open]') &&
            document.activeElement === document.body) origin.focus({preventScroll:true});
      });
      document.body.append(dialog);
    }
    origin = document.activeElement;
    restart();
    document.documentElement.classList.add('ctq-lock');
    dialog.showModal();
    dialog.querySelector('h2').focus({preventScroll:true});
  };
})();
