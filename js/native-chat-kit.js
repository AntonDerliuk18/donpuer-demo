/* ================= Нативний кит AI-сомельє (варіанти 4–6) =================
   Світлі блоки відповіді, картки товарів як у каталозі donpuer.com, піднос, рецепт → калькулятор.
   Мозок (розбір запитів, піднос, база знань) і діалог makeChat спільні з варіантами 1–3.
   Усі класи з префіксом dp-chat-, кольори лише з css/native-tokens.css. */
(() => {
  'use strict';
  const CH = window.DPChat;
  if (!CH || !CH.makeChat) return;
  const { makeChat, fmtPrice, LOGO, SHOP, tactile, h, esc, COMPASS } = CH;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SITE = 'https://donpuer.com';
  const imgErr = "this.onerror=null;this.style.visibility='hidden'";

  /* лінійні іконки в стилі Phosphor (як на сайті), без ієрогліфів і емодзі */
  const I = (d, w = 20) =>
    `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
      >${d}</svg>`;
  const ICON = {
    close: I('<path d="M6 6l12 12M18 6 6 18"/>'),
    send: I('<path d="M5 12h13M13 6l6 6-6 6"/>'),
    plus: I('<path d="M12 5v14M5 12h14"/>', 18),
    check: I('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 18),
    tray: I(
      '<path d="M2.5 3.5h2.4l2.4 11.4a1.5 1.5 0 0 0 1.5 1.1h8.4a1.5 1.5 0 0 0 1.5-1.1L20.5 7H6"/><circle cx="9" cy="20" r="1.3"/><circle cx="17.5" cy="20" r="1.3"/>',
    ),
    timer: I('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2.5h6"/>', 18),
    down: I('<path d="m6 9.5 6 6 6-6"/>', 18),
    right: I('<path d="m9.5 6 6 6-6 6"/>', 18),
    left: I('<path d="m14.5 6-6 6 6 6"/>', 18),
    ext: I(
      '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
      16,
    ),
    phone: I(
      '<path d="M8.6 3.2 10.5 7.6a1.5 1.5 0 0 1-.1 1.4L8.5 11.4c.7 1.4 2.2 2.9 3.6 3.6l2.3-1.9a1.5 1.5 0 0 1 1.4-.1l4.4 2a1.5 1.5 0 0 1 .9 1.5A5 5 0 0 1 16.2 21C9.4 21 3 14.6 3 7.8a5 5 0 0 1 4.1-4.9 1.5 1.5 0 0 1 1.5.3Z"/>',
      16,
    ),
    menu: I('<path d="M4 7h16M4 12h10M4 17h13"/>'),
    leaf: I('<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19 13 11"/>', 16),
    sun: I(
      '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    ),
    moon: I('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/>'),
    gift: I(
      '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8c-1.5-3.5-6-4-6-1.5S10 8 12 8Zm0 0c1.5-3.5 6-4 6-1.5S14 8 12 8Z"/>',
    ),
    cup: I(
      '<path d="M4 9h13v4a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6V9Z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3.5c.5.7.5 1.6 0 2.3M12 3.5c.5.7.5 1.6 0 2.3"/>',
    ),
    compass: I('<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>'),
  };
  const MOODS = [
    { id: 'energy', label: 'Бадьорість', sub: 'замість кави', icon: ICON.sun },
    { id: 'calm', label: 'Спокій', sub: 'на вечір', icon: ICON.moon },
    { id: 'gift', label: 'Подарунок', sub: 'новачку чи знавцю', icon: ICON.gift },
    { id: 'ware', label: 'Посуд', sub: 'гайвань, чайник, тіпод', icon: ICON.cup },
  ];
  /* сценарії підбирача №6: як групи фільтрів каталогу */
  const SCENES = [
    {
      k: 'effect',
      t: 'Ефект',
      items: [
        { l: 'Бадьорий ранок', go: 'energy:morning' },
        { l: 'Ясна голова', go: 'energy:work' },
        { l: 'У дорогу', go: 'energy:road' },
        { l: 'Спокійний вечір', go: 'calm' },
        { l: 'Перед сном', go: 'sleep' },
        { l: 'Зігрітися', go: 'warm' },
      ],
    },
    {
      k: 'taste',
      t: 'Смак',
      items: [
        { l: 'Солодкий', go: 'calm:sweet' },
        { l: 'Квітковий', go: 'calm:floral' },
        { l: 'Трав’яний', go: 'calm:herbal' },
        { l: 'Міцний, глибокий', go: 'strong' },
        { l: 'Легкий', go: 'light' },
        { l: 'До їжі', go: 'meal' },
      ],
    },
    {
      k: 'occasion',
      t: 'Привід',
      items: [
        { l: 'Подарунок новачку', go: 'gift:novice' },
        { l: 'Подарунок знавцю', go: 'gift:pro' },
        { l: 'Колезі', go: 'gift:office' },
        { l: 'Перша гайвань', go: 'ware:first' },
        { l: 'Чай в офіс', go: 'ware:office' },
        { l: 'Недорого', go: 'cheap' },
      ],
    },
  ];
  const QUICK = [
    {
      t: 'Поради',
      items: [
        { l: 'Чому шен гірчить', go: 'kb:shen' },
        { l: 'Яка потрібна вода', go: 'kb:water' },
        { l: 'Як розламати млинець', go: 'kb:cake' },
        { l: 'Як зберігати пуер', go: 'kb:store' },
        { l: 'Скільки проливів', go: 'kb:brews' },
        { l: 'Доставка й оплата', go: 'kb:delivery' },
      ],
    },
    {
      t: 'Посуд',
      items: [
        { l: 'Перша гайвань', go: 'ware:first' },
        { l: 'Скло чи порцеляна', go: 'kb:glass' },
        { l: 'Ісинська глина', go: 'kb:clay' },
        { l: 'Тіпод для офісу', go: 'ware:office' },
        { l: 'Посуд для компанії', go: 'ware:company' },
      ],
    },
    {
      t: 'Чай',
      items: [
        { l: 'Бадьорий', go: 'energy' },
        { l: 'Спокійний', go: 'calm' },
        { l: 'Міцний', go: 'strong' },
        { l: 'Легкий', go: 'light' },
        { l: 'Недорогий', go: 'cheap' },
        { l: 'Колекційний', go: 'collector' },
      ],
    },
  ];

  const img = (p, cls = '') =>
    `<img class="${cls}" src="${p.src}" alt="" loading="lazy" onerror="${imgErr}">`;
  const blank = ' target="_blank" rel="noopener"';
  const join = (list, fn, sep = '') => list.map(fn).join(sep);
  const strDots = (n, max = 5) => {
    const dots = Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'is-on' : ''}"></i>`);
    return `<span class="dp-chat-str" aria-label="Міцність ${n} з ${max}">${dots.join('')}</span>`;
  };
  const trayBtn = (p, B, label = false) => {
    const on = B.inTray(p.id);
    const text = label
      ? '<span class="dp-chat-add-l">У піднос</span><span class="dp-chat-add-l2">У підносі</span>'
      : '';
    return `<button type="button" class="dp-chat-add${on ? ' is-in' : ''}" data-tray="${p.id}"
      aria-pressed="${on}" aria-label="Додати в піднос: ${esc(p.short)}"
      >${ICON.plus}${ICON.check}${text}</button>`;
  };
  const plural = (n, one, few, many) => (n === 1 ? one : n >= 2 && n <= 4 ? few : many);
  function sentences(text) {
    const parts = text.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || [text];
    return parts
      .map((s, i) => `<span class="dp-chat-s" style="--d:${i * 120}ms">${esc(s.trim())} </span>`)
      .join('');
  }
  /* рецепт: ті самі цифри, що й у калькуляторі (один рушій на всю вітрину) */
  function recipeData(b, B) {
    const r = { ...B.RECIPES[b.kind] };
    const C = window.DPCalc,
      tea = {
        shu: 'shu',
        shen: 'shen',
        oolong: 'oolong',
        red: 'red',
        green: 'green',
        white: 'green',
      }[b.kind];
    r.fmt = (sec) =>
      sec >= 60
        ? (sec % 60 ? String((sec / 60).toFixed(1)).replace('.', ',') : sec / 60) + ' хв'
        : sec + ' с';
    if (C && tea) {
      const pre = (vessel) => {
        const e = C.makeEngine();
        e.st.tea = tea;
        e.st.vessel = vessel;
        e.st.method = C.VESSELS[vessel].m;
        return e.calc();
      };
      const inf = b.method === 'infusion';
      const vInf = { thermos: 'f500', tipod: 'p500', tp757: 'p500' }[B.S.lastWare] || 'c350';
      const x = pre(inf ? vInf : 'g150');
      Object.assign(r, {
        g: x.grams,
        temp: x.t.temp,
        times: x.times,
        vessel: x.v.label,
        total: inf ? `${x.times.length} настої` : x.t.total,
        liq: C.LIQ && C.LIQ[tea],
      });
    }
    return r;
  }

  /* ---------- рендери блоків відповіді ---------- */
  function makeRender(root, o = {}) {
    const R = {
      user: (text) => h(`<div class="dp-chat-user">${esc(text)}</div>`),
      typing: () =>
        h(`
          <div class="dp-chat-typing" role="status" aria-label="Майстер пише"
            ><i></i><i></i><i></i></div>`),
      text: (b) => h(`<p class="dp-chat-say">${sentences(b.v)}</p>`),
      tip: (b) =>
        h(`
          <details class="dp-chat-tip" open>
            <summary>${ICON.leaf}<span>${esc(b.title)}</span>${ICON.down}</summary>
            <p>${esc(b.v)}</p>
          </details>`),
      ask: (b) => {
        const q = /\?$/.test(b.q) ? `<p class="dp-chat-ask-q">${esc(b.q)}</p>` : '';
        const opts = join(
          b.opts,
          (x) => `<button type="button" data-go="${x.go}">${esc(x.l)}${ICON.right}</button>`,
        );
        return h(`
          <div class="dp-chat-ask">
            ${q}
            <div class="dp-chat-ask-opts">${opts}</div>
          </div>`);
      },
      recipe: (b, B) => {
        const r = recipeData(b, B),
          max = Math.max(...r.times);
        const vessel = r.vessel ? `<small>${esc(r.vessel.toLowerCase())}</small>` : '';
        const leaf = r.g ? String(r.g).replace('.', ',') + ' г' : '1 кулька';
        const bars = join(
          r.times,
          (t, i) =>
            `<i style="--h:${Math.max(22, (t / max) * 100)}%;--i:${i}"><em>${r.fmt(t)}</em></i>`,
        );
        return h(`
          <div class="dp-chat-recipe" style="${r.liq ? `--liq:${r.liq}` : ''}">
            <p class="dp-chat-recipe-h"
              >${ICON.timer}<b>Рецепт ${esc(r.gen || '')}</b>${vessel}</p>
            <dl class="dp-chat-recipe-f">
              <div><dt>Лист</dt><dd>${leaf}</dd></div>
              <div><dt>Вода</dt><dd>${esc(r.temp || '')}</dd></div>
              <div><dt>Разом</dt><dd>${esc(r.total || '')}</dd></div>
            </dl>
            <div class="dp-chat-recipe-bars" aria-hidden="true">${bars}</div>
            <button type="button" class="dp-chat-btn dp-chat-btn--main" data-calc="${b.kind}"
              data-method="${b.method || ''}">${ICON.timer}Відкрити в калькуляторі</button>
          </div>`);
      },
      next: (list) => {
        if (!list.length) return null;
        const chip = (n) => {
          const icon = n.kind === 'tray' ? ICON.tray : n.kind === 'recipe' ? ICON.timer : '';
          const mod = n.kind ? ' dp-chat-chip--' + n.kind : '';
          return `<button type="button" class="dp-chat-chip${mod}" data-go="${n.go}"
            >${icon}<span>${esc(n.l)}</span></button>`;
        };
        return h(`<div class="dp-chat-next">${join(list, chip)}</div>`);
      },
      pair: (b, B) => {
        const t = B.byId(b.tea),
          w = B.byId(b.ware);
        const item = (p) => `<a class="dp-chat-pair-item" href="${p.href}"${blank}
          >${img(p)}<span class="dp-chat-k">${esc(B.KIND_LABEL[p.kind])}</span
          ><b>${esc(p.short)}</b><em>${fmtPrice(p.price)}</em></a>`;
        const plus = '<span class="dp-chat-pair-plus" aria-hidden="true">+</span>';
        return h(`
          <div class="dp-chat-pair">
            <div class="dp-chat-pair-row">${join([t, w], item, plus)}</div>
            <p class="dp-chat-mut">${esc(b.why)}</p>
            <div class="dp-chat-foot"
              ><span>Разом <b>${fmtPrice(t.price + w.price)}</b></span
              ><button type="button" class="dp-chat-btn dp-chat-btn--main"
                data-go="traybundle:${t.id},${w.id}" data-label="Покласти пару в піднос"
                >${ICON.tray}У піднос</button></div>
          </div>`);
      },
      bundle: (b, B) => {
        const items = b.ids.map(B.byId);
        const total = items.reduce((n, p) => n + p.price, 0);
        const row = (p) => `<li
          >${img(p)}<a href="${p.href}"${blank}
            >${esc(p.short)}<small>${esc(B.KIND_LABEL[p.kind])}</small></a
          ><b>${fmtPrice(p.price)}</b></li>`;
        return h(`
          <div class="dp-chat-bundle">
            <p class="dp-chat-bundle-t">${esc(b.title || 'Набір')}</p>
            <ul class="dp-chat-rows">${join(items, row)}</ul>
            <p class="dp-chat-mut">${esc(b.note || '')}</p>
            <div class="dp-chat-foot"
              ><span>Разом <b>${fmtPrice(total)}</b></span
              ><button type="button" class="dp-chat-btn dp-chat-btn--main"
                data-go="traybundle:${b.ids.join(',')}" data-label="Зібрати набір у піднос"
                >${ICON.tray}Усе в піднос</button></div>
          </div>`);
      },
      compare: (b, B) => {
        const items = b.ids.map(B.byId);
        const cells = (fn) => join(items, (p) => `<td>${fn(p)}</td>`);
        return h(`
          <div class="dp-chat-compare"><table>
            <thead>
              <tr><th></th>${join(items, (p) => `<th>${img(p)}<span>${esc(p.short)}</span></th>`)}</tr>
            </thead>
            <tbody>
              <tr><th>Смак</th>${cells((p) => esc(p.taste.join(', ')))}</tr>
              <tr><th>Ефект</th>${cells((p) => esc(p.effect))}</tr>
              <tr><th>Міцність</th>${cells((p) => strDots(p.str || 0))}</tr>
              <tr><th>Ціна</th>${cells((p) => `<b>${fmtPrice(p.price)}</b>`)}</tr>
              <tr><th></th>${cells((p) => trayBtn(p, B))}</tr>
            </tbody>
          </table></div>`);
      },
      tray: (b, B) => {
        const items = B.trayItems(),
          hint = B.trayHint();
        const count = `${items.length} ${plural(items.length, 'позиція', 'позиції', 'позицій')}`;
        const thumbs = items.length
          ? `<div class="dp-chat-traysum-thumbs">${join(items, (p) => img(p))}</div>`
          : '';
        const add = hint.add
          ? `<button type="button" class="dp-chat-btn" data-go="traybundle:${hint.add}"
              data-label="Додати ${esc(B.byId(hint.add).short)}">${ICON.plus}Додати</button>`
          : '';
        return h(`
          <div class="dp-chat-traysum">
            <p class="dp-chat-traysum-t"
              >${ICON.tray}<b>Мій чайний піднос</b><span>${count}</span></p>
            ${thumbs}
            <p class="dp-chat-mut">${esc(typeof hint === 'string' ? hint : hint.text)}</p>
            <div class="dp-chat-foot"
              >${add}<button type="button" class="dp-chat-btn dp-chat-btn--main" data-open-tray
                >Відкрити піднос · ${fmtPrice(B.trayTotal())}</button></div>
          </div>`);
      },
      contact: (b) => {
        const title = b.short
          ? 'Або одразу до менеджера'
          : 'Менеджер Don Puer · ' + esc(SHOP.hours);
        const phones = join(SHOP.phones, (t) => `<a href="${t.href}">${esc(t.t)}</a>`);
        const wa = b.short ? '' : `<a href="${SHOP.whatsapp}"${blank}>WhatsApp</a>`;
        return h(`
          <div class="dp-chat-links">
            <p>${ICON.phone}${title}</p>
            <div>${phones}<a href="${SHOP.telegram}"${blank}>Telegram</a>${wa}</div>
          </div>`);
      },
      nav: (b) => {
        const link = (n) => {
          if (n.href) return `<a href="${n.href}"${blank}>${esc(n.l)}</a>`;
          if (n.go)
            return `<button type="button" data-go="${n.go}" data-label="${esc(n.l)}">${esc(n.l)}</button>`;
          if (n.calc) return `<button type="button" data-calc="${n.calc}">${esc(n.l)}</button>`;
          return `<button type="button" data-site="${n.site}">${esc(n.l)}</button>`;
        };
        return h(`
          <div class="dp-chat-links">
            <p>${ICON.ext}Перейти на сайті</p>
            <div>${join(b.items, link)}</div>
          </div>`);
      },
      steps: (b) => {
        const step = (s, i) => `<li style="--i:${i}"
          ><i>${i + 1}</i><p><b>${esc(s.b)}</b><small>${esc(s.s)}</small></p></li>`;
        const cta = b.cta
          ? `<button type="button" class="dp-chat-btn dp-chat-btn--main" data-site="${b.cta.site}"
              >${esc(b.cta.l)}${ICON.right}</button>`
          : '';
        return h(`
          <div class="dp-chat-steps">
            <p class="dp-chat-bundle-t">${esc(b.title)}</p>
            <ol>${join(b.items, step)}</ol>
            ${cta}
          </div>`);
      },
      ship: (b) => {
        if (!b.free)
          return h(`
            <div class="dp-chat-ship">
              <p
                ><span>Піднос <b>${fmtPrice(b.sum)}</b></span
                ><small>Нова пошта · Укрпошта</small></p>
              <p class="dp-chat-mut">Відправка за 2–3 робочі дні, доставка ще 2–3 дні.</p>
            </div>`);
        const pct = Math.min(100, Math.round((b.sum / b.free) * 100)),
          left = Math.max(0, b.free - b.sum);
        const head = left
          ? `До безкоштовної доставки <b>${fmtPrice(left)}</b>`
          : '<b>Доставка безкоштовна</b>';
        return h(`
          <div class="dp-chat-ship">
            <p><span>${head}</span><small>${fmtPrice(b.sum)} з ${fmtPrice(b.free)}</small></p>
            <i style="--p:${pct}%"></i>
          </div>`);
      },
      /* картки товарів як у каталозі сайту: фото, назва, смак, ціна, «У піднос» */
      cards: (b, B) => {
        const card = (p, i) => `
          <article class="dp-chat-card" style="--i:${i}">
            <button type="button" class="dp-chat-card-img" data-go="prod:${p.id}"
              data-label="Розкажіть про ${esc(p.short)}"
              >${img(p)}<span class="dp-chat-badge">В наявності</span></button>
            <a class="dp-chat-card-n" href="${p.href}"${blank}>${esc(p.short)}</a>
            <span class="dp-chat-card-t">${esc(B.KIND_LABEL[p.kind])} · ${esc(p.taste.join(', '))}</span>
            <p class="dp-chat-card-f"><b>${fmtPrice(p.price)}</b>${trayBtn(p, B)}</p>
          </article>`;
        const el = h(`
          <div class="dp-chat-cards">
            <div class="dp-chat-cards-h"
              ><b>${esc(b.title || 'Підбірка')}</b
              ><span
                ><button type="button" class="dp-chat-arr" aria-label="Назад">${ICON.left}</button
                ><button type="button" class="dp-chat-arr" aria-label="Далі">${ICON.right}</button
              ></span></div>
            <div class="dp-chat-track">${join(b.ids.map(B.byId), card)}</div>
          </div>`);
        const track = $('.dp-chat-track', el),
          [pv, nx] = $$('.dp-chat-arr', el);
        const step = () =>
          track.firstElementChild
            ? track.firstElementChild.getBoundingClientRect().width + 10
            : 200;
        const upd = () => {
          pv.disabled = track.scrollLeft <= 2;
          nx.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
        };
        pv.addEventListener('click', () =>
          track.scrollBy({ left: -step(), behavior: RM ? 'auto' : 'smooth' }),
        );
        nx.addEventListener('click', () =>
          track.scrollBy({ left: step(), behavior: RM ? 'auto' : 'smooth' }),
        );
        track.addEventListener('scroll', upd, { passive: true });
        requestAnimationFrame(upd);
        return el;
      },
      /* компактний список товарів (для №5) */
      rows: (b, B) => {
        const row = (p, i) => `<li style="--i:${i}"
          >${img(p)}<button type="button" class="dp-chat-row-n" data-go="prod:${p.id}"
            data-label="Розкажіть про ${esc(p.short)}"
            >${esc(p.short)}<small
              >${esc(B.KIND_LABEL[p.kind])} · ${esc(p.taste.slice(0, 2).join(', '))}</small
            ></button
          ><b>${fmtPrice(p.price)}</b>${trayBtn(p, B)}</li>`;
        return h(`
          <div class="dp-chat-list">
            <p class="dp-chat-bundle-t">${esc(b.title || 'Підбірка')}</p>
            <ul class="dp-chat-rows">${join(b.ids.map(B.byId), row)}</ul>
          </div>`);
      },
    };
    return Object.assign(R, o);
  }

  /* ---------- піднос: нижній аркуш ---------- */
  function openTray(root, B) {
    let sh = $('.dp-chat-sheet', root);
    const fill = () => {
      const items = B.trayItems(),
        hint = B.trayHint();
      const count = items.length
        ? `${items.length} ${plural(items.length, 'позиція', 'позиції', 'позицій')}`
        : 'Поки порожньо';
      const row = (p, i) => `<li style="--i:${i}"
        >${img(p)}<a href="${p.href}"${blank}
          >${esc(p.short)}<small>${esc(B.KIND_LABEL[p.kind])}</small></a
        ><b>${fmtPrice(p.price)}</b
        ><button type="button" class="dp-chat-icon" data-rm="${p.id}"
          aria-label="Прибрати ${esc(p.short)}">${ICON.close}</button></li>`;
      const empty =
        '<li class="dp-chat-empty">Натисніть «+» на картці чаю чи посуду, і він з’явиться тут.</li>';
      const add = hint.add
        ? `<button type="button" class="dp-chat-btn" data-hint-add="${hint.add}"
            >${ICON.plus}Додати</button>`
        : '';
      const off = items.length ? '' : ' is-off';
      $('.dp-chat-sheet-body', sh).innerHTML = `
        <div class="dp-chat-sheet-h"
          ><p><b>Мій чайний піднос</b><small>${count}</small></p
          ><button type="button" class="dp-chat-icon" data-close-tray
            aria-label="Закрити піднос">${ICON.close}</button></div>
        <ul class="dp-chat-rows dp-chat-sheet-list">${join(items, row) || empty}</ul>
        <p class="dp-chat-sheet-hint"
          >${ICON.leaf}<span>${esc(typeof hint === 'string' ? hint : hint.text)}</span>${add}</p>
        <div class="dp-chat-foot"
          ><span>Разом <b>${fmtPrice(B.trayTotal())}</b></span
          ><a class="dp-chat-btn dp-chat-btn--main${off}" href="${items[0] ? items[0].href : SITE}"${blank}
            >Оформити на donpuer.com</a></div>`;
    };
    if (!sh) {
      sh = h(`
        <div class="dp-chat-sheet" role="dialog" aria-label="Мій чайний піднос">
          <div class="dp-chat-sheet-scrim" data-close-tray></div>
          <div class="dp-chat-sheet-panel"><div class="dp-chat-sheet-body"></div></div>
        </div>`);
      $('.dp-chat-win', root).appendChild(sh);
      sh.addEventListener('click', (e) => {
        if (e.target.closest('[data-close-tray]')) {
          sh.classList.remove('is-open');
          return;
        }
        const rm = e.target.closest('[data-rm]');
        if (rm) {
          B.toggleTray(rm.dataset.rm);
          return;
        }
        const ad = e.target.closest('[data-hint-add]');
        if (ad) B.addTray([ad.dataset.hintAdd]);
      });
      B.onTray(() => {
        if (sh.classList.contains('is-open')) fill();
      });
    }
    fill();
    requestAnimationFrame(() => sh.classList.add('is-open'));
  }

  /* ---------- каркас вікна: шапка, стрічка, швидкі теми, поле вводу ---------- */
  function shell(o) {
    const status = o.status || 'на зв’язку · відповідає одразу';
    const tabs = join(
      QUICK,
      (g, i) =>
        `<button type="button" role="tab" data-qtab="${i}" aria-selected="${!i}">${g.t}</button>`,
    );
    const chip = (x) =>
      `<button type="button" class="dp-chat-chip" data-go="${x.go}" data-label="${esc(x.l)}"
        >${esc(x.l)}</button>`;
    const panels = join(
      QUICK,
      (g, i) =>
        `<div class="dp-chat-quick-chips${i ? '' : ' is-on'}" data-qpanel="${i}"
          >${join(g.items, chip)}</div>`,
    );
    return `<div class="dp-chat-win" role="dialog" aria-label="AI Чайний Сомельє Don Puer">
  <header class="dp-chat-head">
    <span class="dp-chat-logo" aria-hidden="true">${LOGO}</span>
    <p class="dp-chat-who"
      ><b>Чайний майстер</b><small><i class="dp-chat-online"></i>${status}</small></p>
    <button type="button" class="dp-chat-icon" data-open-tray aria-label="Мій чайний піднос"
      >${ICON.tray}<em class="dp-chat-count" data-tray-count hidden>0</em></button>
    <button type="button" class="dp-chat-icon" data-dp-chat-close aria-label="Згорнути чат"
      >${ICON.close}</button>
  </header>
  <div class="dp-chat-log" aria-live="polite">${o.start || ''}</div>
  <div class="dp-chat-quick" hidden><div class="dp-chat-quick-in">
    <div class="dp-chat-quick-tabs" role="tablist">${tabs}</div>
    ${panels}
  </div></div>
  <form class="dp-chat-form">
    <button type="button" class="dp-chat-icon dp-chat-qbtn" data-quick-toggle
      aria-expanded="false" aria-label="Швидкі теми">${ICON.menu}</button>
    <input type="text" placeholder="${o.placeholder || 'Напишіть, що шукаєте…'}"
      aria-label="Повідомлення" autocomplete="off" enterkeyhint="send">
    <button type="submit" class="dp-chat-send" aria-label="Надіслати">${ICON.send}</button>
  </form>
</div>`;
  }
  /* підключення: діалог, піднос, калькулятор, швидкі теми, закриття */
  function mount(root, B, o) {
    root.innerHTML = shell(o);
    const log = $('.dp-chat-log', root);
    const render = makeRender(root, o.render);
    if (o.cardsAsRows) render.cards = render.rows; /* №5: компактні списки замість каруселі */
    if (o.beforeAsk) render.beforeAsk = o.beforeAsk;
    const chat = makeChat({ B, log, render, typingMs: RM ? 0 : 520 });
    root.chat = chat;
    chat.bindInput($('.dp-chat-form', root), $('.dp-chat-form input', root));
    const quick = $('.dp-chat-quick', root),
      qb = $('[data-quick-toggle]', root);
    const setQuick = (open) => {
      qb.setAttribute('aria-expanded', String(open));
      if (open) {
        quick.hidden = false;
        requestAnimationFrame(() => quick.classList.add('is-open'));
      } else {
        quick.classList.remove('is-open');
        setTimeout(() => {
          if (!quick.classList.contains('is-open')) quick.hidden = true;
        }, 300);
      }
    };
    root.addEventListener('click', (e) => {
      const t = e.target.closest('[data-qtab]');
      if (t) {
        $$('[data-qtab]', root).forEach((x) => x.setAttribute('aria-selected', String(x === t)));
        $$('[data-qpanel]', root).forEach((p) =>
          p.classList.toggle('is-on', p.dataset.qpanel === t.dataset.qtab),
        );
        return;
      }
      if (e.target.closest('[data-quick-toggle]')) {
        setQuick(qb.getAttribute('aria-expanded') !== 'true');
        tactile(qb);
        return;
      }
      if (e.target.closest('.dp-chat-quick [data-go]')) setQuick(false);
      const c = e.target.closest('[data-calc]');
      if (c) {
        tactile(c);
        document.dispatchEvent(
          new CustomEvent('dp:calc', {
            detail: {
              kind: c.dataset.calc,
              method: c.dataset.method || '',
              ware: B.S.lastWare,
              root,
            },
          }),
        );
        return;
      }
      if (e.target.closest('[data-open-tray]')) {
        openTray(root, B);
        return;
      }
      const st = e.target.closest('[data-site]');
      if (st) {
        tactile(st);
        if (st.dataset.site === 'checkout') {
          openTray(root, B);
          return;
        }
        window.open(
          SITE + ({ home: '/search', ware: '/posud-ta-aksesuary' }[st.dataset.site] || '/'),
          '_blank',
          'noopener',
        );
      }
      if (e.target.closest('[data-dp-chat-close]')) root.classList.add('is-closed');
    });
    const syncTray = () => {
      $$('[data-tray]', root).forEach((b) => {
        const on = B.inTray(b.dataset.tray);
        b.classList.toggle('is-in', on);
        b.setAttribute('aria-pressed', String(on));
      });
      $$('[data-tray-count]', root).forEach((el) => {
        el.textContent = B.S.tray.length;
        el.hidden = !B.S.tray.length;
      });
    };
    B.onTray(syncTray);
    syncTray();
    chat.bindGo(root);
    return { chat, log, render };
  }

  window.DPNativeChat = {
    ICON,
    MOODS,
    SCENES,
    QUICK,
    COMPASS,
    img,
    trayBtn,
    strDots,
    mount,
    esc,
    fmtPrice,
    tactile,
    h,
    $,
    $$,
    RM,
  };
})();
