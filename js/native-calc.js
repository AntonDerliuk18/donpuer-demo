/* ================= Калькулятор: нативні варіанти 4–6 (donpuer.com) =================
   Усі три сидять на спільному рушії makeEngine() з js/calc.js і на ките js/native-calc-kit.js.
   Тут лише розмітка кожного варіанта. Класи тільки dp-calc-, кольори тільки з css/native-tokens.css. */
(() => {
  'use strict';
  const C = window.DPCalc,
    K = window.DPNativeCalc;
  if (!C || !K) return;
  const { esc } = K;

  /* опис варіантів: дані окремо від розмітки */
  const NATIVE_CALCS = [
    {
      key: 'shop',
      name: 'Магазинний стандарт',
      short: 'Магазин',
      idea: 'Біла картка в стилі карток donpuer.com, максимально непомітна інтеграція.',
    },
    {
      key: 'bar',
      name: 'Теплий чайний бар',
      short: 'Чайний бар',
      idea: 'Кремовий editorial, більше повітря, крупна типографіка, плавна шкала проливів.',
    },
    {
      key: 'focus',
      name: 'Фокус на заварюванні',
      short: 'Фокус',
      idea: 'Компактний split-screen: швидкі контроли і центральна сцена посуду з таймером.',
    },
  ];

  const STAGE = () => `<div class="dp-calc-stage" title="Торкніться посуду">${K.scene()}</div>`;
  const BTNS = (cls = '') =>
    `<div class="dp-calc-btns ${cls}">
      <button type="button" class="dp-calc-go" data-act="toggle" data-o="btn"></button>
      <button type="button" class="dp-calc-reset" data-act="reset">Скинути</button>
    </div>`;
  const PARAMS = (cls = '') => `
    <dl class="dp-calc-params ${cls}">
      <div>
        <dt>Лист</dt>
        <dd><span class="dp-calc-num" data-o="grams"></span><small>г</small></dd>
        <p data-o="gramsSub"></p>
      </div>
      <div>
        <dt>Вода</dt>
        <dd class="dp-calc-num" data-o="temp"></dd>
        <p data-o="tempSub"></p>
      </div>
      <div>
        <dt>Промивка</dt>
        <dd class="dp-calc-num" data-o="rinse"></dd>
        <p data-o="rinseSub"></p>
      </div>
    </dl>`;
  const TIPS_HEAD = `
    <div class="dp-calc-rowhead">
      <h3>Тонкощі для новачків</h3>
      <span class="dp-calc-mut" data-o="tipsMode"></span>
    </div>`;
  const CHEVRON = `
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
      stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
      <path d="m6 9.5 6 6 6-6"/>
    </svg>`;
  const SRC = `
    <p class="dp-calc-src">Цифри звірені з рекомендаціями на картках чаю donpuer.com.</p>`;

  /* ---------- 4. Магазинний стандарт ---------- */
  function mountShop(root, E) {
    root.innerHTML = `
<div class="dp-calc-card dp-calc-s4">
  <header class="dp-calc-s4-head">
    <p class="dp-calc-eyebrow">Калькулятор заварювання</p>
    <h2 class="dp-calc-h" data-o="title"></h2>
    <p class="dp-calc-note" data-o="note"></p>
  </header>
  <div class="dp-calc-s4-grid">
    <div class="dp-calc-s4-ctl">
      <section>
        <h3 class="dp-calc-k">Вид чаю</h3>
        <div class="dp-calc-teas">${K.ctl.tea()}</div>
      </section>
      <section>
        <h3 class="dp-calc-k">Посуд і об’єм</h3>
        <div class="dp-calc-vess">${K.ctl.vessel()}</div>
      </section>
      <section>
        <h3 class="dp-calc-k">Міцність</h3>
        <div class="dp-calc-seg3">${K.ctl.strength()}</div>
      </section>
    </div>
    <div class="dp-calc-s4-brew">
      ${PARAMS()}
      <div class="dp-calc-s4-box">
        ${STAGE()}
        <div class="dp-calc-s4-timer">
          <span class="dp-calc-label" data-o="label"></span>
          <time class="dp-calc-time" data-o="time"></time>
          ${BTNS()}
        </div>
      </div>
      <div class="dp-calc-s4-cups">
        <div class="dp-calc-rowhead">
          <h3 data-o="listTitle"></h3>
          <span class="dp-calc-mut dp-calc-num" data-o="count"></span>
        </div>
        <div class="dp-calc-cups" data-cups></div>
      </div>
    </div>
  </div>
  <section class="dp-calc-s4-tips">
    ${TIPS_HEAD}
    <div class="dp-calc-tips" data-tips></div>
    <div class="dp-calc-dotsbox" aria-hidden="true"></div>
  </section>
  ${SRC}
</div>`;
    const track = root.querySelector('[data-tips]'),
      sync = K.dots(track, root.querySelector('.dp-calc-dotsbox'));
    K.wire(root, E, { afterTips: () => requestAnimationFrame(sync) });
  }

  /* ---------- 5. Теплий чайний бар ---------- */
  function mountBar(root, E) {
    const tab = ([set, v], label, extra = '') =>
      `<button type="button" class="dp-calc-tab" data-set="${set}" data-v="${v}"${extra}>${label}</button>`;
    const vesselTabs = K.VK.map((k) =>
      tab(['vessel', k], esc(K.VESSELS[k].label), ` data-m="${K.VESSELS[k].m}"`),
    ).join('');
    const strengthTabs = K.SK.map((k) => tab(['strength', k], esc(K.STR[k].label))).join('');
    root.innerHTML = `
<div class="dp-calc-card dp-calc-s5">
  <div class="dp-calc-s5-top">
    <div class="dp-calc-s5-intro">
      <p class="dp-calc-eyebrow">Чайний бар Don Puer · рецепт</p>
      <h2 class="dp-calc-s5-title" data-o="title"></h2>
      <p class="dp-calc-note" data-o="note"></p>
    </div>
    ${PARAMS('dp-calc-s5-nums')}
  </div>
  <div class="dp-calc-s5-pick">
    <div class="dp-calc-s5-line">
      <span class="dp-calc-k">Чай</span>
      <div class="dp-calc-tabs dp-calc-strip">${K.ctl.tea('dp-calc-tab')}</div>
    </div>
    <div class="dp-calc-s5-line">
      <span class="dp-calc-k">Посуд</span>
      <div class="dp-calc-tabs dp-calc-strip">${vesselTabs}</div>
    </div>
    <div class="dp-calc-s5-line">
      <span class="dp-calc-k">Міцність</span>
      <div class="dp-calc-tabs">${strengthTabs}</div>
    </div>
  </div>
  <div class="dp-calc-s5-main">
    ${STAGE()}
    <div class="dp-calc-s5-timer">
      <span class="dp-calc-label" data-o="label"></span>
      <time class="dp-calc-time" data-o="time"></time>
      ${BTNS()}
    </div>
  </div>
  <div class="dp-calc-s5-scale">
    <div class="dp-calc-rowhead">
      <h3 data-o="listTitle"></h3>
      <span class="dp-calc-mut dp-calc-num" data-o="count"></span>
    </div>
    <div class="dp-calc-scale" data-scale></div>
  </div>
  <section class="dp-calc-s5-tips">
    ${TIPS_HEAD}
    <ol class="dp-calc-s5-list" data-tips></ol>
  </section>
  ${SRC}
</div>`;
    K.wire(root, E, {
      tip: ([h, d], i) => `
        <li class="dp-calc-s5-li">
          <span class="dp-calc-tip-n dp-calc-num">${String(i + 1).padStart(2, '0')}</span>
          <div>
            <h4>${esc(h.replace(/\.$/, ''))}</h4>
            <p>${esc(d)}</p>
          </div>
        </li>`,
    });
  }

  /* ---------- 6. Фокус на заварюванні ---------- */
  function mountFocus(root, E) {
    root.innerHTML = `
<div class="dp-calc-card dp-calc-s6">
  <aside class="dp-calc-s6-ctl">
    <div class="dp-calc-s6-head">
      <h2 class="dp-calc-s6-title" data-o="title"></h2>
      <p class="dp-calc-s6-sum"
        ><span><b class="dp-calc-num" data-o="grams"></b> г</span
        ><span class="dp-calc-num" data-o="temp"></span
        ><span>промивка <b class="dp-calc-num" data-o="rinse"></b></span
      ></p>
    </div>
    <div class="dp-calc-s6-row">
      <span class="dp-calc-k">Чай</span>
      <div class="dp-calc-strip dp-calc-s6-teas">${K.ctl.tea('dp-calc-chip')}</div>
    </div>
    <div class="dp-calc-s6-row">
      <span class="dp-calc-k">Посуд</span>
      <div class="dp-calc-strip">${K.ctl.vessel('dp-calc-chip', false)}</div>
    </div>
    <div class="dp-calc-s6-row">
      <span class="dp-calc-k">Міцність</span>
      <div class="dp-calc-seg3">${K.ctl.strength()}</div>
    </div>
    <p class="dp-calc-note dp-calc-s6-note" data-o="note"></p>
  </aside>
  <section class="dp-calc-s6-main" aria-label="Таймер заварювання">
    <div class="dp-calc-s6-stagebox">
      ${STAGE()}
      <div class="dp-calc-s6-timer">
        <span class="dp-calc-label" data-o="label"></span>
        <time class="dp-calc-time" data-o="time"></time>
        <span class="dp-calc-mut dp-calc-num" data-o="count"></span>
      </div>
    </div>
    ${BTNS('dp-calc-s6-btns')}
    <div class="dp-calc-cups dp-calc-s6-cups" data-cups></div>
  </section>
  <details class="dp-calc-s6-tips">
    <summary>
      <span>Тонкощі для новачків</span>
      <span class="dp-calc-mut" data-o="tipsMode"></span>
      ${CHEVRON}
    </summary>
    <div class="dp-calc-tips dp-calc-s6-tiplist" data-tips></div>
  </details>
</div>`;
    K.wire(root, E);
  }

  const MOUNT = { shop: mountShop, bar: mountBar, focus: mountFocus };
  NATIVE_CALCS.forEach((d) =>
    C.CONCEPTS.push({
      name: d.name,
      short: d.short,
      idea: d.idea,
      native: true,
      mount(root, E) {
        root.classList.add('dp-native', 'dp-calc', `dp-calc--${d.key}`);
        MOUNT[d.key](root, E);
      },
    }),
  );
  C.NATIVE_CALCS = NATIVE_CALCS;
})();
