/* Калькулятор заварювання: рушій і три концепти (з design-lab, затверджено) */
(() => {
'use strict';
const CONCEPTS = [];
/* ================= Дані (джерело правди для калькулятора і чату) ================= */
const TEAS = {
  shu: { label: 'Шу Пуер', short: 'шу', temp: '90–95 °C', tempSub: 'гарячий, не крутий окріп', g: [6, 7, 8], gInf: [6, 7, 8], rinse: { n: 2, s: 5 }, times: [10, 15, 20, 25, 30], total: '1,5–2 хв', inf: 7,
    note: 'Двічі сполосніть лист по 5 секунд і злийте. Далі 5 проливів, які разом займають 1,5–2 хвилини.' },
  shen: { label: 'Шен Пуер', short: 'шен', temp: '80–85 °C', tempSub: 'дайте окропу охолонути 3–4 хв', g: [4, 5, 6], gInf: [4, 5, 6], rinse: { n: 2, s: 5 }, times: [5, 8, 10, 12, 15], total: '30 с – 1 хв', inf: 4.5,
    note: 'Шен заварюють м’якшою водою і дуже короткими проливами, тоді він солодкий, без гіркоти.' },
  oolong: { label: 'Улун', short: 'улун', temp: '70–85 °C', tempSub: 'світлий 70–80, темний 80–85', g: [4, 4.5, 5], gInf: [4, 4.5, 5], rinse: { n: 1, s: 5 }, times: [15, 20, 20, 25], total: '1–1,5 хв', inf: 6,
    note: 'Світлий улун (Те Гуань Інь) любить 70–80 °C, темний (Да Хун Пао) 80–85 °C. Чотири проливи, разом 1–1,5 хвилини.' },
  red: { label: 'Червоний', short: 'червоний чай', temp: '85–95 °C', tempSub: 'майже окріп', g: [5, 5.5, 6], gInf: [5, 5.5, 6], rinse: { n: 1, s: 5 }, times: [10, 15, 20, 25, 30], total: '1,5–2 хв', inf: 5.5,
    note: 'Червоний чай витримує гарячу воду. П’ять проливів, разом 1,5–2 хвилини, і він стає тільки солодшим.' },
  green: { label: 'Зелений / Білий', short: 'зелений чи білий чай', temp: '60–80 °C', tempSub: 'зелений 60–80, білий 70–80', g: [4, 4.5, 5], gInf: [4, 4.5, 5], rinse: { n: 1, s: 5 }, times: [10, 15, 20, 25], total: '30 с – 2 хв', inf: 4,
    note: 'Ніжний лист боїться окропу. Тримайте воду 60–80 °C і зливайте швидко.' },
};
/* Посуд для двох методів. gongfu — пролив (гайвань, чайник), infusion — настоювання (чашка, тіпод, термос) */
const VESSELS = {
  g120: { label: 'Гайвань 120 мл', in: 'у гайвані 120 мл', ml: 120, type: 'gaiwan', word: 'гайвань', sub: 'гайвань', m: 'gongfu' },
  g150: { label: 'Гайвань 150 мл', in: 'у гайвані 150 мл', ml: 150, type: 'gaiwan', word: 'гайвань', sub: 'гайвань', m: 'gongfu' },
  t200: { label: 'Чайник 200 мл', in: 'у чайнику 200 мл', ml: 200, type: 'pot', word: 'чайник', sub: 'чайник', m: 'gongfu' },
  t300: { label: 'Чайник 300 мл', in: 'у чайнику 300 мл', ml: 300, type: 'pot', word: 'чайник', sub: 'сі ші', m: 'gongfu' },
  c350: { label: 'Чашка 350 мл', in: 'у чашці 350 мл', ml: 350, type: 'long', word: 'чашка', sub: 'чашка', m: 'infusion', kind: 'cup' },
  p500: { label: 'Тіпод 500 мл', in: 'у тіподі 500 мл', ml: 500, type: 'long', word: 'тіпод', sub: 'заварник', m: 'infusion', kind: 'tipod' },
  f500: { label: 'Термос 500 мл', in: 'у термосі 500 мл', ml: 500, type: 'long', word: 'термос', sub: 'термос', m: 'infusion', kind: 'thermos' },
};
const METHOD_DEFAULT = { gongfu: 'g150', infusion: 'c350' };
const STR = { soft: { label: 'М’яко', i: 0 }, classic: { label: 'Класично', i: 1 }, strong: { label: 'Міцно', i: 2 } };
const LIQ = { shu: '#4A1F10', shen: '#B9822F', oolong: '#A9762E', red: '#8E3418', green: '#BDB86A' };
const TK = Object.keys(TEAS), VK = Object.keys(VESSELS), SK = Object.keys(STR);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmtNum = (n) => String(Math.round(n * 10) / 10).replace('.', ',');
const fmtClock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const fmtShort = (s) => (s >= 60 ? (s % 60 ? `${Math.floor(s / 60)} хв ${s % 60} с` : `${s / 60} хв`) : `${s} с`);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tempRange = (t) => t.temp.match(/\d+/g).map(Number);
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];

/* іконки посуду */
const VICON = {
  gaiwan: '<circle cx="32" cy="7" r="3"/><path d="M15 15c3-6 31-6 34 0z"/><path d="M12 18h40c0 11-8 19-20 19S12 29 12 18z"/><rect x="8" y="40" width="48" height="4" rx="2"/>',
  pot: '<circle cx="31" cy="9" r="2.6"/><path d="M24 15c1-4 13-4 14 0z"/><path d="M19 17h24c7 0 11 7 11 13 0 7-7 13-23 13S8 37 8 30c0-6 4-13 11-13z"/><path d="M53 25l9-7v4l-7 9z"/><path d="M9 22c-5 1-6 11 1 12" fill="none" stroke="currentColor" stroke-width="3"/>',
  long: '<path d="M17 8h28l-3 36H20z"/><path d="M45 15c9 0 9 16-2 16" fill="none" stroke="currentColor" stroke-width="3.5"/>',
};
const vIcon = (type, cls = '') => `<svg class="${cls}" viewBox="0 0 64 48" fill="currentColor" aria-hidden="true">${VICON[type]}</svg>`;
const LEAF = '<path d="M4 20C4 9 12 3 21 3c0 10-6 18-17 17z"/><path d="M4 20 15 9" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="1.2"/>';
const leafIcon = (cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${LEAF}</svg>`;

/* ---------- звук ---------- */
let AC = null;
function unlockAudio() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (_) {} }
function chime() {
  if (!AC) return;
  const t0 = AC.currentTime;
  [880, 1320].forEach((f, k) => {
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0, t0 + k * .18); g.gain.linearRampToValueAtTime(.07, t0 + k * .18 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + k * .18 + 1.1);
    o.connect(g).connect(AC.destination); o.start(t0 + k * .18); o.stop(t0 + k * .18 + 1.2);
  });
}

/* ================= Рушій калькулятора ================= */
function makeEngine() {
  const st = { tea: 'shu', vessel: 'g150', strength: 'classic', method: 'gongfu', idx: 0, done: new Set() };
  const lastV = { ...METHOD_DEFAULT };
  const tm = { total: 10, left: 10, running: false, end: 0, raf: 0, phase: 'idle' };
  const L = { render: [], tick: [] };
  const E = {
    st, tm,
    on(ev, fn) { L[ev].push(fn); },
    emit(ev) { L[ev].forEach((f) => f(E)); },
    calc() {
      const t = TEAS[st.tea], v = VESSELS[st.vessel], si = STR[st.strength].i;
      const long = v.type === 'long';
      const raw = long ? t.gInf[si] * v.ml / 500 : t.g[si] * v.ml / 150;
      const grams = Math.max(1, Math.round(raw * 2) / 2);
      const steps = { cup: [0, 2, 4], tipod: [0, 1, 3], thermos: [0, 3] }[v.kind] || [0, 2, 4];
      const times = long ? steps.map((d) => Math.round((t.inf + d) * 60)) : t.times.slice();
      return { t, v, long, grams, times, si };
    },
    gramsFor(si) {
      const t = TEAS[st.tea], v = VESSELS[st.vessel];
      const raw = v.type === 'long' ? t.gInf[si] * v.ml / 500 : t.g[si] * v.ml / 150;
      return Math.max(1, Math.round(raw * 2) / 2);
    },
    out() {
      const r = E.calc(), t = r.t;
      return {
        title: `${t.label} ${r.v.in}`.replace(/ мл/g, '\u00A0мл'),
        note: r.long ? ({ cup: `Метод настоювання Don Puer: залийте лист у чашці, через ${fmtShort(r.times[0])} відцідіть. Потім доливайте воду і настоюйте трохи довше.`,
          tipod: `Метод настоювання в тіподі: через ${fmtShort(r.times[0])} натисніть кнопку, і настій стече вниз. Лист не перестоїть, а колбу можна залити ще двічі.`,
          thermos: `Метод настоювання в термосі: через ${fmtShort(r.times[0])} вийміть ситечко з листом. Так чай не перестоїть і тримає смак у дорозі.` })[r.v.kind] : t.note,
        grams: r.grams,
        gramsSub: r.long ? `норма Don Puer: ${t.gInf[0]}–${t.gInf[2]} г на 500 мл` : `норма Don Puer: ${fmtNum(t.g[0])}–${fmtNum(t.g[2])} г на 150 мл`,
        temp: t.temp, tempSub: t.tempSub,
        rinse: `${t.rinse.n} × ${t.rinse.s} с`, rinseSub: r.long ? ({ cup: 'сполосніть прямо в чашці', tipod: 'сполосніть і злийте кнопкою', thermos: 'сполосніть у ситечку' })[r.v.kind] : 'воду одразу зливайте',
        listTitle: r.long ? 'Настій і доливання' : `Проливи, разом ${t.total}`,
        tipsMode: r.long ? ({ cup: 'для чашки', tipod: 'для тіпода', thermos: 'для термоса' })[r.v.kind] : r.v.type === 'gaiwan' ? 'для гайвані' : 'для чайника',
        teaLabel: t.label, vesselLabel: r.v.label, strengthLabel: STR[st.strength].label,
        total: r.long ? `${r.times.length} настої` : `разом ${t.total}`,
      };
    },
    pours() {
      const r = E.calc(), max = Math.max(...r.times);
      return r.times.map((sec, i) => ({
        i, sec, label: fmtShort(sec), w: sec / max,
        name: r.long ? (i === 0 ? 'Настій' : `Доливання ${i}`) : `Пролив ${i + 1}`,
        done: st.done.has(i), cur: i === st.idx,
      }));
    },
    name() { const r = E.calc(); return r.long ? (st.idx === 0 ? 'Настій' : `Доливання ${st.idx}`) : `Пролив ${st.idx + 1}`; },
    label() { return tm.left <= 0 ? 'Зливайте настій' : E.name(); },
    btn() {
      if (tm.running) return 'Пауза';
      const r = E.calc(), last = st.idx >= r.times.length - 1;
      if (tm.left <= 0) return last ? 'Почати знову' : `Далі: ${r.long ? `доливання ${st.idx + 1}` : `пролив ${st.idx + 2}`}`;
      if (tm.left < tm.total) return 'Продовжити';
      return `Почати: ${E.name().toLowerCase()}`;
    },
    frac() { return tm.total ? Math.min(1, 1 - tm.left / tm.total) : 0; },
    time() { return fmtClock(Math.ceil(tm.left)); },
    load() { const r = E.calc(); tm.total = tm.left = r.times[st.idx]; tm.phase = 'idle'; },
    set(k, v) {
      if (k === 'method') return E.setMethod(v);
      if (st[k] === v) return;
      st[k] = v;
      if (k === 'vessel') { st.method = VESSELS[v].m; lastV[st.method] = v; }
      E.reset();
    },
    setMethod(m) { if (st.method === m) return; st.method = m; st.vessel = lastV[m]; E.reset(); },
    /* рецепт з чату: чай, метод і посуд одним викликом */
    apply(o) { if (o.tea && TEAS[o.tea]) st.tea = o.tea; if (o.strength && STR[o.strength]) st.strength = o.strength; if (o.vessel && VESSELS[o.vessel]) { st.vessel = o.vessel; st.method = VESSELS[o.vessel].m; lastV[st.method] = o.vessel; } else if (o.method) { st.method = o.method; st.vessel = lastV[o.method]; } E.reset(); },
    reset() { E.stop(); st.idx = 0; st.done.clear(); E.load(); E.emit('render'); },
    select(i) { E.stop(); st.idx = i; E.load(); E.emit('render'); },
    stop() { cancelAnimationFrame(tm.raf); if (tm.running) tm.phase = 'paused'; tm.running = false; },
    start() {
      tm.running = true; tm.phase = 'running'; tm.end = performance.now() + tm.left * 1000;
      const loop = () => {
        tm.left = Math.max(0, (tm.end - performance.now()) / 1000);
        if (tm.left <= 0) { E.finish(); return; }
        E.emit('tick'); tm.raf = requestAnimationFrame(loop);
      };
      loop();
    },
    finish() {
      cancelAnimationFrame(tm.raf); tm.running = false; tm.left = 0; tm.phase = 'done';
      st.done.add(st.idx); chime();
      if (navigator.vibrate) navigator.vibrate([100, 60, 100]);
      E.emit('render');
    },
    toggle() {
      unlockAudio();
      if (tm.running) { E.stop(); E.emit('tick'); return; }
      if (tm.left <= 0) {
        const r = E.calc();
        if (st.idx >= r.times.length - 1) { E.reset(); return; }
        st.idx += 1; E.load(); E.emit('render'); E.start(); return;
      }
      E.start();
    },
    tips() {
      const r = E.calc(), t = r.t, tea = st.tea, two = t.rinse.n === 2;
      if (r.long) {
        const water = ['Слідкуйте за водою.', `Для ${t.short} вода ${t.temp}.` + (two ? ' Перед настоюванням двічі сполосніть лист по 5 секунд.' : tea === 'green' ? ' Окріп зварить лист, тож дайте воді охолонути 3–4 хвилини.' : '')];
        const less = ['Беріть менше листа.', `На ${r.v.ml} мл досить ${fmtNum(r.grams)} г. Лист довго стоїть у воді, і повна норма для проливів зробить настій гірким і в’язким.`];
        if (r.v.kind === 'tipod') return [
          less,
          ['Кнопка замість таймера.', `Через ${fmtShort(r.times[0])} натисніть кнопку: настій стече в нижню колбу, і лист більше не заварюється. Ніякого ситечка.`],
          ['Заливайте ще двічі.', `Після першого настою лист можна залити знову: другий раз на хвилину довше, третій ще на дві. Так з ${fmtNum(r.grams)} г виходить до 1,5 л чаю.`],
          water,
          ['Промивайте клапан.', 'Раз на тиждень розберіть кнопку-клапан і промийте теплою водою. Тоді чай не набирає сторонніх присмаків.'],
        ];
        if (r.v.kind === 'thermos') return [
          less,
          ['Лист окремо від води.', `Заваріть у ситечку термоса і через ${fmtShort(r.times[0])} вийміть його. Лист, що стоїть у гарячій воді годинами, дає лише гіркоту.`],
          ['Прогрійте термос.', 'Залийте в нього окріп на хвилину і злийте. Холодні стінки збивають температуру, і настій виходить пласким.'],
          water,
          ['Що брати в дорогу.', 'Найкраще в термосі тримаються шу пуер і червоний чай: вони не гірчать і з часом стають навіть м’якшими.'],
        ];
        return [
          less,
          ['Не перезаварюйте.', `Через ${fmtShort(r.times[0])} відцідіть настій або вийміть ситечко з листом. Лист, що лишився у воді, далі віддає тільки гіркоту.`],
          ['Доливайте вчасно.', 'Коли в чашці лишилась третина, долийте гарячу воду і настоюйте на 2 хвилини довше. Після 2–3 доливань лист уже віддав усе.'],
          water,
        ];
      }
      const vw = r.v.type === 'gaiwan' ? 'гайвань' : 'чайник';
      const rinse = two ? 'Двічі залийте лист і злийте воду через 5 секунд. Вона змиває пил пресування і будить лист, пити її не потрібно.'
        : tea === 'green' ? 'Один раз залийте лист водою 60–80 °C і одразу, за 5 секунд, злийте. Так лист розкриється, але не звариться.'
          : 'Один раз залийте лист і злийте воду через 5 секунд. Цей пролив не для пиття, він розкриває лист.';
      const extra = {
        shu: ['Тримайте ритм.', 'Шу пробачає помилки, але найсмачніші проливи з 2-го по 4-й. Якщо смак слабшає, додавайте по 5 секунд.'],
        shen: ['Гірчить? Коротшайте.', 'Скоротіть пролив на 3–5 секунд і дайте воді охолонути. Зменшувати лист не потрібно.'],
        oolong: ['Дайте листу розкритися.', 'Скручений улун розкривається на 2–3 проливі. Підніміть кришку і вдихніть аромат, він найповніший саме тоді.'],
        red: ['Не передержуйте.', 'Червоний чай стає терпким, якщо перший пролив довший за 15 секунд. Солодкість приходить з короткими проливами.'],
        green: ['Відкривайте кришку.', 'Між проливами залишайте гайвань відкритою, щоб лист не запарився і не втратив свіжість.'],
      }[tea];
      return [
        ['Прогрійте посуд.', `Облийте ${vw}, чахай і піали окропом і злийте воду. Теплий посуд не збиває температуру першого проливу.`],
        ['Промийте лист.', rinse],
        ['Зливайте до краплі.', 'Настій, що лишився на листі, продовжує заварюватися і робить наступний пролив гірким.'],
        ['Розливайте з чахая.', 'Злийте весь пролив у чахай, а з нього по піалах. Так смак у всіх однаковий.'],
        extra,
      ];
    },
  };
  E.load();
  return E;
}

/* ---------- плавні цифри і текст ---------- */
const numSt = new WeakMap();
function animNum(el, to) {
  const from = numSt.has(el) ? numSt.get(el) : to;
  numSt.set(el, to);
  if (from === to || RM) { el.textContent = fmtNum(to); return; }
  const t0 = performance.now();
  const step = (t) => {
    const k = Math.min(1, (t - t0) / 460), e = 1 - Math.pow(1 - k, 3);
    if (numSt.get(el) !== to) return;
    el.textContent = fmtNum(k < 1 ? Math.round((from + (to - from) * e) * 2) / 2 : to);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function swap(el, text) {
  if (el.textContent === text) return;
  if (RM || !el.textContent) { el.textContent = text; return; }
  el.classList.add('sw', 'is-out');
  clearTimeout(el._sw);
  el._sw = setTimeout(() => { el.textContent = text; el.classList.remove('is-out'); }, 170);
}
function swapHTML(el, html, after) {
  if (el._html === html) return false;
  const first = el._html === undefined;
  el._html = html;
  if (RM || first) { el.innerHTML = html; after && after(); return true; }
  el.classList.add('sw', 'is-out');
  clearTimeout(el._sw);
  el._sw = setTimeout(() => { el.innerHTML = html; el.classList.remove('is-out'); after && after(); }, 180);
  return true;
}

/* ---------- підключення розмітки концепту до рушія ---------- */
function wire(root, E, o = {}) {
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-set],[data-act],[data-pour]');
    if (!b || !root.contains(b)) return;
    if (b.dataset.set) E.set(b.dataset.set, b.dataset.v);
    else if (b.dataset.act === 'toggle') E.toggle();
    else if (b.dataset.act === 'reset') E.reset();
    else if (b.dataset.pour != null) E.select(Number(b.dataset.pour));
  });
  root.addEventListener('input', (e) => {
    const inp = e.target.closest('[data-range]');
    if (!inp) return;
    const keys = { strength: SK, vessel: VK, tea: TK }[inp.dataset.range];
    E.set(inp.dataset.range, keys[Number(inp.value)]);
  });
  const paint = () => {
    const f = E.frac();
    root.dataset.phase = E.tm.phase;
    root.style.setProperty('--f', f.toFixed(4));
    $$('[data-o="time"]', root).forEach((el) => rollTime(el, E.time()));
    $$('[data-o="label"]', root).forEach((el) => { if (el.textContent !== E.label()) el.textContent = E.label(); });
    $$('[data-o="btn"]', root).forEach((el) => { if (el.textContent !== E.btn()) el.textContent = E.btn(); });
    o.paint && o.paint(E, f);
  };
  const render = () => {
    const st = E.st, d = E.out();
    $$('[data-set]', root).forEach((b) => b.setAttribute('aria-pressed', String(st[b.dataset.set] === b.dataset.v)));
    $$('[data-range]', root).forEach((inp) => {
      const keys = { strength: SK, vessel: VK, tea: TK }[inp.dataset.range];
      inp.value = keys.indexOf(st[inp.dataset.range]);
      inp.style.setProperty('--p', (inp.value / inp.max * 100) + '%');
    });
    root.style.setProperty('--liq', LIQ[st.tea]);
    root.dataset.tea = st.tea; root.dataset.vtype = VESSELS[st.vessel].type;
    $$('[data-o]', root).forEach((el) => {
      const k = el.dataset.o;
      if (k === 'grams') animNum(el, d.grams);
      else if (k in d) swap(el, String(d[k]));
    });
    if (o.pour) $$('[data-list]', root).forEach((el) => { el.innerHTML = E.pours().map((p) => o.pour(p, E)).join(''); });
    if (o.tip) $$('[data-tips]', root).forEach((el) => swapHTML(el, E.tips().map((t, i, a) => o.tip(t, i, a, E)).join(''), () => o.afterTips && o.afterTips(E)));
    o.render && o.render(E, d);
    paint();
  };
  E.on('render', render);
  E.on('tick', paint);
  return { render, paint };
}
/* ================= Спільне: живі ефекти (без бібліотек) ================= */
/* Один планувальник rAF: малює лише сцени активного концепту, лише коли вони на екрані і вкладка видима */
const FX = (() => {
  const list = [];
  let active = -1, raf = 0, last = 0;
  const run = (t) => {
    raf = 0;
    const dt = Math.min(0.05, Math.max(0, (t - last) / 1000)); last = t;
    let any = false;
    for (const L of list) {
      if (L.ci !== active || !L.vis) continue;
      if (L.want()) { L.draw(t / 1000, dt); any = true; } else if (L.idle) L.idle();
    }
    if (any && !document.hidden) raf = requestAnimationFrame(run);
  };
  const kick = () => { if (!raf && !document.hidden && !RM) { last = performance.now(); raf = requestAnimationFrame(run); } };
  document.addEventListener('visibilitychange', kick);
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { const L = list.find((l) => l.el === e.target); if (L) { L.vis = e.isIntersecting; kick(); } }), { rootMargin: '80px' }) : null;
  return {
    /* ci — номер концепту (0..2), el — полотно, draw(t, dt), want() — чи треба зараз кадри */
    add(ci, el, draw, want = () => true, idle) { const L = { ci, el, draw, want, idle, vis: !io }; list.push(L); if (io) io.observe(el); kick(); return L; },
    setActive(i) { active = i; kick(); },
    get active() { return active; },
    kick,
  };
})();

/* Компактний WebGL: один повноекранний трикутник і фрагментний шейдер. Роздільність обмежена (dpr ≤ 1.5 × scale) */
function glLayer(canvas, frag, scale = 1) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; } return s; };
  const vs = sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}');
  const fs = sh(gl.FRAGMENT_SHADER, 'precision mediump float;uniform vec2 R;uniform float T;uniform vec4 U;\n' + GLSL_NOISE + frag);
  if (!vs || !fs) return null;
  const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(pr, 'R'), uT = gl.getUniformLocation(pr, 'T'), uU = gl.getUniformLocation(pr, 'U');
  const fit = () => {
    const k = Math.min(window.devicePixelRatio || 1, 1.5) * scale;
    const w = Math.max(1, Math.round(canvas.clientWidth * k)), h = Math.max(1, Math.round(canvas.clientHeight * k));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
  };
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(canvas);
  fit();
  return {
    draw(t, u = [0, 0, 0, 0]) { if (!canvas.width) fit(); gl.uniform2f(uR, canvas.width, canvas.height); gl.uniform1f(uT, t); gl.uniform4f(uU, u[0], u[1], u[2], u[3]); gl.drawArrays(gl.TRIANGLES, 0, 3); },
  };
}
const GLSL_NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*vn(p);p=m*p;a*=.5;}return v;}
`;

/* «Rolling digits»: кожна цифра таймера — барабан, що прокручується з легкою інерцією і вертикальним motion-blur */
function rollTime(el, s) {
  if (el._rt === s) return;
  el._rt = s;
  const pat = s.replace(/\d/g, '0');
  if (RM) { el.textContent = s; return; }
  if (el._pat !== pat || !el._cols) {
    el._pat = pat;
    el.classList.add('rt');
    el.innerHTML = [...s].map((ch) => /\d/.test(ch)
      ? `<span class="rd"><span class="rd-z">0</span><span class="rd-s">${'0123456789'.repeat(3).split('').map((d) => `<i>${d}</i>`).join('')}</span></span>`
      : `<span class="rc">${ch}</span>`).join('');
    el._cols = $$('.rd-s', el).map((st) => ({ st, pos: -1 }));
    el.setAttribute('aria-label', s);
  }
  el.setAttribute('aria-label', s);
  let k = 0;
  [...s].forEach((ch) => {
    if (!/\d/.test(ch)) return;
    const c = el._cols[k++], d = Number(ch);
    if (c.pos < 0) { c.pos = 10 + d; c.st.style.transition = 'none'; c.st.style.transform = `translateY(${-c.pos * 1.15}em)`; return; }
    const cur = ((c.pos % 10) + 10) % 10;
    if (cur === d) return;
    let delta = ((d - cur) % 10 + 10) % 10; if (delta > 5) delta -= 10;
    c.pos += delta;
    c.st.style.transition = '';
    c.st.style.transform = `translateY(${-c.pos * 1.15}em)`;
    c.st.classList.add('is-roll');
    clearTimeout(c.tm);
    c.tm = setTimeout(() => {
      c.st.classList.remove('is-roll');
      if (c.pos < 10 || c.pos > 19) { c.pos = 10 + (((c.pos % 10) + 10) % 10); c.st.style.transition = 'none'; c.st.style.transform = `translateY(${-c.pos * 1.15}em)`; }
    }, 640);
  });
}
/* 5 фото сухого листа donpuer.com, 96×96 JPEG, вшиті як base64 */
const PHOTO_DATA = {"shu": "assets/leaf-shu.jpg", "shen": "assets/leaf-shen.jpg", "oolong": "assets/leaf-oolong.jpg", "red": "assets/leaf-red.jpg", "green": "assets/leaf-green.jpg"};
/* ================= Спільне: фото чаю, печатки, сцена заварювання ================= */
/* Фото сухого листа з карток donpuer.com: вшиті base64 (photos.js), тож показуються завжди, без мережі */
const PHOTO_ALT = { shu: 'Шу Пуер «Сімейне ремесло»', shen: 'Шен Пуер «Чунь Шань»', oolong: 'Те Гуань Інь «Тайвань Органік»', red: 'Цзінь Цзюнь Мей «Золоті бруньки»', green: 'Байхао Інь Чжень' };
const thumb = (k, cls = '') => `<span class="thumb ${cls}" role="img" aria-label="${PHOTO_ALT[k]}" style="--liq:${LIQ[k]};background-image:url(${PHOTO_DATA[k]})"></span>`;

/* справжній логотип Don Puer (SVG з donpuer.com), колір через currentColor */
const LOGO_SVG = '<svg aria-hidden="true" focusable="false" viewBox="0 0 120 63" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M97.91 62.04H100.98V61.80C100.75 61.80 100.47 61.55 100.47 61.36V58.47H102.49L104.40 61.24C104.52 61.41 104.47 61.80 104.05 61.80V62.04H107.68V61.80C107.24 61.69 107.07 61.55 106.84 61.26L104.75 58.38C106.10 58.17 107.17 57.58 107.17 55.84C107.17 54.11 106.40 53.36 103.96 53.36H97.91V53.59L98.38 54.06V61.36C98.38 61.52 98.12 61.80 97.91 61.80V62.04ZM100.47 56.88V54.98H103.91C105.47 54.98 105.47 56.88 103.91 56.88H100.47Z"/><path d="M72.91 53.36V53.59L73.38 54.06V58.71C73.38 59.88 73.28 62.25 77.73 62.25C82.18 62.25 82.09 59.97 82.09 58.71V54.06L82.56 53.59V53.36H79.70V53.59L80.16 54.06V57.98C80.16 58.85 80.39 60.58 77.80 60.58C75.21 60.58 75.44 58.71 75.44 57.98V54.06L75.93 53.59V53.36H72.91Z"/><path d="M93.73 53.36H85.85V53.59C86.09 53.59 86.34 53.80 86.34 54.06V61.29C86.34 61.55 86.13 61.78 85.85 61.78V62.04H93.78C94.13 62.04 94.38 62.18 94.38 62.53H94.64V59.95H94.38C94.38 60.26 94.15 60.44 93.78 60.44H88.43V58.40H91.71C91.99 58.40 92.18 58.59 92.18 58.89H92.46V56.36H92.18C92.18 56.57 91.94 56.81 91.71 56.81H88.43V54.98H93.73C94.01 54.98 94.20 55.28 94.20 55.47H94.41V52.89H94.20C94.20 53.07 94.01 53.35 93.73 53.36Z"/><path fill-rule="evenodd" clip-rule="evenodd" d="M59.26 62.06H62.54V61.78C62.24 61.78 62.07 61.52 62.07 61.29V57.77H66.54C71.16 57.77 71.02 51.48 66.54 51.48H59.26V51.74C59.47 51.74 59.75 51.93 59.75 52.18V61.29C59.76 61.55 59.54 61.78 59.26 61.78V62.06ZM62.07 53.24V55.96H66.26C68.02 55.96 68.05 53.24 66.26 53.24H62.07Z"/><path d="M42.39 62.06H39.53V61.78C39.76 61.78 40.04 61.62 40.04 61.31V54.08C40.04 53.84 39.89 53.71 39.53 53.59V53.36H42.85V53.59C42.64 53.59 42.36 53.87 42.59 54.13L47.31 58.89V54.06C47.31 53.77 47.11 53.64 46.82 53.59V53.36H49.68V53.59C49.45 53.59 49.2 53.87 49.2 54.06V61.29C49.2 61.52 49.40 61.78 49.71 61.78V62.06H46.62V61.78C47.01 61.78 47.06 61.48 46.71 61.12L41.92 56.36V61.31C41.92 61.59 42.20 61.78 42.39 61.78V62.06Z"/><path fill-rule="evenodd" clip-rule="evenodd" d="M19.13 12.34H18.27C16.17 12.34 14.48 10.63 14.48 8.51C14.48 6.40 16.17 4.69 18.27 4.69H19.08H19.13V11.49V12.34ZM19.08 2.43e-07L18.27 0L18.16 0.00C13.58 0.05 9.89 3.79 9.83 8.40L9.83 8.51C9.83 13.18 13.55 16.97 18.16 17.03L18.27 17.03H20.33C23.09 24.30 30.06 29.47 38.23 29.47C48.81 29.47 57.38 20.81 57.38 10.13V2.43e-07H23.77H19.08ZM23.77 11.31C24.37 18.85 30.61 24.77 38.23 24.77C46.24 24.77 52.73 18.22 52.73 10.13V4.69H23.77H23.73V10.13C23.73 10.53 23.74 10.92 23.77 11.31Z"/><path fill-rule="evenodd" clip-rule="evenodd" d="M100.65 12.34H101.51C103.61 12.34 105.30 10.63 105.30 8.51C105.30 6.40 103.61 4.69 101.51 4.69H100.70H100.65V11.49V12.34ZM100.70 0.00L101.51 0.00L101.62 0.00C106.20 0.05 109.89 3.79 109.95 8.40L109.95 8.51C109.95 13.18 106.23 16.97 101.62 17.03L101.51 17.03H99.45C96.69 24.30 89.72 29.47 81.55 29.47C70.97 29.47 62.40 20.81 62.40 10.13V0.00H96.01H100.70ZM96.01 11.31C95.41 18.85 89.16 24.78 81.55 24.78C73.54 24.78 67.05 18.22 67.05 10.13V4.69H96.01H96.05V10.13C96.05 10.53 96.04 10.92 96.01 11.31Z"/><path d="M59.89 36.30C59.15 35.59 56.71 31.44 51.22 31.44C45.74 31.44 42.65 34.82 38.70 37.26C36.40 38.68 35.09 38.10 35.09 38.10C35.09 38.10 39.21 42.30 46.67 42.56C54.13 42.82 54.50 37.28 59.89 36.30Z"/><path d="M59.89 36.30C60.63 35.59 63.07 31.44 68.56 31.44C74.04 31.44 77.13 34.82 81.09 37.26C83.38 38.68 84.69 38.10 84.69 38.10C84.69 38.10 80.57 42.30 73.11 42.56C65.65 42.82 65.28 37.28 59.89 36.30Z"/><ellipse cx="1.55" cy="58.31" rx="1.55" ry="1.57"/><ellipse cx="118.44" cy="58.31" rx="1.55" ry="1.57"/><path fill-rule="evenodd" clip-rule="evenodd" d="M11.90 52.11V61.19C11.89 61.54 11.82 61.68 11.45 61.76V62.04H17.85C21.61 61.95 22.91 59.46 22.96 56.90C22.93 53.60 21.40 52.25 19.71 51.71C18.57 51.39 17.59 51.46 11.45 51.46V51.76C11.68 51.81 11.81 51.85 11.90 52.11ZM14.27 53.22C14.27 55.07 14.27 58.85 14.27 60.28C17.75 60.28 20.59 60.70 20.59 56.90C20.59 52.51 17.94 53.31 14.27 53.22Z"/><path fill-rule="evenodd" clip-rule="evenodd" d="M30.56 53.22C28.14 53.22 26.19 55.19 26.19 57.63V57.81C26.19 60.25 28.14 62.23 30.56 62.23H31.86C34.27 62.23 36.23 60.25 36.23 57.81V57.63C36.23 55.19 34.27 53.22 31.86 53.22H30.56ZM31.44 54.86H31.02C29.53 54.86 28.32 56.08 28.32 57.58V57.81C28.32 59.32 29.53 60.54 31.02 60.54H31.44C32.93 60.54 34.14 59.32 34.14 57.81V57.58C34.14 56.08 32.93 54.86 31.44 54.86Z"/><metadata><c2pa:manifest>AAAWgmp1bWIAAAAeanVtZGMycGEAEQAQgAAAqgA4m3EDYzJwYQAAABZcanVtYgAAAEdqdW1kYzJtYQARABCAAACqADibcQN1cm46YzJwYToyYTBkYzMxMy1hZDdmLTQ1NWItYTM0Ny1hY2VkM2MxMTNkOGYAAAADl2p1bWIAAAApanVtZGMyYXMAEQAQgAAAqgA4m3EDYzJwYS5hc3NlcnRpb25zAAAAALxqdW1iAAAARGp1bWRjYm9yABEAEIAAAKoAOJtxE2MycGEuaW5ncmVkaWVudC52MwAAAAAYYzJzaKwdeb57vcXCnCpd9pPdv/4AAABwY2JvcqNpZGM6Zm9ybWF0bWltYWdlL3N2Zyt4bWxqaW5zdGFuY2VJRHgseG1wOmlpZDoxNThmZDcyNC05Mjc3LTQwODUtYWU5OC03MmIxYmQ5MzY0M2NscmVsYXRpb25zaGlwaHBhcmVudE9mAAAB4mp1bWIAAABBanVtZGNib3IAEQAQgAAAqgA4m3ETYzJwYS5hY3Rpb25zLnYyAAAAABhjMnNoybaPme6uoFuccbuz5xT7igAAAZljYm9yomdhY3Rpb25zgqJmYWN0aW9ua2MycGEub3BlbmVkanBhcmFtZXRlcnOha2luZ3JlZGllbnRzgaJjdXJseC1zZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmluZ3JlZGllbnQudjNkaGFzaFggedPPA7tbdA1hevkwg9d80XmS5Z+ms24MeEAivc6EDrGkZmFjdGlvbngdY29tLmFudGhyb3BpYy5jbGF1ZGUucHJvdmlkZWRqcGFyYW1ldGVyc6F4H2NvbS5hbnRocm9waWMub3JpZ2luLWNvbmZpZGVuY2VndW5rbm93bmtkZXNjcmlwdGlvbnhmQ2xhdWRlIHByb3ZpZGVkIHRoaXMgZmlsZSBhdCB0aGUgcmVxdWVzdCBvZiBhIHVzZXIgYW5kIG1heSBoYXZlIGNyZWF0ZWQgb3IgbW9kaWZpZWQgdGhlIGZpbGUgY29udGVudHMubXNvZnR3YXJlQWdlbnShZG5hbWVmQ2xhdWRlcmFsbEFjdGlvbnNJbmNsdWRlZPUAAADIanVtYgAAAEBqdW1kY2JvcgARABCAAACqADibcRNjMnBhLmhhc2guZGF0YQAAAAAYYzJzaBSyjJC0Ifb0vnLXE5xq0eUAAACAY2JvcqVjYWxnZnNoYTI1NmNwYWRMAAAAAAAAAAAAAAAAZGhhc2hYID1fAWHZLv+u6r2oNF2TRqV/yzHtCf8wHrFLYTnkLMGvZG5hbWVuanVtYmYgbWFuaWZlc3RqZXhjbHVzaW9uc4GiZXN0YXJ0GRY5Zmxlbmd0aBkeBAAAAj5qdW1iAAAAJ2p1bWRjMmNsABEAEIAAAKoAOJtxA2MycGEuY2xhaW0udjIAAAACD2Nib3KlY2FsZ2ZzaGEyNTZpc2lnbmF0dXJleE1zZWxmI2p1bWJmPS9jMnBhL3VybjpjMnBhOjJhMGRjMzEzLWFkN2YtNDU1Yi1hMzQ3LWFjZWQzYzExM2Q4Zi9jMnBhLnNpZ25hdHVyZWppbnN0YW5jZUlEeCx4bXA6aWlkOmU5ZTE2NjZiLWY4ODctNDJjZS1hYTk3LWMzZmMxNjE0ZDE3YXJjcmVhdGVkX2Fzc2VydGlvbnODomN1cmx4LXNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuaW5ncmVkaWVudC52M2RoYXNoWCB5088Du1t0DWF6+TCD13zReZLln6azbgx4QCK9zoQOsaJjdXJseCpzZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmFjdGlvbnMudjJkaGFzaFggMCNnooVQ3xiliI9XprRXgp+R8n39UWMaJ92uciLgd5qiY3VybHgpc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5oYXNoLmRhdGFkaGFzaFggZywxE+hjXbDiVqJ5N2EaP7XqTJSSiR54q6/+meGOld50Y2xhaW1fZ2VuZXJhdG9yX2luZm+jZG5hbWVvQW50aHJvcGljIEZpbGVzZ3ZlcnNpb25lMS4wLjBrc3BlY1ZlcnNpb25lMi40LjAAABA4anVtYgAAAChqdW1kYzJjcwARABCAAACqADibcQNjMnBhLnNpZ25hdHVyZQAAABAIY2JvctKEWQISogEmGCFZAgowggIGMIIBjaADAgECAhRA5aAK7sI50L64g/oGQgU9Z1UTADAKBggqhkjOPQQDAzBJMRcwFQYDVQQKEw5BbnRocm9waWMsIFBCQzEuMCwGA1UEAxMlQW50aHJvcGljIENvbnRlbnQgQ3JlZGVudGlhbHMgUm9vdCBDQTAeFw0yNjA4MDcxODQzNTZaFw0yODA4MDYxOTQzNTZaMEQxFzAVBgNVBAoTDkFudGhyb3BpYywgUEJDMSkwJwYDVQQDEyBBbnRocm9waWMgQ2xhdWRlIENvbnRlbnQgU2lnbmluZzBZMBMGByqGSM49AgEGCCqGSM49AwEHA0IABJh6CmvLUBgFFNU0vUKlOVtE6djd17L5SuwX0LemFisBM3dkd/3cyjxFA3Qo5S46fX0/ihY0VZ7mfb9KF703t5OjWDBWMA4GA1UdDwEB/wQEAwIHgDAVBgNVHSUEDjAMBgorBgEEAYPoXgIBMAwGA1UdEwEB/wQCMAAwHwYDVR0jBBgwFoAUzlHiBIFOZFsj+OPEz5o+nMHXXMIwCgYIKoZIzj0EAwMDZwAwZAIwMXMdFJ4BetLLVY7ORuE9noqbbAZOZn/aArXyTwFAZfKrPzxF2vPoJNf1+UCdg1XGAjBwX1zd9WGqYkqmL5SFqw1QySjr1zJfpJM9+1rdDwSPLMOPOjKuiXjoU/pUUeG9RwmhY3BhZFkNngAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPZYQDJGuwHOD1MgaKoXmv0oVu5z1cdiIFpJDvFIIbUThHhWOB4ExXdHsthZQ516ehmXYpvN6+gDSe9l16sNemzpVPU=</c2pa:manifest></metadata></svg>';
const logo = (cls = '') => `<span class="dp-logo ${cls}" role="img" aria-label="Don Puer">${LOGO_SVG}</span>`;
/* фільтр «нерівний край» для печаток і мазків, вставляється один раз */
const SVG_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <filter id="roughSeal" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="2.4"/></filter>
  <filter id="roughInk" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="3"/></filter>
</defs></svg>`;

/* ---------- лист у посуді: фактура під кожен чай ---------- */
function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
const LEAF_SHAPE = {
  shu(r) {
    const c = ['#3A2114', '#2E1A10', '#4A2A18', '#24140C'][Math.floor(r() * 4)];
    return r() < .55
      ? `<path d="M-9 -4 L-2 -8 L7 -6 L10 1 L4 6 L-6 5Z" fill="${c}"/><path d="M-5 -2 L4 -3 M-3 2 L5 1" stroke="#B07834" stroke-width="1.1" stroke-linecap="round" opacity=".8"/>`
      : `<path d="M-10 0 C-4 -4 5 -4 10 0 C4 3 -4 3 -10 0Z" fill="${c}"/>`;
  },
  shen(r) { const c = ['#6F6B3B', '#7D7442', '#5E5A31', '#8E7C46'][Math.floor(r() * 4)]; return `<path d="M-12 0 C-5 -5 5 -5 12 0 C5 4 -5 4 -12 0Z" fill="${c}"/><path d="M-11 0 H11" stroke="rgba(0,0,0,.25)" stroke-width=".8"/>`; },
  oolong(r) { const c = ['#4E5A2B', '#5F6A33', '#45502A', '#6B7438'][Math.floor(r() * 4)], R = 4 + r() * 2.4; return `<circle r="${R.toFixed(1)}" fill="${c}"/><path d="M${(-R * .55).toFixed(1)} -1 q${(R * .5).toFixed(1)} ${(-R * .7).toFixed(1)} ${R.toFixed(1)} 0" stroke="rgba(255,255,230,.22)" stroke-width="1" fill="none"/>`; },
  red(r) { const gold = r() < .7; return `<path d="M-12 2 C-6 -3 -1 4 4 -1 S10 1 12 -2" fill="none" stroke="#3A1B0F" stroke-width="2.8" stroke-linecap="round"/>${gold ? '<path d="M4 -1 S10 1 12 -2" fill="none" stroke="#D9A445" stroke-width="2.4" stroke-linecap="round"/>' : ''}`; },
  green(r) { const c = ['#C9C7A6', '#B9BE86', '#D8D5BC', '#A7B274'][Math.floor(r() * 4)]; return `<path d="M-11 0 C-4 -3 4 -3 11 0 C4 2.4 -4 2.4 -11 0Z" fill="${c}"/><path d="M-10 -.4 C-3 -2.6 3 -2.6 10 -.4" stroke="rgba(255,255,255,.55)" stroke-width=".7" fill="none"/>`; },
};
function leavesSVG(tea, bed, n = 15) {
  const r = rng(TK.indexOf(tea) * 97 + 11 + Math.round(bed.w));
  let out = '';
  for (let i = 0; i < n; i++) {
    const t = r() * 2 - 1, x = bed.cx + t * bed.w / 2, y = bed.y - Math.pow(Math.abs(t), 2) * bed.curve - r() * 7 - (i > n * .6 ? 5 : 0);
    const rot = Math.round(r() * 360), sc = (bed.s || 1) * (.85 + r() * .3);
    out += `<g class="lf" style="--dl:${(i * .045 + r() * .12).toFixed(2)}s;--dx:${Math.round((r() - .5) * 60)}px;--rz:${Math.round((r() - .5) * 300)}deg"><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${sc.toFixed(2)})">${LEAF_SHAPE[tea](r)}</g></g>`;
  }
  return out;
}

/* ---------- посуд: скляні силуети, рідина, лист, кришка ---------- */
const VDEF = {
  gaiwan: {
    clip: 'M68 116 H232 C232 168 196 208 150 208 C104 208 68 168 68 116Z', top: 116, bottom: 210, bed: { cx: 150, y: 203, w: 96, curve: 14, s: 1.25 },
    back: '<ellipse cx="150" cy="226" rx="98" ry="12" class="gl"/>',
    front: '<path d="M62 112 H238 C238 170 198 214 150 214 C102 214 62 170 62 112Z" class="gl"/><path d="M78 126 C82 160 98 186 120 198" class="hl"/><ellipse cx="150" cy="112" rx="88" ry="6" class="rim"/>',
    lid: '<path d="M70 112 C80 82 220 82 230 112Z" class="gl"/><ellipse cx="150" cy="112" rx="80" ry="5" class="rim"/><circle cx="150" cy="80" r="9" class="gl"/>', lidOpen: 'translate(66px,-38px) rotate(20deg)',
  },
  pot: {
    clip: 'M92 134 C94 118 206 118 208 134 C226 154 220 206 150 208 C80 206 74 154 92 134Z', top: 124, bottom: 210, bed: { cx: 150, y: 202, w: 104, curve: 10, s: 1.2 },
    back: '<path d="M86 142 C50 138 48 198 90 194" fill="none" class="gls" stroke-width="7"/>',
    front: '<path d="M84 128 C84 108 216 108 216 128 C236 150 230 212 150 214 C70 212 64 150 84 128Z" class="gl"/><path d="M214 150 C236 142 246 124 258 108 L265 115 C253 134 241 162 220 178Z" class="gl"/><path d="M98 140 C96 168 106 190 124 200" class="hl"/>',
    lid: '<ellipse cx="150" cy="114" rx="54" ry="8" class="gl"/><path d="M138 112 C138 96 162 96 162 112Z" class="gl"/>', lidOpen: 'translate(-92px,-26px) rotate(-22deg)',
  },
  xishi: {
    clip: 'M86 152 C86 120 214 120 214 152 C214 194 186 210 150 210 C114 210 86 194 86 152Z', top: 128, bottom: 212, bed: { cx: 150, y: 204, w: 100, curve: 10, s: 1.2 },
    back: '<path d="M82 146 C52 140 50 196 86 190" fill="none" class="gls" stroke-width="8"/>',
    front: '<path d="M78 152 C78 112 222 112 222 152 C222 198 190 218 150 218 C110 218 78 198 78 152Z" class="gl"/><path d="M220 150 C240 146 250 134 256 124 L263 130 C257 146 246 168 222 178Z" class="gl"/><path d="M94 148 C94 176 108 196 128 204" class="hl"/>',
    lid: '<path d="M106 124 C106 110 194 110 194 124Z" class="gl"/><circle cx="150" cy="104" r="8" class="gl"/>', lidOpen: 'translate(-92px,-20px) rotate(-20deg)',
  },
  tipod: {
    clip: 'M100 70 H200 V206 C200 211 196 214 190 214 H110 C104 214 100 211 100 206Z', top: 76, bottom: 214, bed: { cx: 150, y: 164, w: 60, curve: 4, s: 1.05 },
    back: '<path d="M204 92 C236 92 236 166 204 166" fill="none" class="gls" stroke-width="7"/>',
    front: '<path d="M96 66 H204 V206 C204 214 198 218 190 218 H110 C102 218 96 214 96 206Z" class="gl"/><rect x="112" y="72" width="76" height="98" rx="8" class="mesh"/><path d="M106 84 V196" class="hl"/>',
    lid: '<rect x="90" y="52" width="120" height="15" rx="6" class="gl"/><rect x="138" y="42" width="24" height="12" rx="4" class="gl"/>', lidOpen: 'translate(0px,-22px)',
  },
};
const VKEY_TYPE = { g120: ['gaiwan', .84], g150: ['gaiwan', 1], t200: ['pot', .9], t300: ['xishi', 1.04], c350: ['tipod', .86], p500: ['tipod', 1.02], f500: ['tipod', .96] };
function sceneSVG(id) {
  return `<svg class="scene" viewBox="0 26 300 226" aria-hidden="true"><defs>${Object.entries(VDEF).map(([k, d]) => `<clipPath id="${id}-${k}"><path d="${d.clip}"/></clipPath>`).join('')}</defs>
  <g class="steam"><path d="M128 70c-9-13 9-19 0-34"/><path d="M150 64c-9-13 9-19 0-34"/><path d="M172 70c-9-13 9-19 0-34"/></g>
  ${VK.map((vk) => { const [type, sc] = VKEY_TYPE[vk], d = VDEF[type]; return `<g class="v" data-vk="${vk}"><g transform="translate(150 232) scale(${sc}) translate(-150 -232)">
    ${d.back}<g class="leaves" data-bed="${type}"></g>
    <g class="pour"><path class="pw" d="M150 ${type === 'tipod' ? 6 : 18}V${d.bottom}"/><path class="pc" d="M150 ${type === 'tipod' ? 6 : 18}V${d.bottom}"/><path class="pc pc2" d="M151.2 ${type === 'tipod' ? 6 : 18}V${d.bottom}"/></g>
    <g clip-path="url(#${id}-${type})"><g class="liq" style="--h:${d.bottom - d.top + 4}px"><rect x="40" y="${d.top - 6}" width="220" height="${d.bottom - d.top + 20}"/><ellipse cx="150" cy="${d.top - 6}" rx="110" ry="4" class="surf"/>
      <g class="rip" data-cy="${d.top - 6}"><ellipse cx="150" cy="${d.top - 6}" rx="96" ry="5"/><ellipse cx="150" cy="${d.top - 6}" rx="96" ry="5"/><ellipse cx="150" cy="${d.top - 6}" rx="96" ry="5"/></g></g></g>
    ${d.front}<g class="lid" style="--open:${d.lidOpen}">${d.lid}</g></g></g>`; }).join('')}
  </svg>`;
}
function sceneUpdate(svg, E) {
  const vk = E.st.vessel, type = VKEY_TYPE[vk][0];
  $$('.v', svg).forEach((g) => {
    const on = g.dataset.vk === vk;
    g.classList.toggle('on', on);
    const lv = $('.leaves', g), key = on ? E.st.tea + vk : '';
    if (lv.dataset.key !== key) { lv.dataset.key = key; lv.innerHTML = on ? leavesSVG(E.st.tea, VDEF[type].bed) : ''; }
  });
}
/* ================= 1. Чабань ================= */
const FLAME = (s) => `<svg viewBox="0 0 20 30" style="height:${s}px" fill="currentColor" aria-hidden="true"><path d="M10 1c2 6 8 9 8 17a8 8 0 0 1-16 0c0-4 2-6 4-8 0 3 1 5 3 5-1-5 0-10 1-14z"/></svg>`;
const HUI = '<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M1 33V1h32M6 33V6h22v14H12V12h10"/></svg>';
const HAN_TIPS = ['清心', '品茗', '和静', '茶香', '雅韵'];
CONCEPTS.push({
  name: 'Чабань', idea: 'Дерев’яна таця і латунь: посуд у центрі змінюється, лист падає всередину, настій набирає колір чаю',
  mount(root, E) {
    root.innerHTML = `
<div class="c1-tray">
  ${['tl', 'tr', 'bl', 'br'].map((c) => `<span class="c1-corner c1-corner--${c}">${HUI}</span>`).join('')}
  <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="c1porc" cx=".5" cy=".15" r=".9"><stop offset="0" stop-color="#F3E8DA"/><stop offset=".6" stop-color="#D9C8B3"/><stop offset="1" stop-color="#A88F76"/></radialGradient></defs></svg>
  <div class="c1-controls">
    <div><h3>Вид чаю</h3><div class="c1-pebbles m-strip">${TK.map((k) => `<button class="c1-pebble" type="button" data-set="tea" data-v="${k}">${thumb(k)}${TEAS[k].label}</button>`).join('')}</div></div>
    <div><h3>Посуд і об’єм</h3><div class="c1-vessels">${VK.map((k) => { const v = VESSELS[k]; return `<button class="c1-ves brush" type="button" data-set="vessel" data-v="${k}" style="--s:${Math.min(1, (v.ml - 120) / 230).toFixed(2)}" data-m="${v.m}" aria-label="${v.label}">${vIcon(v.type)}<b>${v.ml} мл</b><small>${v.sub}</small></button>`; }).join('')}</div></div>
    <div><h3>Міцність</h3><div class="c1-flames">${SK.map((k, i) => `<button class="c1-flame brush" type="button" data-set="strength" data-v="${k}">${FLAME([24, 33, 42][i])}${STR[k].label}</button>`).join('')}</div>
      <p class="c1-gram">Листа в посуд: <b><span data-o="grams"></span> г</b></p></div>
  </div>
  <div class="c1-groove c1-groove--logo"><span class="c1-emblem">${logo()}</span></div>
  <div class="c1-head"><h2 data-o="title"></h2><p data-o="note"></p></div>
  <div class="c1-stage">
    <dl class="c1-params">
      <div><dt>Лист</dt><dd><span data-o="grams"></span><small>г</small></dd><p data-o="gramsSub"></p></div>
      <div><dt>Вода</dt><dd data-o="temp"></dd><p data-o="tempSub"></p></div>
      <div><dt>Промивка</dt><dd data-o="rinse"></dd><p data-o="rinseSub"></p></div>
    </dl>
    <div class="c1-vessel">
      <div class="c1-scene">${sceneSVG('c1s')}</div>
      <span class="c1-label" data-o="label"></span>
      <div class="c1-time" data-o="time"></div>
      <div class="c1-btns"><button class="c1-go" type="button" data-act="toggle" data-o="btn"></button><button class="c1-reset" type="button" data-act="reset">Скинути</button></div>
    </div>
    <div class="c1-pours"><div class="c1-poursh"><h4 data-o="listTitle"></h4><span class="c1-count" aria-live="polite"></span></div><div class="c1-cups" data-list></div></div>
  </div>
  <div class="c1-groove c1-groove--knot" aria-hidden="true"><svg viewBox="0 0 60 16" fill="none" stroke="currentColor" stroke-width="1.1"><path d="M30 2l6 6-6 6-6-6z"/><path d="M30 5.5l2.5 2.5-2.5 2.5-2.5-2.5z" fill="currentColor" stroke="none"/><path d="M2 8h18M40 8h18" stroke-linecap="round"/><circle cx="21.5" cy="8" r="1"/><circle cx="38.5" cy="8" r="1"/></svg></div>
  <div class="c1-tipsh"><h3>Тонкощі для новачків</h3><em data-o="tipsMode"></em></div>
  <div class="c1-scrolls" data-tips></div>
  <p class="c1-src">Цифри звірені з рекомендаціями на картках чаю donpuer.com.</p>
</div>`;
    const scene = $('.scene', root), count = $('.c1-count', root);
    let prevDone = new Set(), phase = 'idle', pourT = 0, lastRip = 0;
    /* брижі від дотику чи наведення: коло на поверхні настою під курсором */
    const ripple = (e, big) => {
      if (RM || (root.dataset.phase === 'idle' && !root.classList.contains('is-tap'))) return;
      const now = performance.now(); if (!big && now - lastRip < 280) return; lastRip = now;
      const g = $('.v.on .rip', scene); if (!g) return;
      const m = g.getScreenCTM(); if (!m) return;
      const pt = scene.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const x = Math.max(80, Math.min(220, pt.matrixTransform(m.inverse()).x));
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
      el.setAttribute('cx', x.toFixed(1)); el.setAttribute('cy', g.dataset.cy); el.setAttribute('rx', big ? 70 : 44); el.setAttribute('ry', big ? 4.5 : 3.2);
      el.setAttribute('class', 'rx'); el.addEventListener('animationend', () => el.remove());
      g.appendChild(el);
    };
    const sc = $('.c1-scene', root);
    sc.addEventListener('pointermove', (e) => ripple(e, false));
    let tapT = 0;
    sc.addEventListener('pointerdown', (e) => {
      /* тап по посуду: коротка струя, вода і брижі навіть до старту таймера */
      if (!RM && root.dataset.phase === 'idle') {
        root.classList.add('is-tap', 'is-pouring'); clearTimeout(tapT);
        tapT = setTimeout(() => { root.classList.remove('is-pouring'); tapT = setTimeout(() => root.classList.remove('is-tap'), 1800); }, 1500);
        setTimeout(() => ripple(e, true), 700);
      } else ripple(e, true);
    });
    wire(root, E, {
      pour: (p) => `<button class="c1-cup${p.done ? ' is-done' : ''}${p.cur ? ' is-cur' : ''}${p.done && !prevDone.has(p.i) ? ' is-just' : ''}" type="button" data-pour="${p.i}" aria-label="${p.name}, ${p.label}${p.done ? ', готово' : ''}">
        <span class="c1-piala"><svg viewBox="0 0 56 36" aria-hidden="true"><defs><clipPath id="c1p${p.i}"><path d="M6 7h44c0 14-9.5 23-22 23S6 21 6 7z"/></clipPath></defs>
          <ellipse class="sh" cx="28" cy="33" rx="13" ry="2.2"/><path class="in" d="M6 7h44c0 14-9.5 23-22 23S6 21 6 7z"/>
          <g clip-path="url(#c1p${p.i})"><g class="lvl"><path class="tea" d="M-28 9q7-2.4 14 0t14 0 14 0 14 0 14 0 14 0 14 0V44H-28z"/><path class="gl" d="M12 12q8-2 16 0"/></g></g>
          <path class="rim" d="M5 6.5h46c0 15-10.2 24.5-23 24.5S5 21.5 5 6.5z"/><ellipse class="lip" cx="28" cy="6.5" rx="23" ry="1.8"/></svg></span>
        <span class="c1-cupt"><span>${p.name}</span><i class="bar"></i></span><b>${p.label}</b></button>`,
      tip: ([h, d], i) => `<article class="c1-scroll"><div class="c1-paper"><span class="han" aria-hidden="true">${HAN_TIPS[i % 5]}</span><span class="n" aria-hidden="true">${'一二三四五'[i]}</span><b>${esc(h.replace(/\.$/, ''))}</b><p>${esc(d)}</p></div></article>`,
      paint: (E2) => {
        const ph = E2.tm.phase;
        if (ph === 'running' && phase !== 'running' && !RM) { root.classList.add('is-pouring'); clearTimeout(pourT); pourT = setTimeout(() => root.classList.remove('is-pouring'), 2600); }
        if (ph !== 'running' && phase === 'running') { clearTimeout(pourT); root.classList.remove('is-pouring'); }
        if (ph === 'running') root.classList.remove('is-tap');
        phase = ph;
      },
      render: (E2) => { sceneUpdate(scene, E2); prevDone = new Set(E2.st.done); count.textContent = `${E2.st.done.size} / ${E2.pours().length}`; },
    });
  },
});
/* ================= 2. Вечірня церемонія ================= */
const C2_FRAG = `
void main(){
  vec2 uv=gl_FragCoord.xy/R; float ar=R.x/R.y; float t=T;
  vec2 p=vec2((uv.x-.5)*ar,uv.y);
  vec2 q=p-vec2(0.,.38);
  float n=fbm(q*2.1+vec2(t*.045,-t*.07));
  float n2=fbm(q*3.3-vec2(t*.06,t*.035)+n*1.4);
  float r=length(q*vec2(1.,1.12));
  float breathe=.86+.1*sin(t*.55)+.04*sin(t*1.63+1.);
  float core=exp(-r*r*7.5)*breathe;
  float aur=smoothstep(.25,.85,n2)*exp(-r*r*3.4);
  float g=(core*.8+aur*.55)*(.75+U.x*.5);
  vec3 col=mix(vec3(.42,.12,.04),vec3(.96,.6,.24),clamp(core*1.25+n2*.25,0.,1.));
  col=mix(col,vec3(1.,.84,.55),core*core*.45);
  float edge=smoothstep(0.,.2,uv.x)*smoothstep(1.,.8,uv.x)*smoothstep(0.,.16,uv.y)*smoothstep(1.,.84,uv.y);
  float rv=length((uv-vec2(.5,.4))*vec2(ar,1.)); float a=clamp(g*.6,0.,.82)*edge*(1.-smoothstep(.26,.5,rv));
  float h=max(0.,uv.y-.6);
  vec2 sp=vec2(p.x*3.,uv.y*2.3-t*.3);
  float d1=fbm(sp+vec2(fbm(sp*1.3+t*.08)*1.3,0.));
  float sw=p.x+(d1-.5)*h*1.3+sin(uv.y*8.-t*1.1)*.05*h;
  float w=.06+h*.42;
  float col1=1.-smoothstep(0.,w,abs(sw));
  float ridge=1.-abs(fbm(sp*1.7+vec2(.3,-t*.18))*2.-1.); ridge=ridge*ridge*ridge;
  float sm=col1*(smoothstep(.38,.78,d1)*.55+ridge*.75)*smoothstep(0.,.07,h)*(1.-smoothstep(.16,.38,h))*U.y*edge;
  float sa=clamp(sm*.45,0.,.5);
  vec3 o=col*a*(1.-sa)+vec3(.97,.91,.84)*sa;
  gl_FragColor=vec4(o,a+sa*(1.-a));
}`;
CONCEPTS.push({
  name: 'Вечірня церемонія', idea: 'Камерний вечір: вибір чаю великими словами з фото листа, посуд наповнюється при свічковому світлі, поради як субтитри',
  mount(root, E) {
    const arrow = (d) => `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
    const OCT = 'M15 1.5h24l13.5 13.5v24L39 52.5H15L1.5 39V15z';
    const corner = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><path d="M1 23V1h22"/><path d="M5 23V5h18" opacity=".5"/></svg>';
    root.innerHTML = `
<div class="c2-wrap">
  <aside class="c2-menu">
    <div class="c2-group"><h3>Вид чаю</h3><div class="c2-teas m-strip">${TK.map((k) => `<button class="c2-tea" type="button" data-set="tea" data-v="${k}">${thumb(k)}<span>${TEAS[k].label}</span></button>`).join('')}</div></div>
    <div class="c2-group"><h3>Посуд і об’єм</h3><div class="c2-row m-strip">${VK.map((k) => `<button class="c2-ves brush" type="button" data-set="vessel" data-v="${k}" data-m="${VESSELS[k].m}">${VESSELS[k].label.replace(/ (\d+) мл/, ' $1\u00A0мл')}</button>`).join('')}</div></div>
    <div class="c2-group"><h3>Міцність</h3><div class="c2-flames">${SK.map((k, i) => `<button type="button" data-set="strength" data-v="${k}">${FLAME([22, 30, 38][i])}${STR[k].label}</button>`).join('')}</div></div>
    <div class="c2-sign">${logo()}<i aria-hidden="true"></i></div>
  </aside>
  <div class="c2-result">
    <div class="c2-title"><h2 data-o="title"></h2><p class="note" data-o="note"></p></div>
    <div class="c2-stage">
      <div class="c2-altar">
        <span class="c2-glow" aria-hidden="true"></span><canvas class="c2-fx" aria-hidden="true"></canvas>
        <div class="c2-scene">${sceneSVG('c2s')}</div>
        <span class="c2-table" aria-hidden="true"></span>
      </div>
      <div class="c2-time"><span data-o="label"></span><span data-o="time"></span>
        <svg class="c2-stroke" viewBox="0 0 220 10" preserveAspectRatio="none" aria-hidden="true"><path d="M2 6C40 2 90 3 130 4s66 2 86-1c3 1 3 3 0 4-24 3-60 1-100 1S28 10 4 8C1 8 0 7 2 6z"/></svg>
        <div class="c2-ctl"><button class="c2-go" type="button" data-act="toggle" data-o="btn"></button><button class="c2-rst" type="button" data-act="reset">Скинути</button></div></div>
    </div>
    <dl class="c2-params">
      ${[['Лист', '<span data-o="grams"></span> г', 'gramsSub'], ['Вода', '<span data-o="temp"></span>', 'tempSub'], ['Промивка', '<span data-o="rinse"></span>', 'rinseSub']].map(([t, v, sub]) => `<div><span class="c2-cn c2-cn--a">${corner}</span><span class="c2-cn c2-cn--b">${corner}</span><dt>${t}</dt><dd>${v}</dd><p data-o="${sub}"></p></div>`).join('')}
    </dl>
    <div class="c2-pours"><p class="c2-listtitle" data-o="listTitle"></p><div class="c2-roman" data-list></div></div>
  </div>
</div>
<section class="c2-subs" aria-label="Тонкощі для новачків">
  <div class="c2-subh"><h3>Тонкощі для новачків</h3><p class="mode" data-o="tipsMode"></p></div>
  <div class="c2-frame"><span class="c2-cn c2-cn--a">${corner}</span><span class="c2-cn c2-cn--b">${corner}</span><div class="c2-line" data-tips aria-live="polite"></div>
    <div class="c2-bar"><i></i></div></div>
  <div class="c2-subnav"><button type="button" data-dir="-1" aria-label="Попередня порада">${arrow('M10 3 5 8l5 5')}</button><span data-count></span><button type="button" data-dir="1" aria-label="Наступна порада">${arrow('M6 3l5 5-5 5')}</button></div>
</section>`;
    let cur = 0, prevDone = new Set();
    /* «Light Amber Aurora + Smoke»: один легкий шейдер за посудом: свічкове сяйво і шовкова пара під час таймера */
    const altar = $('.c2-altar', root), cv = $('.c2-fx', root);
    const layer = RM ? null : glLayer(cv, C2_FRAG, .75);
    if (layer) {
      altar.classList.add('has-gl');
      let smoke = 0, glow = 0;
      FX.add(1, cv, (t, dt) => {
        const run = root.dataset.phase === 'running' ? 1 : 0;
        smoke += (run - smoke) * Math.min(1, dt * (run ? .9 : 1.6));
        glow += (E.frac() - glow) * Math.min(1, dt * 2);
        layer.draw(t, [glow, smoke, 0, 0]);
      });
    }
    const line = $('[data-tips]', root), bar = $('.c2-bar i', root), scene = $('.scene', root);
    const show = (n) => {
      const subs = $$('.c2-sub', line); if (!subs.length) return;
      cur = (n + subs.length) % subs.length;
      subs.forEach((s, i) => { s.classList.toggle('is-on', i === cur); s.setAttribute('aria-hidden', String(i !== cur)); });
      $('[data-count]', root).textContent = `${cur + 1} / ${subs.length}`;
      bar.classList.remove('run'); void bar.offsetWidth; if (!RM) bar.classList.add('run');
    };
    bar.addEventListener('animationend', () => show(cur + 1));
    $$('[data-dir]', root).forEach((b) => b.addEventListener('click', () => show(cur + Number(b.dataset.dir))));
    wire(root, E, {
      pour: (p) => `<button class="c2-rn${p.done ? ' is-done' : ''}${p.cur ? ' is-cur' : ''}${p.done && !prevDone.has(p.i) ? ' is-just' : ''}" type="button" data-pour="${p.i}" aria-label="${p.name}, ${p.label}${p.done ? ', готово' : ''}"><span class="w"><svg viewBox="0 0 54 54" aria-hidden="true"><path class="o" d="${OCT}"/><path class="p" pathLength="100" d="${OCT}"/><path class="i" d="M17 6h20l11 11v20L37 48H17L6 37V17z"/></svg><b>${ROMAN[p.i]}</b></span><span class="t">${p.label}</span></button>`,
      tip: ([h, d]) => { let n = 0; const W = (t) => esc(t).split(' ').map((w) => `<span class="w" style="--i:${n++}">${w}</span>`).join(' '); return `<p class="c2-sub"><b>${W(h)}</b> ${W(d)}</p>`; },
      afterTips: () => show(0),
      render: (E2) => { sceneUpdate(scene, E2); prevDone = new Set(E2.st.done); },
    });
  },
});
/* ================= 3. Чайний сад ================= */
const C3CN = '<svg viewBox="0 0 30 30" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" aria-hidden="true"><path d="M1 29V9a8 8 0 0 1 8-8h20"/><path d="M6 29V12a6 6 0 0 1 6-6h4a3 3 0 0 1 0 6h-2"/></svg>';
const C3LEAF = 'M6 30C6 13.5 18 4.5 31.5 4.5c0 15-9 27-25.5 25.5z';
/* тонкі лінійні іконки справжнього посуду */
const VLINE = {
  gaiwan: '<path d="M24 7.5v-2"/><circle cx="24" cy="4" r="1.6"/><path d="M12.5 15c1.5-5 21.5-5 23 0"/><path d="M10 15.5h28c0 8.5-5.8 14-14 14s-14-5.5-14-14z"/><path d="M15 33.5h18M12 33.5c0 1.6 2 2.5 4 2.5h16c2 0 4-.9 4-2.5"/>',
  pot: '<circle cx="23" cy="7" r="1.6"/><path d="M17 12.5c1-3.2 11-3.2 12 0"/><path d="M14 13.5h18c5 2.5 8 7 8 11.5 0 6-7 10-17 10S6 31 6 25c0-4.5 3-9 8-11.5z"/><path d="M39.5 21l6-5.5M40 26l6-10.5"/><path d="M7 17.5c-4.5 1-5 10 0.5 11"/>',
  xishi: '<circle cx="23" cy="9.5" r="1.6"/><path d="M16 14.5c.8-2.8 13.2-2.8 14 0"/><path d="M8 24c0-6 6.5-9.5 15-9.5S38 18 38 24c0 7-6 11.5-15 11.5S8 31 8 24z"/><path d="M37.5 22.5l7-4M38 27l6.5-8.5"/><path d="M8.5 19.5c-4 .5-4.5 8.5 0 9"/>',
  tipod: '<rect x="12" y="4" width="20" height="4" rx="1.5"/><path d="M13 8h18v25.5c0 1.6-1.2 2.5-2.6 2.5H15.6c-1.4 0-2.6-.9-2.6-2.5z"/><path d="M16.5 11v12.5h11V11" stroke-dasharray="1.4 2"/><path d="M31 13c6 0 6 13 0 13"/>',
};
const vLine = (type, cls = '') => `<svg class="${cls}" viewBox="0 0 48 40" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${VLINE[type]}</svg>`;
/* «Live Ink / Tea Nectar»: повільне перетікання чаю й туші у фоні правого блоку */
const C3_FRAG = `
void main(){
  vec2 uv=gl_FragCoord.xy/R; float ar=R.x/R.y;
  vec2 p=vec2(uv.x*ar,uv.y)*1.5; float t=T*.032;
  vec2 q=vec2(fbm(p+vec2(0.,t)),fbm(p+vec2(5.2,1.3)-t));
  vec2 r=vec2(fbm(p+3.4*q+vec2(1.7,9.2)+t*1.4),fbm(p+3.4*q+vec2(8.3,2.8)-t*1.1));
  float f=fbm(p+3.*r);
  vec3 tea=vec3(.80,.53,.28), red=vec3(.52,.19,.08), ink=vec3(.04,.03,.025);
  vec3 c=mix(red,tea,clamp(f*f*2.2,0.,1.));
  float inkK=clamp(length(q)*1.1-.55,0.,1.);
  c=mix(c,ink,inkK);
  float a=smoothstep(.3,.88,f)*.46+inkK*.3;
  vec2 pc=(uv-vec2(.5,.6))*vec2(ar,1.);
  a*=mix(.4,1.,smoothstep(.1,.34,length(pc)));
  gl_FragColor=vec4(c*a,a);
}`;
const CLOUD = '<svg viewBox="0 0 120 60" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><path d="M8 44c0-10 12-14 20-8 2-12 20-16 28-6 6-10 24-8 26 4 10-4 22 4 18 14H14c-4 0-6-2-6-4z"/><path d="M34 44c0-6 8-8 12-4M62 44c0-7 10-9 14-3"/><path d="M28 36c-6-4-2-12 4-10M56 30c-4-6 4-12 9-7"/></svg>';
CONCEPTS.push({
  name: 'Чайний сад', idea: 'Тепла органіка Don Puer: настій хвилями набирається в колі, листя тихо падає, поради перевертаються як картки',
  mount(root, E) {
    const LEAVES = Array.from({ length: 12 }, (_, i) => {
      const a = i * 30, rad = (a - 90) * Math.PI / 180, x = 150 + 134 * Math.cos(rad), y = 150 + 134 * Math.sin(rad);
      return `<path class="lf" data-lf="${i}" d="M-6 0C-6 -6 0 -10 6 -10C6 -4 2 1 -6 0z" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a + 45})"/>`;
    }).join('');
    const WAVE = (y, amp) => `M0 ${y} Q 25 ${y - amp} 50 ${y} T 100 ${y} T 150 ${y} T 200 ${y} T 250 ${y} T 300 ${y} T 350 ${y} T 400 ${y} T 450 ${y} T 500 ${y} V 420 H 0 Z`;
    const mob = matchMedia('(max-width: 640px)').matches;
    const FALL = Array.from({ length: mob ? 6 : 10 }, (_, i) => {
      const h = (n) => { const v = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return v - Math.floor(v); }, r = h(i + 1), r2 = h(i * 7 + 3);
      return `<i style="--x:${(4 + (i * 97 % 92)).toFixed(0)}%;--s:${(12 + r * 12).toFixed(0)}px;--dur:${(11 + r2 * 8).toFixed(1)}s;--del:${(-h(i * 3 + 11) * 18).toFixed(1)}s;--sw:${(2.6 + r * 2).toFixed(1)}s;--drift:${Math.round((r2 - .5) * 120)}px;--o:${(.28 + r * .3).toFixed(2)};--c:${['#E0AA62', '#B98A4E', '#8C9A5B', '#C46F3E'][i % 4]}">${leafIcon()}</i>`;
    }).join('');
    root.innerHTML = `
<div class="c3-bento">
  <div class="c3-pick">
    <span class="c3-cn c3-cn--tr" aria-hidden="true">${C3CN}</span><span class="c3-cn c3-cn--bl" aria-hidden="true">${C3CN}</span>
    <div class="c3-brand">${logo()}<span>Калькулятор<br>заварювання</span></div>
    <div><h3>Вид чаю</h3><div class="c3-teas m-strip">${TK.map((k) => `<button class="c3-tea" type="button" data-set="tea" data-v="${k}">${thumb(k)}${TEAS[k].label}</button>`).join('')}</div></div>
    <div><h3>Посуд і об’єм</h3><div class="c3-vessels">${VK.map((k) => { const v = VESSELS[k], ty = VKEY_TYPE[k][0]; return `<button class="c3-ves" type="button" data-set="vessel" data-v="${k}" style="--s:${Math.min(1, (v.ml - 120) / 230).toFixed(2)}" data-m="${v.m}" aria-label="${v.label}"><span class="ic">${vLine(ty)}</span><b>${v.ml}\u00A0мл</b><small>${v.sub}</small></button>`; }).join('')}</div></div>
    <div><h3>Міцність</h3><div class="c3-str">${SK.map((k, i) => `<button type="button" data-set="strength" data-v="${k}"><span>${leafIcon().repeat(i + 1)}</span>${STR[k].label}</button>`).join('')}</div></div>
  </div>
  <div class="c3-res">
    <canvas class="c3-ink" aria-hidden="true"></canvas>
    <div class="c3-fall" aria-hidden="true">${RM ? '' : FALL}</div>
    <span class="c3-cloud c3-cloud--a">${CLOUD}</span><span class="c3-cloud c3-cloud--b">${CLOUD}</span>
    <span class="c3-cn c3-cn--tl" aria-hidden="true">${C3CN}</span><span class="c3-cn c3-cn--br" aria-hidden="true">${C3CN}</span><span class="c3-han" aria-hidden="true">普洱</span>
    <div class="c3-title"><h2 data-o="title"></h2></div><p class="note" data-o="note"></p>
    <div class="c3-vchip" aria-live="polite"><span class="ic"></span><span class="lb"></span></div>
    <div class="c3-pot">
      <svg viewBox="0 0 300 300" aria-hidden="true"><defs><clipPath id="c3c"><circle cx="150" cy="150" r="112"/></clipPath>
        <radialGradient id="c3shine" cx=".35" cy=".25" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".5" stop-color="#fff" stop-opacity=".03"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
        <circle cx="150" cy="150" r="112" fill="rgba(246,236,225,.05)"/>
        <g clip-path="url(#c3c)"><g class="water"><g class="slosh"><path class="wave b" d="${WAVE(46, 7)}" transform="translate(0 -5)"/><path class="wave" d="${WAVE(46, 10)}"/></g></g></g>
        <circle cx="150" cy="150" r="112" class="shine"/>
        <circle cx="150" cy="150" r="112" fill="none" stroke="rgba(224,170,98,.4)" stroke-width="1.5"/>
        <circle cx="150" cy="150" r="120" fill="none" stroke="rgba(224,170,98,.16)" stroke-width="1" stroke-dasharray="2 5"/>
        <g>${LEAVES}</g></svg>
      <div class="c3-face"><span data-o="label"></span><span data-o="time"></span></div>
    </div>
    <div class="c3-ctl"><button class="c3-go" type="button" data-act="toggle" data-o="btn"></button><button class="c3-rst" type="button" data-act="reset">Скинути</button></div>
    <dl class="c3-chips">
      <div><dt>Лист</dt><dd><span data-o="grams"></span> г</dd><p data-o="gramsSub"></p></div>
      <div><dt>Вода</dt><dd data-o="temp"></dd><p data-o="tempSub"></p></div>
      <div><dt>Промивка</dt><dd data-o="rinse"></dd><p data-o="rinseSub"></p></div>
    </dl>
    <div class="c3-stem"><h4 data-o="listTitle"></h4><div class="c3-stemrow" data-list></div></div>
  </div>
  <section class="c3-tips"><div class="head"><h3>Тонкощі для новачків</h3><span data-o="tipsMode"></span></div><p class="hint"><span class="d">Торкніться картки, щоб перевернути.</span><span class="m">Гортайте вбік, торкніться картки, щоб перевернути.</span></p><div class="c3-cards" data-tips></div><div class="c3-dots" aria-hidden="true"></div></section>
</div>`;
    const tips = $('[data-tips]', root), res = $('.c3-res', root), vchip = $('.c3-vchip', root);
    /* шейдер туші: власна роздільність 0.5, ~30 кадрів/с, лише коли концепт активний і блок на екрані */
    const ink = RM ? null : glLayer($('.c3-ink', root), C3_FRAG, .5);
    if (ink) { res.classList.add('has-ink'); let lt = -1; FX.add(2, $('.c3-ink', root), (t) => { if (t - lt < 1 / 30) return; lt = t; ink.draw(t); }); }
    /* spotlight за курсором на картках порад */
    tips.addEventListener('pointermove', (e) => {
      const c = e.target.closest('.c3-flip'); if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', `${e.clientX - r.left}px`); c.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
    /* дотик: spotlight спалахує під пальцем; крапки каруселі слідкують за прокруткою */
    tips.addEventListener('pointerdown', (e) => {
      const c = e.target.closest('.c3-flip'); if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', `${e.clientX - r.left}px`); c.style.setProperty('--my', `${e.clientY - r.top}px`);
      c.classList.add('is-press'); clearTimeout(c._pt); c._pt = setTimeout(() => c.classList.remove('is-press'), 650);
    });
    const dots = $('.c3-dots', root);
    let dotRaf = 0;
    const syncDots = () => {
      dotRaf = 0;
      const cards = $$('.c3-flip', tips); if (!cards.length) return;
      if (dots.children.length !== cards.length) dots.innerHTML = cards.map(() => '<i></i>').join('');
      const mid = tips.scrollLeft + tips.clientWidth / 2;
      let best = 0, bd = 1e9;
      cards.forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
      [...dots.children].forEach((d, i) => d.classList.toggle('on', i === best));
    };
    tips.addEventListener('scroll', () => { if (!dotRaf) dotRaf = requestAnimationFrame(syncDots); }, { passive: true });
    tips.addEventListener('click', (e) => {
      const c = e.target.closest('.c3-flip'); if (!c) return;
      const on = c.classList.toggle('is-flipped'); c.setAttribute('aria-pressed', String(on));
    });
    if (matchMedia('(hover: hover)').matches && !RM) {
      tips.addEventListener('pointermove', (e) => {
        const c = e.target.closest('.c3-flip'); if (!c) return;
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.classList.add('is-tilt'); c.style.setProperty('--ry', `${(x * 14).toFixed(1)}deg`); c.style.setProperty('--rx', `${(-y * 12).toFixed(1)}deg`);
      });
      tips.addEventListener('pointerout', (e) => {
        const c = e.target.closest('.c3-flip'); if (!c || c.contains(e.relatedTarget)) return;
        c.classList.remove('is-tilt'); c.style.setProperty('--ry', '0deg'); c.style.setProperty('--rx', '0deg');
      });
    }
    const setH = () => res.style.setProperty('--H', `${res.offsetHeight + 60}px`);
    if ('ResizeObserver' in window) new ResizeObserver(setH).observe(res);
    const lfs = $$('[data-lf]', root);
    let prevDone = new Set();
    wire(root, E, {
      pour: (p) => `<button class="c3-sl${p.done ? ' is-done' : ''}${p.cur ? ' is-cur' : ''}${p.done && !prevDone.has(p.i) ? ' is-just' : ''}" type="button" data-pour="${p.i}" aria-label="${p.name}, ${p.label}${p.done ? ', готово' : ''}"><span class="lw"><svg viewBox="0 0 36 36" aria-hidden="true"><defs><clipPath id="c3l${p.i}"><path d="${C3LEAF}"/></clipPath></defs><path class="bg" d="${C3LEAF}"/><g clip-path="url(#c3l${p.i})"><g class="lvl"><path class="liq" d="M-40 6q5-2.6 10 0t10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0V44H-40z"/><path class="crest" d="M-40 6q5-2.6 10 0t10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0"/></g></g><path class="rib" d="M6 30 22 14M12 24h5M16 20v-5"/><path class="ol" d="${C3LEAF}"/></svg></span>${p.label}</button>`,
      tip: ([h, d], i, a, E2) => `<button class="c3-flip" type="button" aria-pressed="false"><span class="in"><span class="f"><span class="spot" aria-hidden="true"></span><span class="han" aria-hidden="true">${HAN_TIPS[i % 5]}</span><span class="n" aria-hidden="true">${'一二三四五'[i]}</span><b>${esc(h.replace(/\.$/, ''))}</b><span class="ctx">${thumb(E2.st.tea, 'mini')}${TEAS[E2.st.tea].label} · ${VESSELS[E2.st.vessel].word}</span><small>${'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3 8a5 5 0 0 1 9-3M13 8a5 5 0 0 1-9 3M12 2v3H9M4 14v-3h3"/></svg>'}Переверніть</small></span><span class="b"><span class="n" aria-hidden="true">${'一二三四五'[i]}</span>${esc(d)}<span class="ctx">${TEAS[E2.st.tea].label} · ${VESSELS[E2.st.vessel].label.replace(/ (\d+) мл/, ' $1\u00A0мл')}</span></span></span></button>`,
      render: (E2) => {
        prevDone = new Set(E2.st.done);
        tips.dataset.n = E2.tips().length;
        setTimeout(syncDots, 260);
        const vk = E2.st.vessel;
        if (vchip.dataset.vk !== vk) {
          const first = !vchip.dataset.vk; vchip.dataset.vk = vk;
          const put = () => { $('.ic', vchip).innerHTML = vLine(VKEY_TYPE[vk][0]); $('.lb', vchip).textContent = VESSELS[vk].label.replace(/ (\d+) мл/, ' $1\u00A0мл'); };
          if (first || RM) put(); else { vchip.classList.add('is-out'); setTimeout(() => { put(); vchip.classList.remove('is-out'); }, 200); }
        }
      },
      paint(E2, f) { const n = E2.tm.phase === 'done' ? 12 : Math.floor(f * 12 + 0.0001); lfs.forEach((l, i) => l.classList.toggle('on', i < n)); },
    });
    setH();
  },
});

window.DPCalc = { CONCEPTS, makeEngine, FX, SVG_DEFS, TEAS, VESSELS, STR, PHOTO_DATA, LOGO_SVG,
  /* для нативних варіантів 4–6 (js/native-calc-kit.js): ті самі дані й геометрія, без змін у 1–3 */
  LIQ, VDEF, VKEY_TYPE, LEAF_SHAPE, VICON, PHOTO_ALT };
})();
