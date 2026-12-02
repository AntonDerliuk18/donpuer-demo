(() => {
  'use strict';
  const P = window.DP_PRODUCTS, TEAS = window.DP_TEAS, VESSELS = window.DP_VESSELS, STR = window.DP_STRENGTH;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const out = (k) => $(`[data-out="${k}"]`);
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => matchMedia('(max-width: 640px)').matches;
  const fmtPrice = (n) => n.toLocaleString('uk-UA').replace(/ /g, ' ') + ' грн';
  const fmtNum = (n) => String(Math.round(n * 10) / 10).replace('.', ',');
  const fmtClock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const fmtShort = (s) => (s >= 60 ? (s % 60 ? `${Math.floor(s / 60)} хв ${s % 60} с` : `${s / 60} хв`) : `${s} с`);
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (_) { /* приватний режим */ } },
  };

  const LIQUOR = { shu: '#4A1F10', shen: '#B9822F', oolong: '#A9762E', red: '#8E3418', green: '#BDB86A' };
  const DARK_LIQUOR = { shu: true, red: true };

  /* ---------- плавні зміни цифр і тексту ---------- */
  const numState = new WeakMap();
  function animateNumber(el, to) {
    const from = numState.has(el) ? numState.get(el) : to;
    numState.set(el, to);
    if (from === to || reduceMotion) { el.textContent = fmtNum(to); return; }
    const t0 = performance.now(), dur = 420;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmtNum(Math.round((from + (to - from) * e) * 2) / 2);
      if (k < 1 && numState.get(el) === to) requestAnimationFrame(step);
      else if (numState.get(el) === to) el.textContent = fmtNum(to);
    };
    requestAnimationFrame(step);
  }
  function swapText(el, text) {
    if (!el || el.textContent === text) return;
    if (reduceMotion || !el.textContent) { el.textContent = text; return; }
    el.classList.add('is-swapping');
    clearTimeout(el._swap);
    el._swap = setTimeout(() => { el.textContent = text; el.classList.remove('is-swapping'); }, 160);
  }

  /* ================= Калькулятор ================= */
  const state = { tea: 'shu', vessel: 'g150', strength: 'classic', idx: 0, done: new Set() };

  function buildControls() {
    $('[data-group="tea"]').innerHTML = Object.entries(TEAS).map(([k, t]) =>
      `<button class="chip" type="button" data-value="${k}" aria-pressed="false"><span class="chip__swatch" style="background:${LIQUOR[k]}"></span>${t.label}</button>`).join('');
    $('[data-group="vessel"]').innerHTML = Object.entries(VESSELS).map(([k, v]) =>
      `<button class="chip" type="button" data-value="${k}" aria-pressed="false">${v.label}</button>`).join('');
    $('[data-group="strength"]').innerHTML = Object.entries(STR).map(([k, s]) =>
      `<button type="button" data-value="${k}" aria-pressed="false">${s.label}</button>`).join('');
    syncControls();

    $$('[data-group]').forEach((box) => box.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-value]');
      if (!b || state[box.dataset.group] === b.dataset.value) return;
      state[box.dataset.group] = b.dataset.value;
      resetSession();
    }));
  }
  function syncControls() {
    $$('[data-group]').forEach((box) => $$('button[data-value]', box).forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.value === state[box.dataset.group]))));
  }
  function resetSession() {
    stopTimer();
    state.idx = 0; state.done.clear();
    syncControls();
    render();
  }

  function calc() {
    const t = TEAS[state.tea], v = VESSELS[state.vessel], si = STR[state.strength].i;
    const long = v.type === 'long';
    const raw = long ? t.gInf[si] * v.ml / 500 : t.g[si] * v.ml / 150;
    const grams = Math.max(1, Math.round(raw * 2) / 2);
    const times = long
      ? [t.inf, t.inf + 2, t.inf + 4].map((m) => Math.round(m * 60))
      : t.times.slice();
    return { t, v, long, grams, times };
  }

  function tipsFor(r) {
    const t = r.t, tea = state.tea;
    const rinseTwice = t.rinse.n === 2;
    if (r.long) {
      return [
        ['Беріть менше листа.', `На 350 мл досить ${fmtNum(r.grams)} г. Лист довго стоїть у воді, і повна норма для проливів зробить настій гірким і в’язким.`],
        ['Не перезаварюйте.', `Через ${fmtShort(r.times[0])} відцідіть настій або вийміть ситечко з листом. Лист, що лишився у воді, далі віддає тільки гіркоту.`],
        ['Доливайте вчасно.', 'Коли в чашці лишилась третина, долийте гарячу воду і настоюйте на 2 хвилини довше. Після 2–3 доливань лист уже віддав усе.'],
        ['Слідкуйте за водою.', `Для ${t.short} вода ${t.temp}.` + (rinseTwice ? ' Перед настоюванням двічі сполосніть лист по 5 секунд.' : tea === 'green' ? ' Окріп зварить лист, тож дайте воді охолонути.' : '')],
      ];
    }
    const vesselWord = r.v.type === 'gaiwan' ? 'гайвань' : 'чайник';
    const rinseText = rinseTwice
      ? 'Двічі залийте лист і злийте воду через 5 секунд. Вона змиває пил пресування і будить лист, пити її не потрібно.'
      : tea === 'green'
        ? 'Один раз залийте лист водою 60–80 °C і одразу, за 5 секунд, злийте. Так лист розкриється, але не звариться.'
        : 'Один раз залийте лист і злийте воду через 5 секунд. Цей пролив не для пиття, він розкриває лист.';
    const extra = {
      shu: ['Тримайте ритм.', 'Шу пробачає помилки, але найсмачніші проливи з 2-го по 4-й. Якщо смак слабшає, додавайте по 5 секунд.'],
      shen: ['Гірчить? Коротшайте.', 'Скоротіть пролив на 3–5 секунд і дайте воді охолонути. Зменшувати лист не потрібно.'],
      oolong: ['Дайте листу розкритися.', 'Скручений улун розкривається на 2–3 проливі. Підніміть кришку і вдихніть аромат, він найповніший саме тоді.'],
      red: ['Не передержуйте.', 'Червоний чай стає терпким, якщо перший пролив довший за 15 секунд. Солодкість приходить з короткими проливами.'],
      green: ['Відкривайте кришку.', 'Між проливами залишайте гайвань відкритою, щоб лист не запарився і не втратив свіжість.'],
    }[tea];
    return [
      ['Прогрійте посуд.', `Облийте ${vesselWord}, чахай і піали окропом і злийте воду. Теплий посуд не збиває температуру першого проливу.`],
      ['Промийте лист.', rinseText],
      ['Зливайте до краплі.', 'Настій, що лишився на листі, продовжує заварюватися і робить наступний пролив гірким.'],
      ['Розливайте з чахая.', 'Злийте весь пролив у чахай, а з нього по піалах. Так смак у всіх однаковий.'],
      extra,
    ];
  }

  function renderTips(r) {
    const list = out('tips');
    const html = tipsFor(r).map(([h, d]) => `<li><strong>${esc(h)}</strong> ${esc(d)}</li>`).join('');
    const mode = r.long ? 'для чашки й термоса' : r.v.type === 'gaiwan' ? 'для гайвані' : 'для чайника';
    if (list.innerHTML === html) return;
    swapText(out('tipsMode'), mode);
    if (reduceMotion || !list.innerHTML) { list.innerHTML = html; return; }
    list.classList.add('is-swapping');
    clearTimeout(list._t);
    list._t = setTimeout(() => { list.innerHTML = html; list.classList.remove('is-swapping'); }, 180);
  }

  function renderList(r) {
    const list = out('list');
    const max = Math.max(...r.times);
    const label = (i) => (r.long ? (i === 0 ? 'Н' : `+${i}`) : String(i + 1));
    const rows = $$('.infusion', list);
    if (rows.length === r.times.length && list.dataset.long === String(r.long)) {
      rows.forEach((row, i) => {
        row.querySelector('i').style.width = `${(r.times[i] / max) * 100}%`;
        swapText(row.querySelector('.infusion__t'), fmtShort(r.times[i]));
        row.querySelector('.infusion__n').textContent = state.done.has(i) ? '✓' : label(i);
        row.classList.toggle('is-done', state.done.has(i));
        row.setAttribute('aria-current', String(i === state.idx));
      });
      return;
    }
    list.dataset.long = String(r.long);
    list.innerHTML = r.times.map((sec, i) => `
      <li style="--d:${i * 40}ms"><button class="infusion" type="button" data-i="${i}" aria-current="${i === state.idx}">
        <span class="infusion__n">${label(i)}</span>
        <span class="infusion__bar"><i style="width:0%"></i></span>
        <span class="infusion__t">${fmtShort(sec)}</span>
      </button></li>`).join('');
    requestAnimationFrame(() => requestAnimationFrame(() =>
      $$('.infusion i', list).forEach((bar, i) => { bar.style.width = `${(r.times[i] / max) * 100}%`; })));
  }

  function render() {
    const r = calc();
    swapText(out('title'), `${r.t.label} ${r.v.in}`);
    swapText(out('note'), r.long
      ? `Для великого об’єму Don Puer радить настоювання: перший настій ${fmtShort(r.times[0])}, далі доливайте воду і настоюйте довше.`
      : `${r.t.note}`);
    animateNumber(out('grams'), r.grams);
    swapText(out('gramsSub'), r.long ? `норма Don Puer: ${r.t.gInf[0]}–${r.t.gInf[2]} г на 500 мл` : `норма Don Puer: ${fmtNum(r.t.g[0])}–${fmtNum(r.t.g[2])} г на 150 мл`);
    swapText(out('temp'), r.t.temp);
    swapText(out('tempSub'), r.t.tempSub);
    swapText(out('rinse'), `${r.t.rinse.n} × ${r.t.rinse.s} с`);
    swapText(out('rinseSub'), r.long ? 'сполосніть прямо в чашці' : 'воду одразу зливайте');
    swapText(out('listTitle'), r.long ? 'Настій і доливання' : `Проливи · разом ${r.t.total}`);
    renderList(r);
    renderTips(r);

    $('.timer__liquor').style.background = LIQUOR[state.tea];
    timer.total = r.times[state.idx];
    timer.left = timer.total;
    $('.timer').dataset.state = 'idle';
    paintTimer();
    renderPicks();
  }

  out('list').addEventListener('click', (e) => {
    const b = e.target.closest('.infusion');
    if (!b) return;
    stopTimer();
    state.idx = Number(b.dataset.i);
    const r = calc();
    timer.total = timer.left = r.times[state.idx];
    $('.timer').dataset.state = 'idle';
    renderList(r);
    paintTimer();
  });

  /* ---- таймер ---- */
  const timer = { total: 10, left: 10, raf: 0, end: 0, running: false };
  const toggleBtn = $('[data-action="toggle"]');
  const soundBtn = $('[data-action="sound"]');
  let soundOn = store.get('dp-sound') !== 'off';
  soundBtn.setAttribute('aria-pressed', String(soundOn));
  soundBtn.addEventListener('click', () => {
    soundOn = !soundOn;
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    store.set('dp-sound', soundOn ? 'on' : 'off');
    if (soundOn) { unlockAudio(); beep(0.05); }
  });

  function paintTimer() {
    const el = $('.timer');
    const frac = timer.total ? Math.min(1, 1 - timer.left / timer.total) : 0;
    $('.timer__progress').style.strokeDashoffset = String(1000 * (1 - frac));
    $('.timer__knob').setAttribute('transform', `rotate(${frac * 360} 100 100)`);
    $('.timer__liquor').style.transform = `translateY(${100 - frac * 88}%)`;
    el.classList.toggle('is-started', frac > 0);
    el.classList.toggle('is-dark', !!DARK_LIQUOR[state.tea] && frac > 0.55);
    out('timerTime').textContent = fmtClock(Math.ceil(timer.left));
    const r = calc();
    const name = r.long ? (state.idx === 0 ? 'Настій' : `Доливання ${state.idx}`) : `Пролив ${state.idx + 1}`;
    out('timerLabel').textContent = timer.left <= 0 ? 'Зливайте настій' : name;
    if (!timer.running) {
      const last = state.idx >= r.times.length - 1;
      const nextName = r.long ? `доливання ${state.idx + 1}` : `пролив ${state.idx + 2}`;
      toggleBtn.textContent = timer.left <= 0
        ? (last ? 'Почати знову' : `Далі: ${nextName}`)
        : (timer.left < timer.total ? 'Продовжити' : `Почати: ${name.toLowerCase()}`);
    }
  }

  function tick() {
    timer.left = Math.max(0, (timer.end - performance.now()) / 1000);
    paintTimer();
    if (timer.left <= 0) { finish(); return; }
    timer.raf = requestAnimationFrame(tick);
  }
  function startTimer() {
    timer.running = true;
    timer.end = performance.now() + timer.left * 1000;
    $('.timer').dataset.state = 'running';
    toggleBtn.textContent = 'Пауза';
    tick();
  }
  function stopTimer() {
    cancelAnimationFrame(timer.raf);
    timer.running = false;
    if ($('.timer').dataset.state === 'running') $('.timer').dataset.state = 'paused';
  }
  function finish() {
    cancelAnimationFrame(timer.raf);
    timer.running = false;
    state.done.add(state.idx);
    $('.timer').dataset.state = 'done';
    if (soundOn) beep(0.08);
    if (navigator.vibrate) navigator.vibrate([100, 60, 100]);
    renderList(calc());
    paintTimer();
  }

  toggleBtn.addEventListener('click', () => {
    unlockAudio();
    if (timer.running) { stopTimer(); paintTimer(); return; }
    if (timer.left <= 0) {
      const r = calc();
      if (state.idx >= r.times.length - 1) { resetSession(); return; }
      state.idx += 1;
      timer.total = timer.left = r.times[state.idx];
      renderList(r);
      startTimer();
      return;
    }
    startTimer();
  });
  $('[data-action="reset"]').addEventListener('click', resetSession);

  let audio;
  function unlockAudio() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
    } catch (_) { /* без звуку */ }
  }
  function beep(vol) {
    if (!audio) return;
    try {
      [[0, 784], [0.18, 1046]].forEach(([d, f]) => {
        const o = audio.createOscillator(), g = audio.createGain(), t0 = audio.currentTime + d;
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(vol, t0 + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.7);
        o.connect(g).connect(audio.destination);
        o.start(t0); o.stop(t0 + 0.75);
      });
    } catch (_) { /* ignore */ }
  }

  /* ---- підбірка під рецепт ---- */
  const PICKS = {
    shu: ['simeyne', 'daxueshan', 'mengku', 'bulanshan'],
    shen: ['chunshan', 'gaiwan', 'piala', 'xishi'],
    oolong: ['tieguanyin', 'dahongpao', 'alishan', 'gaiwan'],
    red: ['jinjunmei', 'gaiwan', 'tipod', 'piala'],
    green: ['maojian', 'baihao', 'gaiwan', 'piala'],
  };
  const LINKS = {
    shu: 'https://donpuer.com/shu-puer', shen: 'https://donpuer.com/shen-puer', oolong: 'https://donpuer.com/ulun-svitlyy',
    red: 'https://donpuer.com/chervonyy-chay', green: 'https://donpuer.com/zelenyy-chay',
  };
  const byId = (id) => P.find((p) => p.id === id);
  const imgFallback = 'this.onerror=null;this.style.opacity=0';

  function renderPicks() {
    const ids = PICKS[state.tea].slice();
    if (VESSELS[state.vessel].type === 'long') ids[3] = 'tipod';
    const key = ids.join();
    const grid = out('picks');
    if (grid.dataset.key === key) return;
    grid.dataset.key = key;
    grid.innerHTML = ids.map(byId).map((p, i) => `
      <a class="pcard" href="${p.url}" target="_blank" rel="noopener" style="--d:${i * 60}ms">
        <div class="pcard__img"><img src="${p.img}" alt="${esc(p.name)}" loading="lazy" onerror="${imgFallback}"></div>
        <div class="pcard__body">
          <p class="pcard__name">${esc(p.name)}</p>
          <div class="pcard__tags"><span>${esc(p.taste.split(',')[0])}</span><span>${esc(p.effect.split(',')[0])}</span></div>
          <div class="pcard__foot"><span class="pcard__price">${fmtPrice(p.price)}</span><span class="pcard__weight">${p.weight}</span></div>
        </div>
      </a>`).join('');
    out('picksLink').href = LINKS[state.tea];
  }

  function applyRecipe(rec) {
    if (rec.tea) state.tea = rec.tea;
    if (rec.strength) state.strength = rec.strength;
    state.vessel = rec.vessel || (VESSELS[state.vessel].type === 'long' ? 'g150' : state.vessel);
    resetSession();
    const target = isMobile() ? $('.calc__result') : $('#calc');
    const go = () => {
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      const res = $('.calc__result');
      res.classList.remove('is-flash'); void res.offsetWidth; res.classList.add('is-flash');
    };
    if (isMobile()) { closeChat(); setTimeout(go, 60); } else go();
  }

  buildControls();
  render();

  /* ================= AI Чайний Сомельє ================= */
  const somm = $('#sommelier'), panel = $('#somm-panel'), fab = $('.somm__fab'), log = $('.somm__log');
  const chipsBox = $('.somm__chips'), hintsBtn = $('.somm__hints'), form = $('.somm__form'), input = $('#somm-input');
  let greeted = false, busy = false, asked = false, lastRecipe = { tea: 'shu', strength: 'classic' };

  function openChat(focus) {
    somm.dataset.open = 'true'; panel.hidden = false; fab.setAttribute('aria-expanded', 'true');
    if (isMobile()) document.documentElement.classList.add('chat-lock');
    else document.body.classList.add('chat-docked');
    if (!greeted) greet();
    if (focus && !isMobile()) setTimeout(() => input.focus({ preventScroll: true }), 60);
  }
  function closeChat() {
    somm.dataset.open = 'false'; panel.hidden = true; fab.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('chat-lock');
    document.body.classList.remove('chat-docked');
  }
  fab.addEventListener('click', () => openChat(true));
  $('.somm__close').addEventListener('click', () => { closeChat(); fab.focus({ preventScroll: true }); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && somm.dataset.open === 'true') closeChat(); });
  $$('[data-open-chat]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); openChat(true); }));

  const CHIPS = [
    'Хочу щось м’яке і солодкувате на вечір',
    'Потрібен бадьорий пуер замість кави',
    'Обираю чай на подарунок до 1000 грн',
    'Я новачок, з чого почати і яку гайвань взяти?',
  ];
  chipsBox.innerHTML = CHIPS.map((c) => `<button type="button">${c}</button>`).join('');
  chipsBox.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    setHints(false);
    ask(b.textContent);
  });
  function setHints(open) {
    somm.classList.toggle('hints-open', open);
    hintsBtn.setAttribute('aria-expanded', String(open));
  }
  hintsBtn.addEventListener('click', () => setHints(!somm.classList.contains('hints-open')));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    input.value = '';
    setHints(false);
    ask(q);
  });

  const sleep = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? 0 : ms));
  const scrollDown = () => { log.scrollTo({ top: log.scrollHeight, behavior: reduceMotion ? 'auto' : 'smooth' }); };

  function addUser(text) {
    const d = document.createElement('div');
    d.className = 'msg msg--user';
    d.textContent = text;
    log.appendChild(d);
    scrollDown();
  }

  async function addBot(text) {
    const dots = document.createElement('div');
    dots.className = 'msg msg--bot typing';
    dots.setAttribute('aria-label', 'Сомельє друкує');
    dots.innerHTML = '<i></i><i></i><i></i>';
    log.appendChild(dots);
    scrollDown();
    await sleep(700 + Math.min(900, text.length * 4));
    dots.remove();
    const d = document.createElement('div');
    d.className = 'msg msg--bot';
    const sentences = text.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || [text];
    d.innerHTML = sentences.map((s, i) => `<span class="sent" style="--d:${i * 220}ms">${esc(s.trim())} </span>`).join('');
    log.appendChild(d);
    scrollDown();
    await sleep(sentences.length * 220 + 120);
  }

  async function addCards(items) {
    const wrap = document.createElement('div');
    wrap.className = 'msg msg--cards';
    wrap.innerHTML = items.map((p, i) => `
      <div class="mcard" style="--d:${i * 140}ms">
        <img src="${p.img.replace('w=500', 'w=200')}" alt="" loading="lazy" onerror="${imgFallback}">
        <div class="mcard__body">
          <p class="mcard__name">${esc(p.name)}</p>
          <p class="mcard__taste">${esc(p.taste)}</p>
          <div class="mcard__foot"><span class="mcard__price">${fmtPrice(p.price)}</span>
            <a class="btn btn--dark" href="${p.url}" target="_blank" rel="noopener">На сайті</a></div>
        </div>
      </div>`).join('');
    log.appendChild(wrap);
    scrollDown();
    await sleep(items.length * 140 + 200);
  }

  function addActions(recipe, followups) {
    $$('.msg--actions', log).forEach((row) => row.remove());
    if (!recipe && !followups.length) return;
    const row = document.createElement('div');
    row.className = 'msg msg--actions';
    if (recipe) {
      const r = document.createElement('button');
      r.type = 'button';
      r.className = 'btn btn--green recipe-btn';
      r.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/></svg>Виставити рецепт у калькуляторі';
      r.addEventListener('click', () => applyRecipe(recipe));
      row.appendChild(r);
    }
    followups.forEach((f) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'followup';
      b.textContent = f;
      b.addEventListener('click', () => ask(f));
      row.appendChild(b);
    });
    log.appendChild(row);
    scrollDown();
  }

  async function greet() {
    greeted = true; busy = true;
    await addBot('Вітаю в Don Puer. Скажіть, коли і для чого шукаєте чай, а я підберу 2–3 позиції і рецепт.');
    busy = false;
  }

  /* ---- розпізнавання запиту ---- */
  const norm = (s) => s.toLowerCase().replace(/[’'`ʼ]/g, '').replace(/ё/g, 'е');
  const has = (q, words) => words.some((w) => q.includes(w));
  function parseBudget(q) {
    const m = q.match(/(?:до|<|менше|дешевше|не дорожче|максимум|бюджет)\s*(\d[\d\s]{1,5})/) || q.match(/(\d{3,5})\s*(?:грн|гривень|₴|uah)/);
    return m ? parseInt(m[1].replace(/\s/g, ''), 10) : null;
  }
  const FU = { ware: 'Який посуд підійде?', brew: 'Як правильно заварити?', gift: 'Подарунок до 1000 грн', start: 'Що заварити в гайвані?' };

  const INTENTS = [
    { id: 'ware', words: ['посуд', 'гайван', 'чайник', 'піал', 'тіпод', 'типод', 'чим заварю', 'в чому завар'],
      text: () => 'Для старту візьміть скляну гайвань на 120 мл: у ній видно лист і легко тримати час. Тіпод зручний для офісу, а піала додасть церемонії.',
      ids: ['gaiwan', 'tipod', 'piala'], recipe: null, fu: [FU.start, FU.gift] },
    { id: 'brew', words: ['як правильно', 'як завар', 'как завар', 'рецепт', 'скільки грам', 'сколько грам', 'температур', 'секунд'],
      text: () => {
        const t = TEAS[lastRecipe.tea], g = t.g[STR[lastRecipe.strength || 'classic'].i];
        return `Для ${t.short} Don Puer радить ${fmtNum(g)} г на гайвань 150 мл і воду ${t.temp}. Сполосніть лист ${t.rinse.n === 2 ? 'двічі' : 'один раз'} по 5 секунд, далі короткі проливи, разом ${t.total}.`;
      },
      ids: [], recipeFromLast: true, fu: [FU.ware] },
    { id: 'evening', words: ['вечір', 'вечер', 'мяк', 'мягк', 'солод', 'сон', 'спокій', 'спокой', 'розслаб', 'расслаб', 'заспок', 'ніжн', 'на ніч'],
      text: () => 'На вечір беріть червоний «Золоті бруньки»: карамель і мед, зігріває і не збиває сон. Білий Байхао Інь Чжень ще ніжніший, з квітковими нотами.',
      ids: ['jinjunmei', 'baihao'], recipe: { tea: 'red', strength: 'soft' }, fu: [FU.brew, FU.ware] },
    { id: 'coffee', words: ['кав', 'коф', 'бадьор', 'бодр', 'енерг', 'энерг', 'ранок', 'утро', 'зранку', 'прокин', 'тонус', 'концентр'],
      text: () => 'Замість кави беріть витриманий шу: бадьорить рівно, без різкого спаду. Daxueshan 2009 глибокий і тютюновий, Mengku 2011 щільний, з шоколадом.',
      ids: ['daxueshan', 'mengku'], recipe: { tea: 'shu', strength: 'strong' }, fu: [FU.brew, FU.ware] },
    { id: 'gift', words: ['подар', 'презент', 'gift', 'свят', 'день народж', 'новий рік', 'колег', 'мамі', 'тату', 'другу'],
      text: (b) => `До ${fmtPrice(b || 1000)} раджу святковий улун Алішань або солідний млинець шу 357 г. Тіпод до них знімає всі складнощі з завареним.`,
      ids: ['alishan', 'simeyne', 'tipod'], recipe: { tea: 'oolong', strength: 'classic' }, budgetDefault: 1000, fu: [FU.brew, FU.ware] },
    { id: 'beginner', words: ['новач', 'новичок', 'почат', 'начат', 'вперше', 'впервые', 'з чого', 'с чего', 'не знаю'],
      text: () => 'Почніть зі скляної гайвані 120 мл і м’якого шу «Сімейне ремесло»: він пробачає помилки з часом. Калькулятор нижче підкаже грами і секунди.',
      ids: ['gaiwan', 'simeyne', 'tieguanyin'], recipe: { tea: 'shu', strength: 'soft', vessel: 'g120' }, fu: [FU.brew, FU.gift] },
    { id: 'shen', words: ['шен', 'шэн', 'sheng', 'молод'],
      text: () => 'Шен змінюється з кожним проливом. «Чунь Шань» 2013 вже м’який і грушевий, заварюйте його при 80–85 °C короткими проливами.',
      ids: ['chunshan', 'gaiwan'], recipe: { tea: 'shen', strength: 'classic' }, fu: [FU.brew, FU.ware] },
    { id: 'oolong', words: ['улун', 'улунг', 'oolong', 'те гуань', 'тегуань', 'да хун', 'дахун', 'квітк', 'цвет', 'аромат'],
      text: () => 'Улуни для любителів аромату. Те Гуань Інь свіжий і трав’яний, Да Хун Пао димний і теплий.',
      ids: ['tieguanyin', 'dahongpao', 'alishan'], recipe: { tea: 'oolong', strength: 'classic' }, fu: [FU.brew, FU.ware] },
    { id: 'green', words: ['зелен', 'білий', 'белый', 'свіж', 'свеж', 'легк', 'літо', 'лето'],
      text: () => 'Для легкого настрою беріть Мао Цзянь з медовими нотами або білий Байхао Інь Чжень. Вода 60–80 °C, інакше лист звариться.',
      ids: ['maojian', 'baihao'], recipe: { tea: 'green', strength: 'classic' }, fu: [FU.brew, FU.ware] },
    { id: 'collector', words: ['колекц', 'витрим', 'старий', 'старый', 'рідкіс', 'редк', 'дорог', 'преміум', 'премиум', 'ісин', 'исин'],
      text: () => 'Для колекції дивіться на витримані млинці: Mengku 2011 і Daxueshan 2009. Найкраще вони розкриваються в ісинському чайнику Сі Ши.',
      ids: ['mengku', 'daxueshan', 'xishi'], recipe: { tea: 'shu', strength: 'classic', vessel: 't200' }, fu: [FU.brew] },
    { id: 'office', words: ['офіс', 'офис', 'термос', 'швидк', 'быстр', 'на роботі', 'в дорогу', 'чашк'],
      text: () => 'Для офісу найпростіше настоювати шу в чашці або тіподі. На 350 мл досить 5 г, перший настій 7 хвилин.',
      ids: ['tipod', 'simeyne'], recipe: { tea: 'shu', strength: 'classic', vessel: 'c350' }, fu: [FU.ware] },
  ];

  function answer(raw) {
    const q = norm(raw);
    const budget = parseBudget(q);
    if (has(q, ['привіт', 'привет', 'вітаю', 'добрий', 'добрый']) && q.length < 25) {
      return { text: 'Вітаю! Для якого моменту шукаєте чай: ранок, вечір, подарунок чи перше знайомство?', items: [], fu: [CHIPS[0], CHIPS[1]] };
    }
    if (has(q, ['дякую', 'спасиб'])) return { text: 'Завжди радий. Гарного чаювання!', items: [], fu: [] };
    if (has(q, ['доставк', 'оплат', 'відправ', 'отправ', 'нова пошта'])) {
      return { text: 'Don Puer відправляє замовлення в день підтвердження. Умови доставки й оплати є на сторінці кожного товару.', items: [], fu: [FU.gift] };
    }

    let best = null, score = 0;
    for (const it of INTENTS) {
      const s = it.words.reduce((n, w) => n + (q.includes(w) ? 1 : 0), 0);
      if (s > score) { best = it; score = s; }
    }
    const cap = budget || (best && best.budgetDefault) || null;
    if (!best && cap) {
      const items = P.filter((p) => p.kind !== 'ware' && p.price <= cap).sort((a, b) => b.price - a.price).slice(0, 3);
      if (items.length) return { text: `До ${fmtPrice(cap)} я б спробував ось це.`, items, fu: [FU.brew, FU.ware], recipe: { tea: items[0].kind === 'white' ? 'green' : items[0].kind, strength: 'classic' } };
    }
    if (!best) {
      return {
        text: 'Уточніть момент і смак, наприклад «бадьоре на ранок» чи «подарунок до 800 грн». А поки три позиції, з яких найчастіше починають.',
        items: ['simeyne', 'jinjunmei', 'tieguanyin'].map(byId), fu: [FU.brew, FU.ware], recipe: { tea: 'shu', strength: 'classic' },
      };
    }
    let items = best.ids.map(byId);
    if (cap && items.length) {
      const fit = items.filter((p) => p.price <= cap);
      items = fit.length ? fit : P.filter((p) => p.price <= cap).sort((a, b) => b.price - a.price).slice(0, 3);
    }
    let text = best.text(cap);
    if (budget && best.id !== 'gift' && items.length) text += ` Усе вкладається в ${fmtPrice(budget)}.`;
    const recipe = best.recipeFromLast ? { ...lastRecipe } : best.recipe;
    return { text, items, recipe, fu: best.fu || [] };
  }

  let queue = Promise.resolve();
  function ask(q) {
    queue = queue.then(async () => {
      while (busy) await sleep(120);
      await respond(q);
    });
  }
  async function respond(q) {
    busy = true;
    if (!asked) {
      asked = true;
      somm.classList.add('has-asked');
      hintsBtn.hidden = false;
    }
    addUser(q);
    const a = answer(q);
    if (a.recipe && a.recipe.tea) lastRecipe = { ...a.recipe };
    await addBot(a.text);
    if (a.items.length) await addCards(a.items);
    addActions(a.recipe || null, a.fu || []);
    busy = false;
  }

  // Десктоп: сомельє відкритий за замовчуванням; телефон: кнопка внизу праворуч
  if (!isMobile()) openChat(false);
})();
