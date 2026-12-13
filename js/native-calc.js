/* ================= Калькулятор: нативні варіанти 4–6 (donpuer.com) =================
   Крок 1: лише каркас. Кожен варіант уже підключений до спільного рушія makeEngine()
   (ті самі дані TEAS / VESSELS, таймер, проливи), але без фінального візуалу.
   Класи тільки з префіксом dp-calc-, кольори тільки з css/native-tokens.css. */
(() => {
'use strict';
const C = window.DPCalc;
if (!C) return;
const { TEAS, VESSELS, STR } = C;
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* опис нових варіантів: дані окремо від розмітки */
const NATIVE_CALCS = [
  { key: 'shop', name: 'Магазинний стандарт', short: 'Магазин', idea: 'Біла картка #FFFFFF у стилі карток donpuer.com, максимально непомітна інтеграція.', step: 3 },
  { key: 'bar', name: 'Теплий чайний бар', short: 'Чайний бар', idea: 'Кремовий editorial (#FAF6F2), більше повітря, крупна типографіка, плавна шкала проливів.', step: 4 },
  { key: 'focus', name: 'Фокус на заварюванні', short: 'Фокус', idea: 'Компактний split-screen: швидкі контроли і центральна сцена посуду з таймером, під 360px.', step: 5 },
];

function mountDraft(root, E, d, n) {
  root.classList.add('dp-native', 'dp-calc', `dp-calc--${d.key}`);
  const chips = (k, list, label) => `<div class="dp-calc-row" role="group" aria-label="${label}"><span class="dp-calc-k">${label}</span>${list.map(([v, l]) => `<button type="button" class="dp-calc-chip" data-k="${k}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`;
  root.innerHTML = `
<div class="dp-calc-draft">
  <p class="dp-calc-badge">Варіант ${n} · ${esc(d.name)} · каркас</p>
  <p class="dp-calc-idea">${esc(d.idea)} Фінальний вигляд з’явиться на кроці ${d.step}.</p>
  ${chips('tea', Object.keys(TEAS).map((k) => [k, TEAS[k].label]), 'Чай')}
  ${chips('vessel', Object.keys(VESSELS).map((k) => [k, VESSELS[k].label]), 'Посуд')}
  ${chips('strength', Object.keys(STR).map((k) => [k, STR[k].label]), 'Міцність')}
  <h2 class="dp-calc-title" data-o="title"></h2>
  <dl class="dp-calc-params">
    <div><dt>Лист</dt><dd><span class="dp-num" data-o="grams"></span> г</dd></div>
    <div><dt>Вода</dt><dd class="dp-num" data-o="temp"></dd></div>
    <div><dt>Промивка</dt><dd class="dp-num" data-o="rinse"></dd></div>
  </dl>
  <div class="dp-calc-timer"><span class="dp-calc-label" data-o="label"></span><time class="dp-calc-time" data-o="time"></time>
    <button type="button" class="dp-calc-go" data-act="toggle" data-o="btn"></button></div>
  <ol class="dp-calc-pours" data-pours></ol>
</div>`;
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  root.addEventListener('click', (e) => {
    const c = e.target.closest('[data-k]'); if (c) E.set(c.dataset.k, c.dataset.v);
    if (e.target.closest('[data-act="toggle"]')) E.toggle();
    const p = e.target.closest('[data-pour]'); if (p) E.select(Number(p.dataset.pour));
  });
  const paint = () => {
    const o = E.out();
    $$('[data-o]').forEach((el) => {
      const k = el.dataset.o;
      el.textContent = k === 'time' ? E.time() : k === 'label' ? E.label() : k === 'btn' ? E.btn() : (o[k] ?? '');
    });
    $$('[data-k]').forEach((b) => b.setAttribute('aria-pressed', String(E.st[b.dataset.k] === b.dataset.v)));
    $('[data-pours]').innerHTML = E.pours().map((p) => `<li><button type="button" class="dp-calc-pour${p.cur ? ' is-cur' : ''}${p.done ? ' is-done' : ''}" data-pour="${p.i}">${esc(p.name)} <span class="dp-num">${esc(p.label)}</span></button></li>`).join('');
  };
  E.on('render', paint);
  E.on('tick', () => { $('[data-o="time"]').textContent = E.time(); $('[data-o="btn"]').textContent = E.btn(); $('[data-o="label"]').textContent = E.label(); });
  paint();
}

NATIVE_CALCS.forEach((d, i) => C.CONCEPTS.push({ name: d.name, short: d.short, idea: d.idea, native: true, mount(root, E) { mountDraft(root, E, d, 4 + i); } }));
C.NATIVE_CALCS = NATIVE_CALCS;
})();
