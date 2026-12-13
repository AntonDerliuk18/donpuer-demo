/* ================= Вітрина Don Puer: збирає калькулятор, сомельє, піднос і живі СМС =================
   Концепти (js/calc.js і js/chat.js) не змінено по суті: тут лише перемикачі, спільний стан і зв’язки між модулями. */
(() => {
  'use strict';
  const { CONCEPTS: CALC, makeEngine, FX, SVG_DEFS, TEAS, VESSELS } = window.DPCalc;
  const CH = window.DPChat;
  const { byId, fmtPrice, LOGO, NUDGES, SHOP, tactile, h, esc } = CH;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k) {
      try {
        return localStorage.getItem(k);
      } catch (_) {
        return null;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, v);
      } catch (_) {}
    },
  };
  /* ?calc= і ?chat= приймають 1..N, де N = кількість концептів (класичні 1–3 + нативні 4–6) */
  const idxOf = (max) => (v) => {
    const n = parseInt(v, 10);
    return n >= 1 && n <= max ? n - 1 : null;
  };
  const idx = idxOf(CALC.length),
    idxChat = idxOf(CH.CONCEPTS.length);
  const qs = new URLSearchParams(location.search);
  let calcIdx = idx(qs.get('calc')) ?? idx(store.get('dp-calc-style')) ?? 0;
  let chatIdx = idxChat(qs.get('chat')) ?? idxChat(store.get('dp-chat-style')) ?? 0;

  /* один «мозок» сомельє на всі три стилі: піднос і контекст спільні */
  const B = CH.makeBrain();
  B.ctx = { kind: 'shu', method: 'gongfu', vessel: 'g150' };

  /* ================= Калькулятор ================= */
  document.body.insertAdjacentHTML('afterbegin', SVG_DEFS);
  const calcHost = $('.calc-host');
  const calcs = CALC.map(() => null);
  const shared = { tea: 'shu', vessel: 'g150', strength: 'classic' };
  let lastMethod = 'gongfu',
    lastVessel = 'g150',
    lastTeaSeen = '',
    teaSwaps = 0;

  function mountCalc(i) {
    if (calcs[i]) return calcs[i];
    const sec = document.createElement('section');
    sec.className = `cx c${i + 1}${CALC[i].native ? ' dp-native' : ''}`;
    sec.setAttribute('aria-label', `Калькулятор, стиль ${i + 1}: ${CALC[i].name}`);
    calcHost.appendChild(sec);
    const E = makeEngine();
    CALC[i].mount(sec, E);
    calcs[i] = { E, sec };
    let was = false;
    const watch = () => {
      if (E.tm.running && !was && i === calcIdx) onTimerStart(E);
      was = E.tm.running;
    };
    E.on('render', () => {
      if (i === calcIdx) onCalcRender(E);
      watch();
    });
    E.on('tick', watch);
    E.apply(shared);
    return calcs[i];
  }
  function onCalcRender(E) {
    const st = E.st;
    Object.assign(shared, { tea: st.tea, vessel: st.vessel, strength: st.strength });
    calcHost.dataset.method = st.method;
    $$('.method__opt').forEach((b) =>
      b.setAttribute('aria-checked', String(b.dataset.method === st.method)),
    );
    B.ctx = { kind: st.tea, method: st.method, vessel: st.vessel };
    if (st.method !== lastMethod) {
      lastMethod = st.method;
      renderWare();
      NUDGES.method && nudges.page('method');
    }
    if (st.vessel !== lastVessel) {
      lastVessel = st.vessel;
      markWare();
    }
    // довго перебирає чаї: після 3-ї зміни сорту одна тиха підказка біля кнопки чату
    if (st.tea !== lastTeaSeen) {
      if (lastTeaSeen) teaSwaps++;
      lastTeaSeen = st.tea;
      const sec = activeChat();
      if (teaSwaps === 3 && sec && sec.classList.contains('is-closed')) nudges.page('browse');
    }
  }
  function onTimerStart() {
    nudges.page('timer');
  }
  function goCalc(i, save = true) {
    calcIdx = i;
    const cur = mountCalc(i);
    calcs.forEach((c, k) => {
      if (!c) return;
      if (k !== i && c.E.tm.running) {
        c.E.stop();
        c.E.emit('tick');
      }
      c.sec.classList.toggle('is-on', k === i);
    });
    FX.setActive(i);
    cur.E.apply(shared);
    onCalcRender(cur.E);
    if (save) {
      store.set('dp-calc-style', String(i + 1));
      syncUrl();
    }
    syncStudio();
  }
  $$('.method__opt').forEach((b) =>
    b.addEventListener('click', () => {
      tactile(b);
      calcs[calcIdx].E.setMethod(b.dataset.method);
    }),
  );
  const why = $('.method__why'),
    diff = $('#method-diff');
  why.addEventListener('click', () => {
    const open = why.getAttribute('aria-expanded') !== 'true';
    why.setAttribute('aria-expanded', String(open));
    diff.hidden = !open;
  });

  /* ================= Посуд під ваш спосіб ================= */
  const WARE = {
    gongfu: [
      [
        'gaiwan',
        'Скло 120 мл: видно, як розкривається лист і темніє настій, тож легко влучити в час.',
      ],
      ['tipod', 'Колба з кнопкою на 500 мл: короткі проливи без гайвані, для офісу й компанії.'],
      ['dilun', 'Тонка порцелянова піала на 80 мл, саме на один пролив.'],
      ['xishi', 'Ісинська глина тримає жар: шу і темні улуни стають щільнішими й солодшими.'],
    ],
    infusion: [
      ['tipod', 'Залили, почекали, натиснули кнопку: лист не перестоює, чай не гірчить.'],
      ['tp757', 'Великий тіпод на 700 мл: настоювання на всю родину чи офіс за раз.'],
      ['mugclay', 'Глиняна чашка з ситечком і кришкою: заварили, вийняли лист і п’єте.'],
      ['thermos', 'Термос на літр із ситечком: лист виймаєте вчасно, і чай не перестоює в дорозі.'],
    ],
  };
  const VESSEL_WARE = {
    g120: 'gaiwan',
    g150: 'gaiwan',
    t200: 'xishi',
    t300: 'xishi',
    c350: 'mugclay',
    p500: 'tipod',
    f500: 'thermos',
  };
  const wareGrid = $('[data-ware-grid]'),
    wareSub = $('[data-ware-sub]');
  const imgErr = "this.onerror=null;this.style.opacity='0'";
  function renderWare() {
    const m = lastMethod;
    wareSub.textContent =
      m === 'gongfu'
        ? 'Для проливу: гайвань, тіпод, піала й ісинський чайник.'
        : 'Для настоювання: тіпод, великий заварник, чашка з ситечком і термос.';
    wareGrid.innerHTML = WARE[m]
      .map(([id, why], i) => {
        const p = byId(id),
          on = B.inTray(id);
        return `<article class="wcard" data-ware="${id}" style="--i:${i}">
        <a class="wcard__img" href="${p.href}" target="_blank" rel="noopener"
          aria-label="${esc(p.short)} на donpuer.com"
          ><img src="${p.src}" alt="${esc(p.short)}" loading="lazy" width="360" height="360"
            onerror="${imgErr}"><span class="wcard__tag" hidden>Під ваш посуд</span></a>
        <div class="wcard__body">
          <span class="wcard__k">В наявності</span>
          <a class="wcard__n" href="${p.href}" target="_blank" rel="noopener">${esc(p.name)}</a>
          <p class="wcard__why">${esc(why)}</p>
          <b class="wcard__price">${fmtPrice(p.price)}</b>
          <div class="wcard__btns">
            <button type="button" class="wcard__add${on ? ' is-in' : ''}" data-wtray="${id}"
              aria-pressed="${on}">${on ? 'У підносі ✓' : 'У піднос'}</button>
            <a class="wcard__site" href="${p.href}" target="_blank" rel="noopener">На сайті ↗</a>
          </div>
        </div>
      </article>`;
      })
      .join('');
    markWare();
  }
  function markWare() {
    const id = VESSEL_WARE[lastVessel];
    $$('.wcard', wareGrid).forEach((c) => {
      const on = c.dataset.ware === id;
      c.classList.toggle('is-match', on);
      $('.wcard__tag', c).hidden = !on;
    });
  }
  wareGrid.addEventListener('click', (e) => {
    const b = e.target.closest('[data-wtray]');
    if (!b) return;
    tactile(b);
    B.toggleTray(b.dataset.wtray);
  });

  /* ================= Піднос у шапці ================= */
  const traySum = $('[data-tray-sum]'),
    trayN = $('[data-tray-n]'),
    trayBtn = $('[data-header-tray]');
  let trayCount = 0;
  B.onTray(() => {
    const n = B.S.tray.length;
    traySum.textContent = fmtPrice(B.trayTotal());
    trayN.textContent = n;
    trayN.hidden = !n;
    trayBtn.setAttribute(
      'aria-label',
      `Мій чайний піднос: ${n} позицій, ${fmtPrice(B.trayTotal())}`,
    );
    if (!RM) {
      trayBtn.classList.remove('is-bump');
      void trayBtn.offsetWidth;
      trayBtn.classList.add('is-bump');
    }
    $$('[data-wtray]', wareGrid).forEach((b) => {
      const on = B.inTray(b.dataset.wtray);
      b.classList.toggle('is-in', on);
      b.setAttribute('aria-pressed', String(on));
      b.textContent = on ? 'У підносі ✓' : 'У піднос';
    });
    if (n > trayCount) nudges.page('tray');
    trayCount = n;
  });
  trayBtn.addEventListener('click', () => {
    const sec = activeChat();
    if (!sec) return;
    nudges.hide();
    sec.classList.remove('is-closed');
    setTimeout(() => {
      const t = $('[data-open-tray]', sec);
      t && t.click();
    }, 120);
  });

  /* ================= AI Чайний Сомельє ================= */
  const stage = $('.stage'),
    chatHost = $('.host', stage);
  const chats = CH.CONCEPTS.map(() => null);
  const mq = matchMedia('(max-width: 640px)');
  const activeChat = () => chats[chatIdx];
  function setView() {
    stage.dataset.view = mq.matches ? 'mob' : 'desk';
    syncLock();
  }
  function syncLock() {
    const sec = activeChat();
    document.documentElement.classList.toggle(
      'chat-lock',
      !!sec && stage.dataset.view === 'mob' && !sec.classList.contains('is-closed'),
    );
  }
  function mountChat(i) {
    if (chats[i]) return chats[i];
    const sec = document.createElement('section');
    sec.className = `sx s${i + 1}${CH.CONCEPTS[i].native ? ' dp-native' : ''}`;
    sec.setAttribute('aria-label', `AI Чайний Сомельє, стиль ${i + 1}: ${CH.CONCEPTS[i].name}`);
    chatHost.appendChild(sec);
    CH.CONCEPTS[i].mount(sec, B);
    sec.classList.add('is-closed');
    sec.appendChild(
      h(`
        <button type="button" class="nd-fab" data-nd-open aria-label="Відкрити чат із чайним майстром"
          ><span>${LOGO}</span><em aria-hidden="true"></em></button>`),
    );
    new MutationObserver(syncLock).observe(sec, { attributes: true, attributeFilter: ['class'] });
    chats[i] = sec;
    return sec;
  }
  function goChat(i, save = true, open) {
    const prev = activeChat();
    const wasOpen = open ?? (prev ? !prev.classList.contains('is-closed') : false);
    chatIdx = i;
    const sec = mountChat(i);
    chats.forEach((c, k) => {
      if (c) c.classList.toggle('is-on', k === i);
    });
    chatHost.dataset.c = String(i + 1);
    sec.classList.toggle('is-closed', !wasOpen);
    if (typeof nudges !== 'undefined') nudges.hide();
    if (save) {
      store.set('dp-chat-style', String(i + 1));
      syncUrl();
    }
    syncStudio();
    syncLock();
  }
  chatHost.addEventListener('click', (e) => {
    const f = e.target.closest('[data-nd-open]');
    if (!f) return;
    nudges.hide();
    f.closest('.sx').classList.remove('is-closed');
    tactile(f);
  });
  /* drawer «Записника» на десктопі не залазить під панель студії */
  const studio = $('#studio');
  let topRaf = 0;
  const fitTop = () => {
    topRaf = 0;
    const b = Math.max(0, studio.getBoundingClientRect().bottom);
    chatHost.style.setProperty(
      'top',
      chatHost.dataset.c === '3' && stage.dataset.view === 'desk' ? b + 'px' : '',
    );
  };
  addEventListener(
    'scroll',
    () => {
      if (!topRaf) topRaf = requestAnimationFrame(fitTop);
    },
    { passive: true },
  );
  addEventListener('resize', () => {
    if (!topRaf) topRaf = requestAnimationFrame(fitTop);
  });

  /* ================= Живі СМС ================= */
  const nudges = CH.makeNudges({ getRoot: activeChat });
  const teaName = () => (TEAS[B.ctx.kind] ? TEAS[B.ctx.kind].label : 'чай');
  NUDGES.timer = () => {
    const E = calcs[calcIdx] && calcs[calcIdx].E;
    const v = VESSELS[B.ctx.vessel];
    if (B.ctx.method === 'infusion') {
      const min = E ? Math.round(E.calc().times[E.st.idx] / 60) : 5;
      return {
        go: 'ctx:timer',
        label: 'Що робити, поки настоюється?',
        text: `${teaName()} настоюється ${v.in}. Через ${min} хв вийміть лист, і чай не гірчитиме. Підказати, як зробити другий настій смачним?`,
        short: `Через ${min} хв вийміть лист. Як зробити другий настій?`,
      };
    }
    return {
      go: 'ctx:timer',
      label: 'Що робити між проливами?',
      text: `${teaName()} у ${v.word === 'гайвань' ? 'гайвані' : 'чайнику'}: пролив пішов. Підказати, як злити настій без гіркоти і який пролив буде найсмачнішим?`,
      short: 'Пролив пішов. Як злити без гіркоти?',
    };
  };
  NUDGES.browse = () => {
    const E = calcs[calcIdx] && calcs[calcIdx].E;
    const v = E ? VESSELS[E.st.vessel].label : '';
    return {
      go: `calcask:${B.ctx.kind}|${v}|${teaName()}`,
      label: `Допоможіть обрати: ${teaName()}, ${v.toLowerCase()}`,
      text: `Бачу, ви порівнюєте сорти. Підкажу, який чай під ваш настрій, і як заварити ${teaName().toLowerCase()} без гіркоти.`,
      short: 'Порівнюєте сорти? Підкажу, з чого почати.',
    };
  };
  NUDGES.method = () =>
    B.ctx.method === 'infusion'
      ? {
          go: 'ctx:method',
          label: 'Підкажіть посуд для настоювання',
          text: 'Перейшли на настоювання? Підкажу, що краще заварювати в чашці, а що в тіподі чи термосі, і скільки класти листа.',
          short: 'Настоювання: чашка, тіпод чи термос?',
        }
      : {
          go: 'ctx:method',
          label: 'Підкажіть посуд для проливів',
          text: 'Гунфу-ча дає 5–7 проливів з однієї заварки. Показати, з якою гайванню чи чайником почати?',
          short: 'Гунфу-ча: з якою гайванню почати?',
        };
  NUDGES.tray = () => {
    const sum = B.trayTotal();
    if (!sum) return null;
    const hint = B.trayHint(),
      extra = typeof hint === 'string' ? '' : hint.text;
    if (SHOP.freeShip && sum < SHOP.freeShip) {
      const left = SHOP.freeShip - sum;
      return {
        go: 'ctx:tray',
        label: 'Що додати до безкоштовної доставки?',
        text: `У підносі ${fmtPrice(sum)}. До безкоштовної доставки бракує ${fmtPrice(left)}. Показати хіти до ${fmtPrice(Math.max(300, left))}?`,
        short: `До безкоштовної доставки ${fmtPrice(left)}. Що додати?`,
      };
    }
    return {
      go: 'ctx:tray',
      label: 'Що ще додати в піднос?',
      text: `У підносі ${fmtPrice(sum)}. ${extra || 'Піднос зібрано: є і чай, і посуд. Підказати, як оформити без комісії?'}`,
      short: `Піднос ${fmtPrice(sum)}. ${extra ? 'Чого бракує?' : 'Оформити без комісії?'}`,
    };
  };
  const TEST_ORDER = ['timer', 'method', 'tray'];
  let testI = 0;
  $('[data-sms-test]').addEventListener('click', (e) => {
    tactile(e.currentTarget);
    const sec = activeChat();
    if (sec) sec.classList.add('is-closed');
    let key = TEST_ORDER[testI % TEST_ORDER.length];
    if (key === 'tray' && !B.trayTotal()) B.addTray([VESSEL_WARE[lastVessel] || 'gaiwan']);
    testI++;
    studioEl.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    nudges.test(key, 650);
  });
  $('[data-sms-reset]').addEventListener('click', (e) => {
    const b = e.currentTarget;
    tactile(b);
    nudges.reset();
    testI = 0;
    b.textContent = 'Скинуто ✓';
    setTimeout(() => {
      b.textContent = 'Скинути СМС';
    }, 1600);
  });

  /* ================= Рецепт із чату → калькулятор ================= */
  const KIND_TEA = {
    shu: 'shu',
    shen: 'shen',
    oolong: 'oolong',
    red: 'red',
    green: 'green',
    white: 'green',
    bound: 'green',
    smola: 'shu',
  };
  document.addEventListener('dp:calc', (e) => {
    const { kind, method, ware, strength } = e.detail || {};
    const tea = KIND_TEA[kind] || 'shu';
    const inf = method === 'infusion' || kind === 'smola' || kind === 'bound';
    let vessel;
    if (inf)
      vessel = ware === 'thermos' ? 'f500' : ware === 'tipod' || ware === 'tp757' ? 'p500' : 'c350';
    else
      vessel =
        {
          gaiwan: 'g120',
          xishi: 't200',
          hanwahu: 'g150',
          travelgw: 'g150',
          tipod: 'p500',
          tp757: 'p500',
          mugclay: 'c350',
          thermos: 'f500',
        }[ware] || 'g150';
    const c = mountCalc(calcIdx);
    c.E.apply(strength ? { tea, vessel, strength } : { tea, vessel });
    if (stage.dataset.view === 'mob') {
      const sec = activeChat();
      if (sec) sec.classList.add('is-closed');
    }
    calcHost.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
    calcHost.classList.remove('is-flash');
    void calcHost.offsetWidth;
    calcHost.classList.add('is-flash');
    setTimeout(() => calcHost.classList.remove('is-flash'), 1300);
    if (stage.dataset.view === 'desk' && e.detail.root)
      CH.toast(
        e.detail.root,
        `Рецепт виставлено: ${TEAS[tea].label}, ${VESSELS[vessel].label.toLowerCase()}.`,
      );
  });

  /* калькулятор → чат: відкриваємо активного сомельє, питання ставить сам чат (js/chat.js) */
  document.addEventListener('dp:ask-sommelier', () => {
    const sec = activeChat();
    if (!sec) return;
    nudges.hide();
    sec.classList.remove('is-closed');
    if (stage.dataset.view === 'mob') return;
    const r = sec.getBoundingClientRect();
    if (r.top > innerHeight || r.bottom < 0)
      sec.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'nearest' });
  });

  /* ================= Панель студії ================= */
  const studioEl = $('#studio'),
    toggle = $('.studio__toggle', studioEl);
  function syncStudio() {
    $$('[data-calc-c]', studioEl).forEach((b) =>
      b.setAttribute('aria-pressed', String(Number(b.dataset.calcC) === calcIdx)),
    );
    $$('[data-chat-c]', studioEl).forEach((b) =>
      b.setAttribute('aria-pressed', String(Number(b.dataset.chatC) === chatIdx)),
    );
    $('[data-style-label]', studioEl).textContent = `${calcIdx + 1} / ${chatIdx + 1}`;
    fitTop();
  }
  function syncUrl() {
    const u = new URL(location.href);
    u.searchParams.set('calc', String(calcIdx + 1));
    u.searchParams.set('chat', String(chatIdx + 1));
    history.replaceState(null, '', u.pathname + u.search + u.hash);
  }
  studioEl.addEventListener('click', (e) => {
    const c = e.target.closest('[data-calc-c]');
    if (c) {
      tactile(c);
      goCalc(Number(c.dataset.calcC));
    }
    const s = e.target.closest('[data-chat-c]');
    if (s) {
      tactile(s);
      goChat(Number(s.dataset.chatC));
    }
    if ((c || s) && studioEl.classList.contains('is-open'))
      setTimeout(() => {
        studioEl.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }, 180);
  });
  toggle.addEventListener('click', () => {
    const open = !studioEl.classList.contains('is-open');
    studioEl.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', (e) => {
    if (studioEl.classList.contains('is-open') && !studioEl.contains(e.target)) {
      studioEl.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });

  /* ================= Шапка і футер ================= */
  const burger = $('.dp-burger'),
    menu = $('#dp-menu');
  burger.addEventListener('click', () => {
    const open = menu.hidden;
    menu.hidden = !open;
    burger.setAttribute('aria-expanded', String(open));
  });
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) {
      menu.hidden = true;
      burger.setAttribute('aria-expanded', 'false');
    }
  });
  const days = $$('.dp-days span');
  const d = (new Date().getDay() + 6) % 7;
  if (days[d]) days[d].classList.add('is-today');

  /* ================= Старт ================= */
  setView();
  mq.addEventListener('change', () => {
    setView();
    fitTop();
  });
  goCalc(calcIdx, false);
  renderWare();
  goChat(chatIdx, false, !mq.matches && innerWidth >= 1280);
  syncUrl();
  B.onTray(() => {});
  traySum.textContent = fmtPrice(0);
})();
