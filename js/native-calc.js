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
      name: 'Світла Чабань',
      short: 'Чабань',
      idea: 'Біла картка з печаткою 茶, гайвань на бамбуковій чабані, піали-прогрес і картки кроків як у каталозі.',
    },
    {
      key: 'bar',
      name: 'Чайний трактат',
      short: 'Трактат',
      idea: 'Кремовий трактат з бамбуком і ієрогліфом сорту: вертикальний список чаїв, мазок пензля, римські мітки і чайна книжка.',
    },
    {
      key: 'focus',
      name: 'Чайний сад Light',
      short: 'Сад',
      idea: 'Split-screen: зібрана панель вибору і кавовий медальйон з живим настоєм, ієрогліфом і стрічкою ритуалу.',
    },
  ];

  const STAGE = (o) => `<div class="dp-calc-stage" title="Торкніться посуду">${K.scene(o)}</div>`;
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
    <div class="dp-calc-rowhead dp-calc-tipshead">
      <h3>Тонкощі для новачків</h3>
      <span class="dp-calc-mut" data-o="tipsMode"></span>
      <span class="dp-calc-tipcount dp-calc-num" data-tipcount aria-live="polite"></span>
    </div>`;
  /* підвал «Тонкощів»: місток до AI-сомельє (подія dp:ask-sommelier) */
  const TIPS_FOOT = (note = true) => `
    <div class="dp-calc-tipsfoot">
      ${note ? '<p class="dp-calc-src">Цифри звірені з рекомендаціями на картках чаю donpuer.com.</p>' : ''}
      <button type="button" class="dp-calc-ask" data-act="ask"
        ><span class="dp-calc-ask-i" aria-hidden="true"
          ><svg viewBox="0 0 24 24" focusable="false"
            ><path d="M4.5 6.5a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H11l-4.2 3.6c-.5.4-1.3.1-1.3-.6v-3A3 3 0 0 1 4.5 13.5z"/><path d="M9 9.2h6M9 12h3.6"/></svg></span
        ><span class="dp-calc-ask-t"
          ><span>Є питання чи підібрати <b data-o="teaName"></b>?</span
          ><em>Спитати чайного майстра<span aria-hidden="true"> →</span></em></span></button>
    </div>`;

  /* ---------- 4. Світла Чабань: картка каталогу з печаткою (спадкоємець Чабані) ---------- */
  function mountShop(root, E) {
    root.innerHTML = `
<div class="dp-calc-card dp-calc-s4">
  ${K.corners()}
  ${K.seal()}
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
        <div class="dp-calc-seg3" data-slide="card">${K.ctl.strength()}</div>
      </section>
    </div>
    <div class="dp-calc-s4-brew">
      ${PARAMS()}
      <div class="dp-calc-s4-box">
        ${STAGE({ chaban: true })}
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
  <section class="dp-calc-s4-tips dp-calc-tipsbox">
    ${TIPS_HEAD}
    <div class="dp-calc-tips" data-tips></div>
    <div class="dp-calc-dotsbox" aria-hidden="true"></div>
    ${TIPS_FOOT()}
  </section>
</div>`;
    const track = root.querySelector('[data-tips]'),
      sync = K.dots(track, root.querySelector('.dp-calc-dotsbox'));
    K.wire(root, E, { tip: K.tipShop, afterTips: () => requestAnimationFrame(sync) });
  }

  /* ---------- 5. Чайний трактат: бамбук, ієрогліф сорту, книжка (спадкоємець «Вечірньої») ---------- */
  function mountBar(root, E) {
    const tab = ([set, v], label, extra = '') =>
      `<button type="button" class="dp-calc-tab" data-set="${set}" data-v="${v}"${extra}>${label}</button>`;
    const vesselTabs = K.VK.map((k) =>
      tab(['vessel', k], esc(K.VESSELS[k].label), ` data-m="${K.VESSELS[k].m}"`),
    ).join('');
    root.innerHTML = `
<div class="dp-calc-card dp-calc-s5">
  ${K.bamboo('dp-calc-s5-bb')}
  <span class="dp-calc-s5-hz" data-hz aria-hidden="true"></span>
  ${K.corners()}
  <div class="dp-calc-s5-top">
    <div class="dp-calc-s5-intro">
      <p class="dp-calc-eyebrow">Чайний трактат Don Puer · рецепт</p>
      <h2 class="dp-calc-s5-title" data-o="title"></h2>
      <p class="dp-calc-note" data-o="note"></p>
    </div>
    ${PARAMS('dp-calc-s5-nums')}
  </div>
  <div class="dp-calc-s5-body">
    <nav class="dp-calc-s5-teas" data-slide="bar" aria-label="Вид чаю">${K.ctl.tea('dp-calc-s5-tea')}</nav>
    <div class="dp-calc-s5-side">
      <div class="dp-calc-s5-line">
        <span class="dp-calc-k">Посуд</span>
        <div class="dp-calc-tabs dp-calc-strip" data-slide="brush">${vesselTabs}</div>
      </div>
      <div class="dp-calc-s5-line">
        <span class="dp-calc-k">Міцність</span>
        <div class="dp-calc-tabs dp-calc-strip" data-slide="brush">${K.ctl.strength('dp-calc-tab dp-calc-s5-str', 'flame')}</div>
      </div>
      <div class="dp-calc-s5-main">
        ${STAGE()}
        <div class="dp-calc-s5-timer">
          <span class="dp-calc-label" data-o="label"></span>
          <time class="dp-calc-time" data-o="time"></time>
          ${BTNS()}
        </div>
      </div>
      <div class="dp-calc-s5-pours">
        <div class="dp-calc-rowhead">
          <h3 data-o="listTitle"></h3>
          <span class="dp-calc-mut dp-calc-num" data-o="count"></span>
        </div>
        <div class="dp-calc-rline" aria-hidden="true"><i></i></div>
        <div class="dp-calc-roman" data-roman></div>
      </div>
    </div>
  </div>
  <section class="dp-calc-s5-tips dp-calc-book dp-calc-tipsbox">
    ${TIPS_HEAD}
    <div class="dp-calc-s5-list" data-tips></div>
    ${TIPS_FOOT()}
  </section>
</div>`;
    K.wire(root, E);
  }

  /* ---------- 6. Чайний сад Light (світлий спадкоємець «Чайного саду») ---------- */
  function mountFocus(root, E) {
    root.innerHTML = `
<div class="dp-calc-card dp-calc-s6">
  <aside class="dp-calc-s6-ctl">
    ${K.corners()}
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
      <div class="dp-calc-strip dp-calc-s6-teas">${K.ctl.tea('dp-calc-chip dp-calc-s6-tea')}</div>
    </div>
    <div class="dp-calc-s6-row">
      <span class="dp-calc-k">Посуд</span>
      <div class="dp-calc-strip dp-calc-s6-vess">${K.ctl.vessel('dp-calc-chip dp-calc-s6-ves')}</div>
    </div>
    <div class="dp-calc-s6-row">
      <span class="dp-calc-k">Міцність</span>
      <div class="dp-calc-seg3" data-slide="card">${K.ctl.strength()}</div>
    </div>
    <p class="dp-calc-note dp-calc-s6-note" data-o="note"></p>
    ${PARAMS('dp-calc-s6-params')}
  </aside>
  <section class="dp-calc-s6-main" aria-label="Таймер заварювання">
    ${K.bamboo('dp-calc-s6-bb')}
    <div class="dp-calc-stage dp-calc-medal" title="Торкніться настою">
      ${K.medal()}
      <div class="dp-calc-medal-in">
        <span class="dp-calc-label" data-o="label"></span>
        <time class="dp-calc-time" data-o="time"></time>
        <span class="dp-calc-num dp-calc-medal-c" data-o="count"></span>
      </div>
    </div>
    ${BTNS('dp-calc-s6-btns')}
    <div class="dp-calc-s6-path">
      <span class="dp-calc-s6-line" aria-hidden="true"><i></i></span>
      <div class="dp-calc-steps" data-steps></div>
    </div>
  </section>
  <section class="dp-calc-s6-tips dp-calc-tipsbox" aria-label="Тонкощі для новачків">
    ${TIPS_HEAD}
    <div class="dp-calc-rites" role="tablist" aria-label="Кроки ритуалу" data-tips></div>
    ${TIPS_FOOT()}
  </section>
</div>`;
    K.wire(root, E, { tip: K.tipRite });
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
