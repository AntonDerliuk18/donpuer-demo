(() => {
  'use strict';
  const P = window.DP_PRODUCTS, TEAS = window.DP_TEAS, VESSELS = window.DP_VESSELS, STR = window.DP_STRENGTH;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const out = (k) => $(`[data-out="${k}"]`);
  const fmtPrice = (n) => n.toLocaleString('uk-UA').replace(/ /g, ' ') + ' грн';
  const fmtTime = (s) => (s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `0:${String(s).padStart(2, '0')}`);
  const fmtShort = (s) => (s >= 60 ? (s % 60 ? `${Math.floor(s / 60)} хв ${s % 60} с` : `${s / 60} хв`) : `${s} с`);
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const LIQUOR = { shu: '#4A1F10', shen: '#B9822F', oolong: '#A9762E', red: '#8E3418', green: '#BDB86A' };
  const DARK_LIQUOR = { shu: true, red: true };
  const VESSEL_IN = { g120: 'у гайвані 120 мл', g150: 'у гайвані 150 мл', t200: 'у чайнику 200 мл', t300: 'у чайнику 300 мл', c350: 'у чашці чи термосі 350 мл' };

  /* ================= Калькулятор ================= */
  const state = { tea: 'shu', vessel: 'g120', strength: 'classic', idx: 0, done: new Set() };

  function buildControls() {
    const teaBox = $('[data-group="tea"]');
    teaBox.innerHTML = Object.entries(TEAS).map(([k, t]) =>
      `<button class="chip" type="button" data-value="${k}" aria-pressed="${k === state.tea}"><span class="chip__swatch" style="background:${LIQUOR[k]}"></span>${t.label}</button>`).join('');
    const vBox = $('[data-group="vessel"]');
    vBox.innerHTML = Object.entries(VESSELS).map(([k, v]) =>
      `<button class="chip" type="button" data-value="${k}" aria-pressed="${k === state.vessel}">${v.label}</button>`).join('');
    const sBox = $('[data-group="strength"]');
    sBox.innerHTML = Object.entries(STR).map(([k, s]) =>
      `<button type="button" data-value="${k}" aria-pressed="${k === state.strength}">${s.label}</button>`).join('');

    $$('[data-group]').forEach((box) => box.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-value]');
      if (!b) return;
      state[box.dataset.group] = b.dataset.value;
      $$('button', box).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      state.idx = 0; state.done.clear();
      stopTimer();
      render();
    }));
  }

  function calc() {
    const t = TEAS[state.tea], v = VESSELS[state.vessel], s = STR[state.strength];
    let grams, times, rinse = t.rinse;
    if (v.long) {
      // Чашка або термос: менше листа, довгі настоювання з доливанням
      grams = (t.g * 0.42 * v.ml / 100) * s.g;
      const base = state.tea === 'green' ? [120, 150, 180, 240, 300, 360] : [150, 180, 240, 300, 360, 480];
      times = base.map((x) => Math.round((x * s.t) / 10) * 10);
    } else {
      grams = (t.g * v.ml / 100) * s.g;
      times = t.times.map((x) => Math.max(5, Math.round(x * v.k * s.t)));
    }
    grams = Math.round(grams * 2) / 2;
    return { t, v, s, grams, times, rinse };
  }

  function render() {
    const r = calc();
    out('title').textContent = `${r.t.label} ${VESSEL_IN[state.vessel]}`;
    out('note').textContent = r.v.long
      ? 'У великому об’ємі чай настоюють довше. Доливайте гарячу воду, коли залишиться третина, і зливайте лист, коли смак стане водянистим.'
      : r.t.note;
    out('grams').textContent = String(r.grams).replace('.', ',');
    out('temp').textContent = r.t.temp;
    out('rinse').textContent = r.rinse.n ? `${r.rinse.n} × ${r.rinse.s} с` : 'Не потрібна';
    $('[data-tip-rinse]').textContent = r.rinse.n
      ? `Для цього чаю ${r.rinse.n === 1 ? 'одна промивка' : 'дві промивки'} по ${r.rinse.s} с. Злийте воду одразу, пити її не потрібно: вона змиває пил і розкриває лист.`
      : 'Зелений і білий чай не промивають, щоб не втратити перший, найніжніший пролив.';

    const max = Math.max(...r.times);
    out('list').innerHTML = r.times.map((sec, i) => `
      <li><button class="infusion${state.done.has(i) ? ' is-done' : ''}" type="button" data-i="${i}" aria-current="${i === state.idx}">
        <span class="infusion__n">${state.done.has(i) ? '✓' : i + 1}</span>
        <span class="infusion__bar"><i style="width:${(sec / max) * 100}%"></i></span>
        <span class="infusion__t">${fmtShort(sec)}</span>
      </button></li>`).join('');

    $('.timer__liquor').style.background = LIQUOR[state.tea];
    $('.timer').classList.remove('is-dark');
    timer.total = r.times[state.idx];
    timer.left = timer.total;
    paintTimer();
    renderPicks();
  }

  $('[data-out="list"]').addEventListener('click', (e) => {
    const b = e.target.closest('.infusion');
    if (!b) return;
    stopTimer();
    state.idx = Number(b.dataset.i);
    render();
  });

  /* ---- таймер ---- */
  const timer = { total: 10, left: 10, raf: 0, end: 0, running: false };
  const CIRC = 2 * Math.PI * 90;
  const toggleBtn = $('[data-action="toggle"]');

  function paintTimer() {
    const el = $('.timer');
    const frac = timer.total ? 1 - timer.left / timer.total : 0;
    $('.timer__progress').style.strokeDashoffset = String(CIRC * (1 - frac));
    $('.timer__progress').style.opacity = frac > 0 ? '1' : '0';
    $('.timer__liquor').style.visibility = frac > 0 ? 'visible' : 'hidden';
    $('.timer__liquor').style.height = `${Math.min(100, frac * 88)}%`;
    el.classList.toggle('is-dark', DARK_LIQUOR[state.tea] && frac > 0.55);
    out('timerTime').textContent = fmtTime(Math.ceil(timer.left));
    out('timerLabel').textContent = timer.left <= 0 ? 'Зливайте настій' : `Пролив ${state.idx + 1}`;
    if (!timer.running) {
      toggleBtn.textContent = timer.left <= 0
        ? (state.idx < 5 ? `Далі: пролив ${state.idx + 2}` : 'Сесія завершена')
        : (timer.left < timer.total ? 'Продовжити' : `Почати пролив ${state.idx + 1}`);
    }
  }

  function tick() {
    timer.left = Math.max(0, (timer.end - performance.now()) / 1000);
    paintTimer();
    if (timer.left <= 0) return finish();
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
    $('.timer').dataset.state = timer.left <= 0 ? 'done' : 'idle';
  }
  function finish() {
    stopTimer();
    state.done.add(state.idx);
    $('.timer').dataset.state = 'done';
    beep();
    if (navigator.vibrate) navigator.vibrate([120, 80, 120]);
    const row = $(`.infusion[data-i="${state.idx}"]`);
    if (row) { row.classList.add('is-done'); row.querySelector('.infusion__n').textContent = '✓'; }
    paintTimer();
  }

  toggleBtn.addEventListener('click', () => {
    unlockAudio();
    if (timer.running) { stopTimer(); paintTimer(); return; }
    if (timer.left <= 0) {
      if (state.idx >= 5) { state.idx = 0; state.done.clear(); render(); return; }
      state.idx += 1; render(); startTimer(); return;
    }
    startTimer();
  });
  $('[data-action="reset"]').addEventListener('click', () => {
    stopTimer(); state.idx = 0; state.done.clear(); render();
  });

  let audio;
  function unlockAudio() { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); } catch (_) { /* без звуку */ } }
  function beep() {
    if (!audio) return;
    try {
      [0, 0.22].forEach((d) => {
        const o = audio.createOscillator(), g = audio.createGain();
        o.type = 'sine'; o.frequency.value = 880;
        g.gain.setValueAtTime(0.0001, audio.currentTime + d);
        g.gain.exponentialRampToValueAtTime(0.25, audio.currentTime + d + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + d + 0.5);
        o.connect(g).connect(audio.destination);
        o.start(audio.currentTime + d); o.stop(audio.currentTime + d + 0.55);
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
  const imgFallback = "this.onerror=null;this.style.opacity=0";

  function renderPicks() {
    let ids = PICKS[state.tea].slice();
    if (VESSELS[state.vessel].long && !ids.includes('tipod')) ids[3] = 'tipod';
    out('picks').innerHTML = ids.map(byId).map((p) => `
      <a class="pcard" href="${p.url}" target="_blank" rel="noopener">
        <div class="pcard__img"><img src="${p.img}" alt="${esc(p.name)}" loading="lazy" onerror="${imgFallback}"></div>
        <div class="pcard__body">
          <p class="pcard__name">${esc(p.name)}</p>
          <div class="pcard__tags"><span>${esc(p.taste.split(',')[0])}</span><span>${esc(p.effect.split(',')[0])}</span></div>
          <div class="pcard__foot"><span class="pcard__price">${fmtPrice(p.price)}</span><span class="pcard__weight">${p.weight}</span></div>
        </div>
      </a>`).join('');
    out('picksLink').href = LINKS[state.tea];
  }

  buildControls();
  render();

  /* ================= AI Чайний Сомельє ================= */
  const somm = $('#sommelier'), panel = $('#somm-panel'), fab = $('.somm__fab'), log = $('.somm__log');
  const chipsBox = $('.somm__chips'), form = $('.somm__form'), input = $('#somm-input');
  const isMobile = () => matchMedia('(max-width: 640px)').matches;
  let greeted = false, busy = false;

  function openChat(focus) {
    somm.dataset.open = 'true'; panel.hidden = false; fab.setAttribute('aria-expanded', 'true');
    if (isMobile()) document.body.style.overflow = 'hidden';
    else document.body.classList.add('chat-docked');
    if (!greeted) greet();
    if (focus && !isMobile()) setTimeout(() => input.focus(), 50);
  }
  function closeChat() {
    somm.dataset.open = 'false'; panel.hidden = true; fab.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    document.body.classList.remove('chat-docked');
    fab.focus({ preventScroll: true });
  }
  fab.addEventListener('click', () => openChat(true));
  $('.somm__close').addEventListener('click', closeChat);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && somm.dataset.open === 'true') closeChat(); });
  $$('[data-open-chat]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); openChat(true); }));

  const CHIPS = [
    'Хочу щось м’яке і солодкувате на вечір',
    'Потрібен бадьорий пуер замість кави',
    'Обираю чай на подарунок до 1000 грн',
    'Я новачок, з чого почати і яку гайвань взяти?',
  ];
  chipsBox.innerHTML = CHIPS.map((c) => `<button type="button">${c}</button>`).join('');
  chipsBox.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) ask(b.textContent); });
  form.addEventListener('submit', (e) => { e.preventDefault(); const q = input.value.trim(); if (q) { input.value = ''; ask(q); } });

  const sleep = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? 0 : ms));
  const scrollDown = () => { log.scrollTop = log.scrollHeight; };

  function addUser(text) {
    const d = document.createElement('div');
    d.className = 'msg msg--user'; d.textContent = text;
    log.appendChild(d); scrollDown();
  }

  async function addBot(paragraphs) {
    const dots = document.createElement('div');
    dots.className = 'msg msg--bot typing'; dots.setAttribute('aria-label', 'Сомельє набирає відповідь');
    dots.innerHTML = '<i></i><i></i><i></i>';
    log.appendChild(dots); scrollDown();
    await sleep(650 + Math.random() * 400);
    dots.remove();
    const d = document.createElement('div');
    d.className = 'msg msg--bot';
    log.appendChild(d);
    for (const text of paragraphs) {
      const p = document.createElement('p');
      p.className = 'caret';
      d.appendChild(p);
      if (reduceMotion) { p.textContent = text; }
      else {
        const words = text.split(' ');
        for (let i = 0; i < words.length; i++) {
          p.textContent = words.slice(0, i + 1).join(' ');
          if (i % 2 === 0) scrollDown();
          await sleep(28 + Math.random() * 30);
        }
      }
      p.classList.remove('caret');
      scrollDown();
    }
  }

  async function addCards(items) {
    const wrap = document.createElement('div');
    wrap.className = 'msg msg--cards';
    log.appendChild(wrap);
    for (const p of items) {
      const c = document.createElement('div');
      c.className = 'mcard';
      c.innerHTML = `
        <img src="${p.img.replace('w=500', 'w=200')}" alt="" loading="lazy" onerror="${imgFallback}">
        <div>
          <p class="mcard__name">${esc(p.name)}</p>
          <p class="mcard__taste">${esc(p.taste)} · ${esc(p.effect.toLowerCase())}</p>
          <div class="mcard__foot"><span class="mcard__price">${fmtPrice(p.price)}</span>
            <a class="btn btn--dark" href="${p.url}" target="_blank" rel="noopener">На сайті</a></div>
        </div>`;
      wrap.appendChild(c); scrollDown();
      await sleep(180);
    }
  }

  async function greet() {
    greeted = true; busy = true;
    await addBot([
      'Вітаю у Don Puer. Я чайний сомельє, і моя справа знайти чай саме під ваш настрій.',
      'Розкажіть, коли плануєте пити і що любите: солодке, бадьоре, квіткове? Або оберіть питання нижче.',
    ]);
    busy = false;
  }

  /* ---- розпізнавання запиту ---- */
  const norm = (s) => s.toLowerCase().replace(/[’'`ʼ]/g, '').replace(/ё/g, 'е');
  const has = (q, words) => words.some((w) => q.includes(w));

  function parseBudget(q) {
    const m = q.match(/(?:до|<|менше|дешевше|не дорожче|максимум|бюджет)\s*(\d[\d\s]{1,5})/) || q.match(/(\d{3,5})\s*(?:грн|гривень|₴|uah)/);
    return m ? parseInt(m[1].replace(/\s/g, ''), 10) : null;
  }

  const INTENTS = [
    {
      id: 'evening', words: ['вечір', 'вечер', 'мяк', 'мягк', 'солод', 'сон', 'спокій', 'спокой', 'розслаб', 'расслаб', 'заспок', 'ніжн', 'без кофеїну', 'на ніч'],
      reply: () => ['На вечір раджу чаї, що зігрівають і не збивають сон. Червоний «Золоті бруньки» дає карамельно-медову солодкість, білий Байхао Інь Чжень ніжний і квітковий.',
        'Якщо хочеться глибини, візьміть м’який шу «Сімейне ремесло» і заваріть його в режимі «М’яко» в калькуляторі.'],
      ids: ['jinjunmei', 'baihao', 'simeyne'],
    },
    {
      id: 'coffee', words: ['кав', 'коф', 'бадьор', 'бодр', 'енерг', 'энерг', 'ранок', 'утро', 'ранку', 'прокин', 'тонус', 'концентр', 'робот', 'работ'],
      reply: () => ['Замість кави найкраще працює витриманий шу пуер: бадьорить м’якше, без різкого спаду. Daxueshan 2009 року глибокий і тютюновий, Mengku big tree щільний, з шоколадними нотами.',
        'Для ранку заварюйте «Міцно» і робіть 3–4 швидкі проливи.'],
      ids: ['daxueshan', 'mengku', 'dahongpao'],
    },
    {
      id: 'gift', words: ['подар', 'подар', 'презент', 'gift', 'свят', 'день народж', 'новий рік', 'колег', 'мамі', 'тату', 'другу'],
      reply: (b) => [`На подарунок до ${fmtPrice(b || 1000)} я б обрав те, що приємно відкрити і легко заварити.`,
        'Світлий улун Алішань звучить святково і вершково, тіпод Kamjove знімає всі складнощі із завареним, а шу «Сімейне ремесло» у млинці 357 г виглядає солідно.'],
      ids: ['alishan', 'tipod', 'simeyne'], budgetDefault: 1000,
    },
    {
      id: 'beginner', words: ['новач', 'новичок', 'почат', 'начат', 'перш', 'перв', 'гайван', 'гайвань', 'не знаю', 'вперше', 'впервые', 'посуд', 'з чого'],
      reply: () => ['Почніть зі скляної гайвані на 120 мл: у ній видно, як розкривається лист, і легко тримати час проливу.',
        'Для першого знайомства візьміть м’який шу «Сімейне ремесло» і легкий улун Те Гуань Інь. Калькулятор вище підкаже грами й секунди для кожного.'],
      ids: ['gaiwan', 'simeyne', 'tieguanyin'],
    },
    {
      id: 'shen', words: ['шен', 'шэн', 'sheng', 'зелен пуер', 'молод'],
      reply: () => ['Шен цікавий тим, що змінюється з кожним проливом. «Чунь Шань» 2013 року вже м’який і грушевий, без різкої гіркоти.',
        'Заварюйте при 90–95 °C і тримайте проливи короткими.'],
      ids: ['chunshan', 'gaiwan', 'piala'],
    },
    {
      id: 'oolong', words: ['улун', 'улунг', 'oolong', 'те гуань', 'тегуань', 'да хун', 'дахун', 'квітк', 'цвет', 'аромат'],
      reply: () => ['Улуни для тих, хто любить аромат. Те Гуань Інь свіжий і трав’яний, Да Хун Пао димний і теплий, Алішань квітковий і вершковий.'],
      ids: ['tieguanyin', 'dahongpao', 'alishan'],
    },
    {
      id: 'green', words: ['зелен', 'білий', 'белый', 'свіж', 'свеж', 'легк', 'літ', 'лет'],
      reply: () => ['Для легкого і свіжого настрою раджу зелений Мао Цзянь з медовими нотами або білий Байхао Інь Чжень. Вода 80–85 °C, без промивки.'],
      ids: ['maojian', 'baihao', 'gaiwan'],
    },
    {
      id: 'collector', words: ['колекц', 'витрим', 'старий', 'старый', 'рідкіс', 'редк', 'дорог', 'преміум', 'премиум', 'ісин', 'исин'],
      reply: () => ['Для колекції варто дивитися на витримані млинці й ісинську глину. Mengku big tree 2011 і Daxueshan 2009 добре розкриваються в ісинському чайнику Сі Ши.'],
      ids: ['mengku', 'daxueshan', 'xishi'],
    },
    {
      id: 'office', words: ['офіс', 'офис', 'термос', 'швидк', 'быстр', 'простий', 'просто', 'на роботі', 'в дорогу'],
      reply: () => ['Для офісу чи дороги найпростіше взяти тіпод: засипали лист, залили воду, натиснули кнопку. Шу «Сімейне ремесло» в ньому пробачає помилки з часом.'],
      ids: ['tipod', 'simeyne', 'jinjunmei'],
    },
  ];

  function answer(raw) {
    const q = norm(raw);
    const budget = parseBudget(q);
    if (has(q, ['привіт', 'привет', 'добр', 'вітаю', 'hello', 'hi'] ) && q.length < 25) {
      return { text: ['Радий вас бачити. Напишіть, для якого моменту шукаєте чай: ранок, вечір, подарунок чи перше знайомство з пуером?'], items: [] };
    }
    if (has(q, ['дякую', 'спасиб', 'thanks'])) {
      return { text: ['Завжди радий. Гарного чаювання, і нехай кожен пролив буде смачнішим за попередній.'], items: [] };
    }
    if (has(q, ['доставк', 'оплат', 'відправ', 'отправ', 'нова пошта'])) {
      return { text: ['Don Puer відправляє замовлення в день підтвердження. Деталі доставки та оплати є на сторінці кожного товару на сайті.'], items: [] };
    }
    if (has(q, ['скільки', 'сколько', 'грам', 'температур', 'як заварю', 'как завар', 'секунд', 'пролив'])) {
      return { text: ['Точні грами, температуру і час кожного проливу порахує калькулятор на цій сторінці. Оберіть чай і посуд, а таймер підкаже, коли зливати.'], items: [], scrollCalc: true };
    }

    let best = null, bestScore = 0;
    for (const it of INTENTS) {
      const score = it.words.reduce((n, w) => n + (q.includes(w) ? 1 : 0), 0);
      if (score > bestScore) { best = it; bestScore = score; }
    }
    const cap = budget || (best && best.budgetDefault) || null;

    if (!best && cap) {
      const items = P.filter((p) => p.kind !== 'ware' && p.price <= cap).sort((a, b) => b.price - a.price).slice(0, 3);
      if (items.length) return { text: [`До ${fmtPrice(cap)} ось що я б спробував у першу чергу:`], items };
    }
    if (!best) {
      return {
        text: ['Можу підказати точніше, якщо уточните момент і смак. Наприклад: «щось бадьоре на ранок», «солодкий чай на вечір» або «подарунок до 800 грн».',
          'А поки тримайте три позиції, з яких найчастіше починають знайомство з Don Puer:'],
        items: ['simeyne', 'jinjunmei', 'tieguanyin'].map(byId),
      };
    }
    let items = best.ids.map(byId);
    if (cap) {
      const fit = items.filter((p) => p.price <= cap);
      const extra = P.filter((p) => p.price <= cap && !fit.includes(p) && p.tags.some((t) => best.id === t || (best.id === 'gift' && t === 'gift')));
      items = fit.concat(extra).slice(0, 3);
      if (!items.length) items = P.filter((p) => p.price <= cap).sort((a, b) => b.price - a.price).slice(0, 3);
    }
    let text = best.reply(cap);
    if (budget && best.id !== 'gift') text = [...text, `Усе з підбірки вкладається в ${fmtPrice(budget)}.`];
    return { text, items };
  }

  let queue = Promise.resolve();
  function ask(q) {
    queue = queue.then(async () => {
      while (busy) await new Promise((r) => setTimeout(r, 120));
      await respond(q);
    });
  }
  async function respond(q) {
    busy = true;
    addUser(q);
    const a = answer(q);
    await addBot(a.text);
    if (a.items.length) await addCards(a.items);
    busy = false;
  }

  // Десктоп: сомельє відкритий за замовчуванням, телефон: кнопка внизу
  if (!isMobile()) openChat(false);
})();
