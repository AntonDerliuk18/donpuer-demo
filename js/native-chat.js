/* ================= AI-Сомельє: нативні варіанти 4–6 (donpuer.com) =================
   Спільний мозок B і діалог makeChat з js/chat.js, світлі блоки з js/native-chat-kit.js.
   Тут лише стартові екрани й відмінності варіантів. Класи dp-chat-, кольори з native-tokens.css. */
(() => {
  'use strict';
  const CH = window.DPChat,
    N = window.DPNativeChat;
  if (!CH || !N) return;
  const { ICON, MOODS, SCENES, COMPASS, img, trayBtn, strDots, esc, fmtPrice, tactile, h, $, $$ } =
    N;
  const STEAM = `<svg class="dp-chat-steam" viewBox="0 0 60 34" aria-hidden="true" focusable="false"
    ><path d="M18 32c-6-7 5-11 0-18s4-10 0-14"/><path d="M30 32c-6-7 5-11 0-18s4-10 0-14"/><path
      d="M42 32c-6-7 5-11 0-18s4-10 0-14"/></svg>`;
  /* решітка чабані під шапкою №4 */
  const GRATE = `<svg class="dp-chat-grate" viewBox="0 0 400 8" preserveAspectRatio="none" aria-hidden="true"
    >${Array.from({ length: 40 }, (_, i) => `<rect x="${i * 10 + 1}" y="0" width="8" height="8" rx="1"/>`).join('')}</svg>`;
  const CORNERS =
    '<span class="dp-chat-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';

  const NATIVE_CHATS = [
    {
      key: 'light',
      name: 'Світла Чабань',
      short: 'Чабань',
      idea: 'Пара до калькулятора №4: біле вікно, шапка #49342A з решіткою чабані і печаткою 茶, живий каталог.',
    },
    {
      key: 'cream',
      name: 'Чайний трактат',
      short: 'Трактат',
      idea: 'Пара до калькулятора №5: кремовий папір, кутики, бамбук, мазок пензля і товари рядками трактату.',
    },
    {
      key: 'picker',
      name: 'Чайний сад Light',
      short: 'Сад',
      idea: 'Пара до калькулятора №6: підбирач з ботанічними листками, жива мапа смаку і згортання в «Ваш вибір».',
    },
  ];

  const dayCard = (B, cls = '') => {
    const tod = B.teaOfDay(),
      p = tod.p;
    const ask = `data-go="prod:${p.id}" data-label="Розкажіть про ${esc(p.short)}"`;
    return `<article class="dp-chat-day ${cls}">
    <button type="button" class="dp-chat-day-img" ${ask}>${STEAM}${img({ ...p, src: p.srcBig || p.src })}</button>
    <div class="dp-chat-day-b">
      <p class="dp-chat-k">Чай дня · ${esc(B.KIND_LABEL[p.kind])}</p>
      <b class="dp-chat-day-n">${esc(p.short)}</b>
      <span class="dp-chat-day-t">${esc(p.taste.join(', '))}</span>
      <p class="dp-chat-day-f"
        ><b>${fmtPrice(p.price)}</b
        ><button type="button" class="dp-chat-btn" ${ask}>Розповісти</button
        >${trayBtn(p, B)}</p>
    </div>
  </article>`;
  };

  /* ---------- 4. Світлий консультант ---------- */
  function mountLight(root, B) {
    const moods = MOODS.map(
      (m) => `<button type="button" class="dp-chat-mood" data-go="${m.id}" data-label="${m.label}"
        ><i>${m.icon}</i><b>${m.label}</b><small>${m.sub}</small></button>`,
    ).join('');
    const faq = B.TIPS_MENU.slice(0, 4)
      .map((t) => `<button type="button" data-go="${t.go}">${esc(t.l)}${ICON.right}</button>`)
      .join('');
    const start = `<section class="dp-chat-start">
    <p class="dp-chat-hello"
      ><b>${B.greeting()}!</b><span>Підберу чай під настрій, посуд і рецепт заварювання.</span></p>
    <div class="dp-chat-moods">${moods}</div>
    ${dayCard(B)}
    <div class="dp-chat-faq"><p class="dp-chat-k">Часті питання</p>${faq}</div>
  </section>`;
    N.mount(root, B, {
      start,
      headExtra: `<span class="dp-chat-hseal">${N.seal()}</span>`,
      winExtra: GRATE,
      beforeAsk: () => $('.dp-chat-start', root).classList.add('is-used'),
    });
  }

  /* ---------- 5. Кремовий мінімал ---------- */
  function mountCream(root, B) {
    const tod = B.teaOfDay().p;
    const sugg = [
      { l: 'Бадьорий ранок', go: 'energy:morning' },
      { l: 'Спокійний вечір', go: 'calm' },
      { l: 'Подарунок', go: 'gift' },
      { l: 'Перша гайвань', go: 'ware:first' },
      { l: 'Чому шен гірчить', go: 'kb:shen' },
      { l: 'Доставка й оплата', go: 'kb:delivery' },
    ];
    const chips = sugg
      .map(
        (s, i) => `<button type="button" class="dp-chat-chip" style="--i:${i}" data-go="${s.go}"
          data-label="${esc(s.l)}">${esc(s.l)}</button>`,
      )
      .join('');
    const taste = `${esc(B.KIND_LABEL[tod.kind])} · ${esc(tod.taste.slice(0, 2).join(', '))}`;
    const start = `<section class="dp-chat-start">
    <p class="dp-chat-hello"><b>${B.greeting()}.</b><span>Що підказати сьогодні?</span></p>
    <div class="dp-chat-suggest">${chips}</div>
    <div class="dp-chat-list"
      ><p class="dp-chat-bundle-t">Чай дня</p
      ><ul class="dp-chat-rows"><li
        >${img(tod)}<button type="button" class="dp-chat-row-n" data-go="prod:${tod.id}"
          data-label="Розкажіть про ${esc(tod.short)}">${esc(tod.short)}<small>${taste}</small></button
        ><b>${fmtPrice(tod.price)}</b>${trayBtn(tod, B)}</li></ul></div>
  </section>`;
    const bb = window.DPNativeCalc && window.DPNativeCalc.bamboo;
    N.mount(root, B, {
      start,
      winExtra: CORNERS + (bb ? bb('dp-chat-bamboo') : ''),
      status: 'майстер на зв’язку',
      placeholder: 'Запитайте про чай чи посуд…',
      cardsAsRows: true,
    });
  }

  /* ---------- 6. Інтерактивний підбирач ---------- */
  function mountPicker(root, B) {
    const ids = Object.keys(COMPASS);
    const tabs = [...SCENES.map((s) => s.t), 'Мапа смаку'];
    const tabBtns = tabs
      .map(
        (t, i) =>
          `<button type="button" role="tab" data-ptab="${i}" aria-selected="${!i}">${t}</button>`,
      )
      .join('');
    const filter = (x) =>
      `<button type="button" class="dp-chat-filter" data-pick="${x.go}" data-label="${esc(x.l)}"
        >${N.leaf()}<span>${esc(x.l)}</span></button>`;
    const grids = SCENES.map(
      (s, i) =>
        `<div class="dp-chat-pick-grid${i ? '' : ' is-on'}" data-ppanel="${i}" role="group"
          aria-label="${s.t}">${s.items.map(filter).join('')}</div>`,
    ).join('');
    const dots = ids
      .map((id) => {
        const [x, y] = COMPASS[id];
        return `<i style="left:${(x + 1) * 50}%;top:${(y + 1) * 50}%"></i>`;
      })
      .join('');
    const start = `<section class="dp-chat-pick">
    <div class="dp-chat-pick-sum" hidden
      ><span class="dp-chat-k">Ваш вибір</span><b data-pick-label></b
      ><button type="button" class="dp-chat-btn" data-pick-again>Змінити</button></div>
    <div class="dp-chat-pick-fold"><div class="dp-chat-pick-in">
      <p class="dp-chat-hello"
        ><b>${B.greeting()}!</b
        ><span>Оберіть ефект, смак чи привід, і я одразу покажу чаї з наявності.</span></p>
      <div class="dp-chat-pick-tabs" role="tablist">${tabBtns}</div>
      ${grids}
      <div class="dp-chat-pick-grid dp-chat-map" data-ppanel="${SCENES.length}">
        <div class="dp-chat-pad" role="slider" tabindex="0" aria-valuetext=""
          aria-label="Мапа смаку: солодкий чи пряний, м’який чи насичений">
          <span class="dp-chat-ax dp-chat-ax--l">Солодкий</span
          ><span class="dp-chat-ax dp-chat-ax--r">Пряний</span
          ><span class="dp-chat-ax dp-chat-ax--t">М’який</span
          ><span class="dp-chat-ax dp-chat-ax--b">Насичений</span>
          <span class="dp-chat-grid" aria-hidden="true"><i></i><i></i></span>
          <div class="dp-chat-dots">${dots}</div>
          <b class="dp-chat-puck"></b>
        </div>
        <div class="dp-chat-live" aria-live="polite"></div>
      </div>
      <p class="dp-chat-mut dp-chat-pick-or">або напишіть своє питання нижче</p>
    </div></div>
  </section>`;
    const { chat } = N.mount(root, B, { start, status: 'підбір за 1 крок' });
    const pick = $('.dp-chat-pick', root),
      sum = $('.dp-chat-pick-sum', root),
      sumL = $('[data-pick-label]', root);
    const fold = (on) => {
      pick.classList.toggle('is-folded', on);
      sum.hidden = !on;
    };
    root.addEventListener('click', (e) => {
      const t = e.target.closest('[data-ptab]');
      if (t) {
        $$('[data-ptab]', root).forEach((x) => x.setAttribute('aria-selected', String(x === t)));
        $$('[data-ppanel]', root).forEach((p) =>
          p.classList.toggle('is-on', p.dataset.ppanel === t.dataset.ptab),
        );
        tactile(t);
        return;
      }
      const f = e.target.closest('[data-pick]');
      if (f) {
        $$('[data-pick]', root).forEach((x) => x.classList.toggle('is-on', x === f));
        tactile(f);
        sumL.textContent = f.dataset.label;
        setTimeout(
          () => {
            fold(true);
            chat.ask({ go: f.dataset.pick }, f.dataset.label);
          },
          N.RM ? 0 : 220,
        );
        return;
      }
      if (e.target.closest('[data-pick-again]')) {
        fold(false);
        $('.dp-chat-log', root).scrollTo({ top: 0, behavior: N.RM ? 'auto' : 'smooth' });
      }
    });
    /* мапа смаку: перетягування, клавіші, живий товар */
    const pad = $('.dp-chat-pad', root),
      puck = $('.dp-chat-puck', root),
      live = $('.dp-chat-live', root);
    let pos = [0, 0],
      nearest = [],
      raf = 0;
    function setPos(x, y) {
      pos = [Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y))];
      puck.style.left = (pos[0] + 1) * 50 + '%';
      puck.style.top = (pos[1] + 1) * 50 + '%';
      nearest = ids
        .map((id) => [id, (COMPASS[id][0] - pos[0]) ** 2 + (COMPASS[id][1] - pos[1]) ** 2])
        .sort((a, b) => a[1] - b[1])
        .slice(0, 3)
        .map((a) => a[0]);
      $$('.dp-chat-dots i', pad).forEach((d, k) =>
        d.classList.toggle('is-on', nearest.includes(ids[k])),
      );
      const p = B.byId(nearest[0]);
      pad.setAttribute('aria-valuetext', p.short);
      if (live.dataset.id === p.id) return;
      live.dataset.id = p.id;
      const taste = `${esc(B.KIND_LABEL[p.kind])}: ${esc(p.taste.join(', '))}`;
      live.innerHTML = `<div class="dp-chat-live-card"
          >${img(p)}<p><b>${esc(p.short)}</b><small>${taste}</small>${strDots(p.str || 0)}</p
          ><em>${fmtPrice(p.price)}</em></div
        ><button type="button" class="dp-chat-btn dp-chat-btn--main" data-near
          >Показати три схожі</button>`;
    }
    const fromEvent = (e) => {
      const r = pad.getBoundingClientRect();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() =>
        setPos(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1),
      );
    };
    pad.addEventListener('pointerdown', (e) => {
      pad.setPointerCapture(e.pointerId);
      pad.classList.add('is-drag');
      fromEvent(e);
    });
    pad.addEventListener('pointermove', (e) => {
      if (pad.classList.contains('is-drag')) fromEvent(e);
    });
    ['pointerup', 'pointercancel'].forEach((ev) =>
      pad.addEventListener(ev, () => pad.classList.remove('is-drag')),
    );
    pad.addEventListener('keydown', (e) => {
      const k = {
        ArrowLeft: [-0.1, 0],
        ArrowRight: [0.1, 0],
        ArrowUp: [0, -0.1],
        ArrowDown: [0, 0.1],
      }[e.key];
      if (k) {
        e.preventDefault();
        setPos(pos[0] + k[0], pos[1] + k[1]);
      }
    });
    live.addEventListener('click', (e) => {
      if (e.target.closest('[data-near]')) {
        sumL.textContent = 'Точка на мапі смаку';
        fold(true);
        chat.ask({ go: 'near:' + nearest.join(',') }, 'Покажіть чаї з цієї точки мапи');
      }
    });
    const hr = new Date().getHours();
    setPos(hr < 12 ? 0.5 : hr < 17 ? 0.2 : -0.5, hr < 12 ? 0.55 : hr < 17 ? -0.2 : -0.1);
  }

  const MOUNT = { light: mountLight, cream: mountCream, picker: mountPicker };
  NATIVE_CHATS.forEach((d) =>
    CH.CONCEPTS.push({
      name: d.name,
      short: d.short,
      idea: d.idea,
      native: true,
      mount(root, B) {
        root.classList.add('dp-native', 'dp-chat', `dp-chat--${d.key}`);
        MOUNT[d.key](root, B);
      },
    }),
  );
  CH.NATIVE_CHATS = NATIVE_CHATS;
})();
