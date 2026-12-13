/* ================= Нативний кит калькулятора (варіанти 4–6) =================
   Світла сцена посуду, таймер з барабанами цифр, піали-прогрес, шкала проливів, 5 кроків «Тонкощі».
   Дані (TEAS, VESSELS, STR, LIQ) і геометрія посуду (VDEF) беруться з js/calc.js без змін.
   Усі класи з префіксом dp-calc-, кольори лише з css/native-tokens.css. */
(() => {
  'use strict';
  const C = window.DPCalc;
  if (!C) return;
  const { TEAS, VESSELS, STR, LIQ, VDEF, VKEY_TYPE, LEAF_SHAPE, VICON, PHOTO_DATA, PHOTO_ALT } = C;
  const TK = Object.keys(TEAS),
    VK = Object.keys(VESSELS),
    SK = Object.keys(STR);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (t) =>
    String(t).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const fmtNum = (n) => String(Math.round(n * 10) / 10).replace('.', ',');
  let uid = 0;

  /* ---------- сцена посуду: ті самі 4 силуети, світлі контури ---------- */
  const pre = (svg) => svg.replace(/class="(gl|gls|hl|rim|mesh)"/g, 'class="dp-calc-$1"');
  function rng(seed) {
    let s = seed;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }
  function leaves(tea, bed, n = 15) {
    const r = rng(TK.indexOf(tea) * 97 + 11 + Math.round(bed.w));
    let out = '';
    for (let i = 0; i < n; i++) {
      const t = r() * 2 - 1,
        x = bed.cx + (t * bed.w) / 2,
        y = bed.y - Math.pow(Math.abs(t), 2) * bed.curve - r() * 7 - (i > n * 0.6 ? 5 : 0);
      const rot = Math.round(r() * 360),
        sc = (bed.s || 1) * (0.85 + r() * 0.3);
      const delay = (i * 0.04 + r() * 0.1).toFixed(2),
        dx = Math.round((r() - 0.5) * 60),
        rz = Math.round((r() - 0.5) * 300);
      const place = `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${sc.toFixed(2)})`;
      // float in the pour: rise, swirl, settle back (values per leaf)
      const fx = Math.round((r() - 0.5) * 26),
        fy = -Math.round(12 + r() * 26 + (i % 3) * 4),
        fr = Math.round((r() - 0.5) * 140),
        fd = (r() * 0.35).toFixed(2);
      out += `
        <g class="dp-calc-lf" style="--dl:${delay}s;--dx:${dx}px;--rz:${rz}deg">
          <g class="dp-calc-lfx" style="--fx:${fx}px;--fy:${fy}px;--fr:${fr}deg;--fd:${fd}s">
            <g transform="${place}">${LEAF_SHAPE[tea](r)}</g>
          </g>
        </g>`;
    }
    return out;
  }
  /* ---------- жива вода: дві хвилі, що біжать назустріч ---------- */
  // Periodic wave from x0 to x1 (wavelength L, amplitude a) closed down to `deep`.
  function wavePath(y, deep, a, L = 60, x0 = -60, x1 = 420, open = false) {
    let d = `M${x0} ${y} q${L / 4} ${-a} ${L / 2} 0`;
    for (let x = x0 + L / 2; x < x1; x += L / 2) d += ` t${L / 2} 0`;
    return open ? d : `${d} V${deep} H${x0} Z`;
  }
  // cx = horizontal pivot of the slosh; the level itself is moved by .dp-calc-liq
  function water(y, deep, cx) {
    return `
      <g class="dp-calc-slosh" style="transform-origin:${cx}px ${y}px">
        <g class="dp-calc-amp" style="transform-origin:${cx}px ${y}px">
          <path class="dp-calc-wave dp-calc-wave--b" d="${wavePath(y - 1, deep, 2.6, 74)}"/>
          <path class="dp-calc-wave dp-calc-wave--f" d="${wavePath(y + 1, deep, 2, 60)}"/>
          <path class="dp-calc-surf" d="${wavePath(y + 1, deep, 2, 60, -60, 420, true)}"/>
        </g>
      </g>`;
  }
  /* круглий медальйон-таймер (№6): настій піднімається всередині кола */
  function medal() {
    const id = `dpcm${++uid}`;
    return `
      <svg class="dp-calc-medal-svg" viewBox="0 0 220 220" aria-hidden="true" focusable="false">
        <defs><clipPath id="${id}"><circle cx="110" cy="110" r="94"/></clipPath></defs>
        <circle class="dp-calc-medal-bg" cx="110" cy="110" r="106"/>
        <g clip-path="url(#${id})">
          <g class="dp-calc-liq" style="--h:196px">${water(16, 230, 110)}</g>
          <g class="dp-calc-leaves" data-medal-leaves></g>
          <g class="dp-calc-rip" data-cy="16"></g>
        </g>
        <circle class="dp-calc-medal-track" cx="110" cy="110" r="101"/>
        <circle class="dp-calc-medal-ring" cx="110" cy="110" r="101" pathLength="100"/>
      </svg>`;
  }
  function scene() {
    const id = `dpcs${++uid}`;
    const clips = Object.entries(VDEF)
      .map(([k, d]) => `<clipPath id="${id}-${k}"><path d="${d.clip}"/></clipPath>`)
      .join('');
    const vessel = (vk) => {
      const [type, sc] = VKEY_TYPE[vk],
        d = VDEF[type],
        top = type === 'tipod' ? 6 : 18,
        surf = d.top - 6;
      const ripple = `<ellipse cx="150" cy="${surf}" rx="96" ry="5"/>`;
      const deep = d.bottom + 20;
      return `
        <g class="dp-calc-v" data-vk="${vk}">
          <g transform="translate(150 232) scale(${sc}) translate(-150 -232)">
            ${pre(d.back)}
            <g class="dp-calc-pour">
              <path class="dp-calc-pw" d="M150 ${top}V${d.bottom}"/>
              <path class="dp-calc-pc" d="M150 ${top}V${d.bottom}"/>
            </g>
            <g clip-path="url(#${id}-${type})">
              <g class="dp-calc-liq" style="--h:${d.bottom - d.top + 4}px">
                ${water(surf, deep, 150)}
              </g>
              <g class="dp-calc-leaves"></g>
              <g class="dp-calc-rip" data-cy="${surf}">${ripple.repeat(3)}</g>
            </g>
            ${pre(d.front)}
            <g class="dp-calc-lid" style="--open:${d.lidOpen}">${pre(d.lid)}</g>
          </g>
        </g>`;
    };
    return `
      <svg class="dp-calc-scene" viewBox="0 26 300 226" aria-hidden="true" focusable="false">
        <defs>${clips}</defs>
        <ellipse class="dp-calc-floor" cx="150" cy="238" rx="112" ry="7"/>
        <g class="dp-calc-steam">
          <path d="M127 74c-9-11 8-17 0-28c-7-9 7-14 0-22"/>
          <path d="M150 68c-10-12 9-18 0-30c-8-10 8-15 0-24"/>
          <path d="M173 74c-8-11 8-16 0-27c-7-9 6-13 0-21"/>
        </g>
        ${VK.map(vessel).join('')}
      </svg>`;
  }
  function sceneUpdate(svg, E) {
    const vk = E.st.vessel,
      type = VKEY_TYPE[vk][0];
    $$('.dp-calc-v', svg).forEach((g) => {
      const on = g.dataset.vk === vk;
      g.classList.toggle('is-on', on);
      const lv = $('.dp-calc-leaves', g),
        key = on ? E.st.tea + vk : '';
      if (lv.dataset.key !== key) {
        lv.dataset.key = key;
        lv.innerHTML = on ? leaves(E.st.tea, VDEF[type].bed) : '';
      }
    });
  }
  const MEDAL_BED = { cx: 110, y: 200, w: 124, curve: 12, s: 0.95 };
  function medalUpdate(svg, E) {
    const lv = $('[data-medal-leaves]', svg);
    if (lv && lv.dataset.key !== E.st.tea) {
      lv.dataset.key = E.st.tea;
      lv.innerHTML = leaves(E.st.tea, MEDAL_BED, 9);
    }
  }
  /* брижі по настою від курсора і дотику; тап до старту дає коротку пробну струю */
  function bindScene(root, wrap) {
    const svg = $('.dp-calc-scene, .dp-calc-medal-svg', wrap);
    const isMedal = svg.classList.contains('dp-calc-medal-svg');
    let lastRip = 0,
      tapT = 0;
    const ripple = (e, big) => {
      if (RM || (root.dataset.phase === 'idle' && !root.classList.contains('is-tap'))) return;
      const now = performance.now();
      if (!big && now - lastRip < 280) return;
      lastRip = now;
      const g = $(isMedal ? '.dp-calc-rip' : '.dp-calc-v.is-on .dp-calc-rip', svg);
      if (!g) return;
      const m = g.getScreenCTM();
      if (!m) return;
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const [lo, hi] = isMedal ? [40, 180] : [80, 220];
      const x = Math.max(lo, Math.min(hi, pt.matrixTransform(m.inverse()).x));
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
      el.setAttribute('cx', x.toFixed(1));
      el.setAttribute('cy', g.dataset.cy);
      el.setAttribute('rx', big ? 70 : 44);
      el.setAttribute('ry', big ? 4.5 : 3.2);
      el.setAttribute('class', 'dp-calc-rx');
      el.addEventListener('animationend', () => el.remove());
      g.appendChild(el);
      if (big) slosh(root);
    };
    wrap.addEventListener('pointermove', (e) => ripple(e, false));
    wrap.addEventListener('pointerdown', (e) => {
      if (!RM && root.dataset.phase === 'idle') {
        root.classList.add('is-tap', 'is-pouring');
        clearTimeout(tapT);
        tapT = setTimeout(() => {
          root.classList.remove('is-pouring');
          tapT = setTimeout(() => root.classList.remove('is-tap'), 1800);
        }, 1400);
        setTimeout(() => ripple(e, true), 650);
      } else ripple(e, true);
    });
  }

  /* ---------- цифри ---------- */
  const STRIP = '0123456789'
    .repeat(3)
    .split('')
    .map((d) => `<i>${d}</i>`)
    .join('');
  function rollTime(el, s) {
    if (el._rt === s) return;
    el._rt = s;
    el.setAttribute('aria-label', s);
    if (RM) {
      el.textContent = s;
      return;
    }
    const pat = s.replace(/\d/g, '0');
    if (el._pat !== pat || !el._cols) {
      el._pat = pat;
      el.classList.add('dp-calc-rt');
      el.innerHTML = [...s]
        .map((ch) =>
          /\d/.test(ch)
            ? `<span class="dp-calc-rd" aria-hidden="true"
                ><span class="dp-calc-rd-z">0</span
                ><span class="dp-calc-rd-s">${STRIP}</span
              ></span>`
            : `<span class="dp-calc-rc" aria-hidden="true">${ch}</span>`,
        )
        .join('');
      el._cols = $$('.dp-calc-rd', el).map((col) => ({
        col,
        st: col.querySelector('.dp-calc-rd-s'),
        z: col.querySelector('.dp-calc-rd-z'),
        pos: -1,
      }));
    }
    let k = 0;
    [...s].forEach((ch) => {
      if (!/\d/.test(ch)) return;
      const c = el._cols[k++];
      const d = Number(ch);
      // At rest the column shows a plain digit (.dp-calc-rd-z), so every digit
      // sits on one baseline. The strip is only visible while it rolls.
      const settle = () => {
        c.pos = 10 + d;
        c.st.style.transition = 'none';
        c.st.style.transform = `translateY(${-c.pos * 1.1}em)`;
        c.z.textContent = String(d);
        c.col.classList.remove('is-rolling');
      };
      if (c.pos < 0) {
        settle();
        return;
      }
      const cur = ((c.pos % 10) + 10) % 10;
      if (cur === d) return;
      let delta = (((d - cur) % 10) + 10) % 10;
      if (delta > 5) delta -= 10;
      c.pos += delta;
      c.col.classList.add('is-rolling');
      c.st.style.transition = '';
      c.st.style.transform = `translateY(${-c.pos * 1.1}em)`;
      clearTimeout(c.tm);
      c.tm = setTimeout(settle, 380);
    });
  }
  const numSt = new WeakMap();
  function animNum(el, to) {
    const from = numSt.has(el) ? numSt.get(el) : to;
    numSt.set(el, to);
    if (from === to || RM) {
      el.textContent = fmtNum(to);
      return;
    }
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 320),
        e = 1 - Math.pow(1 - k, 3);
      if (numSt.get(el) !== to) return;
      el.textContent = fmtNum(k < 1 ? Math.round((from + (to - from) * e) * 2) / 2 : to);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function swap(el, text) {
    if (el.textContent === text) return;
    if (RM || !el.textContent) {
      el.textContent = text;
      return;
    }
    el.classList.add('dp-calc-sw', 'is-out');
    clearTimeout(el._sw);
    el._sw = setTimeout(() => {
      el.textContent = text;
      el.classList.remove('is-out');
    }, 160);
  }

  /* ---------- контроли ---------- */
  const thumb = (k) =>
    `<span class="dp-calc-thumb" role="img" aria-label="${esc(PHOTO_ALT[k] || TEAS[k].label)}"
      style="background-image:url('${PHOTO_DATA[k]}');--liq:${LIQ[k]}"></span>`;
  const vIcon = (type) =>
    `<svg class="dp-calc-vico" viewBox="0 0 64 48" fill="currentColor" aria-hidden="true"
      >${VICON[type]}</svg>`;
  /* іконки міцності: 1–3 чайні листки, вогники або краплі */
  const SICON = {
    leaf: '<path d="M4 20C4 9 12 3 21 3c0 10-6 18-17 17z"/><path class="dp-calc-si-v" d="M5 19 15 9"/>',
    flame:
      '<path d="M12 2c1.6 4.6 6.5 7 6.5 13a6.5 6.5 0 0 1-13 0c0-3.2 1.6-4.8 3.2-6.4 0 2.4.8 4 2.4 4-.8-4 0-8 .9-10.6z"/>',
    drop: '<path d="M12 2.5C9.2 7 5.5 10.4 5.5 14.8a6.5 6.5 0 0 0 13 0C18.5 10.4 14.8 7 12 2.5z"/>',
  };
  const sIcons = (n, kind) =>
    Array.from(
      { length: n },
      (_, i) =>
        `<svg class="dp-calc-si" style="--k:${i}" viewBox="0 0 24 24" aria-hidden="true">${SICON[kind]}</svg>`,
    ).join('');
  // Inline children of buttons are glued with `><` at line breaks, so no
  // whitespace text nodes change the chip height.
  const ctl = {
    tea: (cls = 'dp-calc-tea') =>
      TK.map(
        (k) => `
          <button type="button" class="${cls}" data-set="tea" data-v="${k}"
            >${thumb(k)}<span>${esc(TEAS[k].label)}</span></button>`,
      ).join(''),
    vessel: (cls = 'dp-calc-ves', icon = true) =>
      VK.map((k) => {
        const v = VESSELS[k];
        const [name, ml] = v.label.split(/ (?=\d)/);
        return `
          <button type="button" class="${cls}" data-set="vessel" data-v="${k}" data-m="${v.m}"
            >${icon ? vIcon(v.type) : ''}<span>${esc(name)}</span
            ><small class="dp-calc-num">${esc(ml || '')}</small></button>`;
      }).join(''),
    strength: (cls = 'dp-calc-str', kind = 'leaf') =>
      SK.map(
        (k, i) => `
          <button type="button" class="${cls}" data-set="strength" data-v="${k}"
            ><span class="dp-calc-sico dp-calc-sico--${kind}">${sIcons(i + 1, kind)}</span
            ><span class="dp-calc-str-l">${esc(STR[k].label)}</span></button>`,
      ).join(''),
  };

  /* ---------- піали-прогрес ---------- */
  function cup(p, pref, prevDone) {
    const id = `${pref}c${p.i}`;
    const bowl = 'M6 7h44c0 14-9.5 23-22 23S6 21 6 7z';
    const cls = cx(
      'dp-calc-cup',
      p.done && 'is-done',
      p.cur && 'is-cur',
      p.done && !prevDone.has(p.i) && 'is-just',
    );
    return `
      <button type="button" class="${cls}" data-pour="${p.i}" ${pourAria(p)}>
        <svg class="dp-calc-piala" viewBox="0 0 56 36" aria-hidden="true">
          <defs><clipPath id="${id}"><path d="${bowl}"/></clipPath></defs>
          <path class="dp-calc-piala-in" d="${bowl}"/>
          <g clip-path="url(#${id})">
            <g class="dp-calc-lvl">
              <path class="dp-calc-tea-fill" d="M-28 9q7-2.4 14 0t14 0 14 0 14 0 14 0 14 0 14 0V44H-28z"/>
            </g>
          </g>
          <path class="dp-calc-piala-rim" d="M5 6.5h46c0 15-10.2 24.5-23 24.5S5 21.5 5 6.5z"/>
          <path class="dp-calc-piala-foot" d="M21 31.5h14"/>
        </svg
        ><span class="dp-calc-cup-n">${esc(p.name)}</span
        ><b class="dp-calc-num">${esc(p.label)}</b>
      </button>`;
  }
  /* class list from optional parts: cx('a', cond && 'b') */
  function cx(...parts) {
    return parts.filter(Boolean).join(' ');
  }
  function pourAria(p) {
    const label = `${esc(p.name)}, ${esc(p.label)}${p.done ? ', готово' : ''}`;
    return `aria-label="${label}"${p.cur ? ' aria-current="step"' : ''}`;
  }
  /* ---------- шкала проливів: відрізки пропорційні часу ---------- */
  function scale(p) {
    const cls = cx('dp-calc-seg', p.done && 'is-done', p.cur && 'is-cur');
    const w = (0.4 + p.w * 0.6).toFixed(3);
    return `
      <button type="button" class="${cls}" data-pour="${p.i}" style="--w:${w}" ${pourAria(p)}>
        <span class="dp-calc-seg-bar"><i></i></span>
        <span class="dp-calc-seg-t">
          <span>${esc(p.name)}</span>
          <b class="dp-calc-num">${esc(p.label)}</b>
        </span>
      </button>`;
  }

  /* ---------- римські мітки проливів з живою лінією (№5) ---------- */
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  function roman(p) {
    const cls = cx('dp-calc-rn', p.done && 'is-done', p.cur && 'is-cur');
    return `
      <button type="button" class="${cls}" data-pour="${p.i}" ${pourAria(p)}
        ><b class="dp-calc-rn-n">${ROMAN[p.i] || p.i + 1}</b
        ><span class="dp-calc-rn-t dp-calc-num">${esc(p.label)}</span></button>`;
  }
  /* ---------- кроки проливів з листком (№6) ---------- */
  function step(p) {
    const cls = cx('dp-calc-step', p.done && 'is-done', p.cur && 'is-cur');
    return `
      <button type="button" class="${cls}" data-pour="${p.i}" ${pourAria(p)}
        ><svg class="dp-calc-step-i" viewBox="0 0 24 24" aria-hidden="true">${SICON.leaf}</svg
        ><span class="dp-calc-step-n">${p.i + 1}</span
        ><b class="dp-calc-num">${esc(p.label)}</b></button>`;
  }

  /* ---------- східні кутики і бамбук ---------- */
  const corners = () =>
    '<span class="dp-calc-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
  const BAMBOO_LEAF = 'M0 0c9-5 26-7 44-3C27 3 10 5 0 0z';
  function bamboo(cls = '') {
    const node = (y) => `<path class="dp-calc-bb-node" d="M-5 ${y}h10"/>`;
    const leaf = (x, y, r, s, k) =>
      `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"
        ><path class="dp-calc-bb-leaf" style="--k:${k}" d="${BAMBOO_LEAF}"/></g>`;
    return `
      <svg class="dp-calc-bamboo ${cls}" viewBox="-60 0 200 320" aria-hidden="true" focusable="false">
        <g transform="translate(40 0) rotate(6)">
          <path class="dp-calc-bb-stem" d="M-3.5 0h7v320h-7z"/>
          ${[62, 138, 214, 290].map(node).join('')}
        </g>
        <g transform="translate(18 0) rotate(-4)">
          <path class="dp-calc-bb-stem" d="M-2.5 40h5v280h-5z"/>
          ${[104, 186, 268].map(node).join('')}
        </g>
        ${leaf(46, 62, -18, 1.2, 0)}${leaf(46, 64, 22, 1, 1)}${leaf(44, 138, -32, 1.05, 2)}
        ${leaf(20, 104, 200, 1.1, 3)}${leaf(20, 106, 158, 0.9, 4)}${leaf(48, 214, 14, 1.1, 5)}
        ${leaf(20, 186, 196, 1, 6)}
      </svg>`;
  }

  /* ---------- ковзна підкладка активної опції ---------- */
  // Containers with data-slide="fill|frame|line|bar" get one indicator that
  // moves to the pressed button (position from offsetLeft/Top, so it also
  // works inside horizontally scrolling strips and wrapping grids).
  function slideInit(box) {
    if (box._ind) return;
    const ind = document.createElement('i');
    ind.className = 'dp-calc-ind';
    ind.setAttribute('aria-hidden', 'true');
    box.prepend(ind);
    box._ind = ind;
    if (window.ResizeObserver) new ResizeObserver(() => slideMove(box)).observe(box);
  }
  function slideMove(box) {
    const ind = box._ind,
      on = box.querySelector('[aria-pressed="true"]');
    if (!ind) return;
    ind.classList.toggle('is-off', !on);
    if (!on) return;
    ind.style.setProperty('--ix', `${on.offsetLeft}px`);
    ind.style.setProperty('--iy', `${on.offsetTop}px`);
    ind.style.setProperty('--iw', `${on.offsetWidth}px`);
    ind.style.setProperty('--ih', `${on.offsetHeight}px`);
    if (!box._ready) {
      box._ready = true;
      requestAnimationFrame(() => box.classList.add('is-ready'));
    }
  }

  /* ---------- фізичний сплеск настою ---------- */
  function slosh(root) {
    if (RM) return;
    root.classList.remove('is-slosh');
    void root.offsetWidth; // restart the keyframes
    root.classList.add('is-slosh');
    clearTimeout(root._sl);
    root._sl = setTimeout(() => root.classList.remove('is-slosh'), 1500);
  }

  /* ---------- підключення варіанта до рушія ---------- */
  function wire(root, E, o = {}) {
    const pref = `dpcp${++uid}`;
    let prevDone = new Set(),
      phase = 'idle',
      pourT = 0,
      prevKey = '';
    root.addEventListener('click', (e) => {
      const page = e.target.closest('.dp-calc-page');
      if (page && !RM) {
        page.classList.remove('is-flip');
        void page.offsetWidth;
        page.classList.add('is-flip');
        setTimeout(() => page.classList.remove('is-flip'), 700);
      }
      const b = e.target.closest('[data-set],[data-act],[data-pour]');
      if (!b || !root.contains(b)) return;
      if (b.dataset.set) E.set(b.dataset.set, b.dataset.v);
      else if (b.dataset.act === 'toggle') E.toggle();
      else if (b.dataset.act === 'reset') E.reset();
      else if (b.dataset.pour != null) E.select(Number(b.dataset.pour));
    });
    $$('.dp-calc-stage', root).forEach((w) => bindScene(root, w));
    const paint = () => {
      const f = E.frac(),
        ph = E.tm.phase;
      root.dataset.phase = ph;
      root.style.setProperty('--f', f.toFixed(4));
      root.style.setProperty('--prog', ((E.st.idx + f) / E.pours().length).toFixed(4));
      if (ph === 'running' && phase !== 'running' && !RM) {
        slosh(root);
        root.classList.add('is-pouring');
        clearTimeout(pourT);
        pourT = setTimeout(() => root.classList.remove('is-pouring'), 2400);
      }
      if (ph !== 'running' && phase === 'running') {
        clearTimeout(pourT);
        root.classList.remove('is-pouring');
      }
      if (ph === 'running') root.classList.remove('is-tap');
      phase = ph;
      $$('[data-o="time"]', root).forEach((el) => rollTime(el, E.time()));
      $$('[data-o="label"]', root).forEach((el) => {
        if (el.textContent !== E.label()) el.textContent = E.label();
      });
      $$('[data-o="btn"]', root).forEach((el) => {
        if (el.textContent !== E.btn()) el.textContent = E.btn();
      });
      o.paint && o.paint(E, f);
    };
    const render = () => {
      const st = E.st,
        d = E.out(),
        pours = E.pours();
      $$('[data-set]', root).forEach((b) =>
        b.setAttribute('aria-pressed', String(st[b.dataset.set] === b.dataset.v)),
      );
      $$('[data-slide]', root).forEach((box) => {
        slideInit(box);
        slideMove(box);
      });
      const key = st.tea + st.vessel;
      if (prevKey && key !== prevKey) slosh(root);
      prevKey = key;
      root.style.setProperty('--liq', LIQ[st.tea]);
      root.dataset.tea = st.tea;
      root.dataset.vtype = VESSELS[st.vessel].type;
      $$('[data-o]', root).forEach((el) => {
        const k = el.dataset.o;
        if (k === 'grams') animNum(el, d.grams);
        else if (k in d) swap(el, String(d[k]));
      });
      $$('[data-o="count"]', root).forEach((el) => {
        el.textContent = `${st.done.size} з ${pours.length}`;
      });
      $$('[data-cups]', root).forEach((el) => {
        el.innerHTML = pours.map((p) => cup(p, pref, prevDone)).join('');
      });
      $$('[data-scale]', root).forEach((el) => {
        el.innerHTML = pours.map(scale).join('');
      });
      $$('[data-roman]', root).forEach((el) => {
        el.innerHTML = pours.map(roman).join('');
      });
      $$('[data-steps]', root).forEach((el) => {
        el.innerHTML = pours.map(step).join('');
      });
      $$('[data-tips]', root).forEach((el) => {
        const html = E.tips()
          .map((t, i) => (o.tip || tipCard)(t, i))
          .join('');
        if (el._html !== html) {
          el._html = html;
          el.innerHTML = html;
          o.afterTips && o.afterTips(el);
        }
      });
      $$('.dp-calc-scene', root).forEach((svg) => sceneUpdate(svg, E));
      $$('.dp-calc-medal-svg', root).forEach((svg) => medalUpdate(svg, E));
      prevDone = new Set(st.done);
      o.render && o.render(E, d);
      paint();
    };
    E.on('render', render);
    E.on('tick', paint);
    render();
    return { render, paint };
  }
  /* порада як сторінка чайної книжки: корінець, закладка-номер, кутик */
  const tipCard = ([h, d], i) => `
    <article class="dp-calc-tip dp-calc-page">
      <span class="dp-calc-spine" aria-hidden="true"></span>
      <span class="dp-calc-mark dp-calc-num">${String(i + 1).padStart(2, '0')}</span>
      <h4>${esc(h.replace(/\.$/, ''))}</h4>
      <p>${esc(d)}</p>
    </article>`;

  /* крапки під горизонтальною стрічкою карток на мобільному */
  function dots(track, box) {
    const sync = () => {
      const cards = [...track.children];
      if (!cards.length) return;
      const mid = track.scrollLeft + track.clientWidth / 2;
      let best = 0,
        bd = Infinity;
      cards.forEach((c, i) => {
        const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
        if (d < bd) {
          bd = d;
          best = i;
        }
      });
      if (box.children.length !== cards.length) box.innerHTML = cards.map(() => '<i></i>').join('');
      [...box.children].forEach((d, i) => d.classList.toggle('is-on', i === best));
    };
    let raf = 0;
    track.addEventListener(
      'scroll',
      () => {
        if (!raf)
          raf = requestAnimationFrame(() => {
            raf = 0;
            sync();
          });
      },
      { passive: true },
    );
    return sync;
  }

  window.DPNativeCalc = {
    TEAS,
    VESSELS,
    STR,
    LIQ,
    TK,
    VK,
    SK,
    esc,
    fmtNum,
    scene,
    medal,
    corners,
    bamboo,
    ctl,
    wire,
    tipCard,
    dots,
    RM,
  };
})();
