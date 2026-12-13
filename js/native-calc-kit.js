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
  /* чаїнки під кожен сорт: всередині .dp-calc-lfu, яка «розкривається» в окропі */
  const pick = (r, list) => list[Math.floor(r() * list.length)];
  const NLEAF = {
    // шматочок пресованого млинця з прожилками скрученого листа
    shu(r) {
      const c = pick(r, ['#3B2215', '#47291A', '#33200F', '#55321D']);
      const pts = Array.from({ length: 7 }, (_, k) => {
        const a = (k / 7) * Math.PI * 2 + r() * 0.5,
          R = 6.5 + r() * 4;
        return `${(Math.cos(a) * R * 1.25).toFixed(1)} ${(Math.sin(a) * R * 0.8).toFixed(1)}`;
      });
      return `<g class="dp-calc-lfu dp-calc-lfu--shu">
        <path d="M${pts.join(' L')}Z" fill="${c}"/>
        <path d="M-6 -1.5c3-1.6 6-1.4 9-2.6M-4 2.4c3-.8 5.6-.6 8.4-1.8" stroke="#9A6436" stroke-width=".9"
          stroke-linecap="round" fill="none" opacity=".7"/>
      </g>`;
    },
    // довгий скручений лист шену з центральною жилкою
    shen(r) {
      const c = pick(r, ['#6E6A3A', '#7E7443', '#5F5B33', '#8A7A47']);
      return `<g class="dp-calc-lfu dp-calc-lfu--roll">
        <path d="M-13 0.6C-7 -5.2 6 -5.6 13 -0.4C6 4.4 -6 4.8 -13 0.6Z" fill="${c}"/>
        <path d="M-12.4 0.5C-4 -1.4 5 -1.4 12.4 -0.4" stroke="rgba(255,248,220,.32)" stroke-width=".8" fill="none"/>
        <path d="M-13 0.6l-3.2 1.4" stroke="${c}" stroke-width="1.2" stroke-linecap="round"/>
      </g>`;
    },
    // щільна кулька улуну, що в окропі розкривається в цілий лист
    oolong(r) {
      const c = pick(r, ['#4C592A', '#5A6833', '#45512A']),
        l = pick(r, ['#6F7C3C', '#7E8A47', '#687536']),
        R = (4.2 + r() * 2).toFixed(1);
      return `<g class="dp-calc-lfu dp-calc-lfu--ool">
        <g class="dp-calc-lf-open">
          <path d="M-12 1C-6 -6.4 7 -6.8 13 -0.6C6 5.2 -6 6 -12 1Z" fill="${l}"/>
          <path d="M-11.4 0.8C-3 -1.6 5 -1.6 12.4 -0.6" stroke="rgba(255,250,225,.34)" stroke-width=".8" fill="none"/>
        </g>
        <g class="dp-calc-lf-ball">
          <circle r="${R}" fill="${c}"/>
          <path d="M-${R} 0q${R} -${R} ${R * 2} 0" stroke="rgba(255,250,225,.22)" stroke-width=".9" fill="none"/>
        </g>
      </g>`;
    },
    // тонкі скручені листки червоного з золотими кінчиками
    red(r) {
      const gold = r() < 0.7;
      return `<g class="dp-calc-lfu dp-calc-lfu--twist">
        <path d="M-12 2C-6 -3 -1 4 4 -1S10 1 12 -2" fill="none" stroke="#3C1E10" stroke-width="2.7"
          stroke-linecap="round"/>
        ${gold ? '<path d="M5 -0.8S10 1 12 -2" fill="none" stroke="#C9953F" stroke-width="2.3" stroke-linecap="round"/>' : ''}
      </g>`;
    },
    // плаский сріблясто-зелений листок
    green(r) {
      const c = pick(r, ['#9FA866', '#B4B97E', '#8E9A58', '#C3C38F']);
      return `<g class="dp-calc-lfu dp-calc-lfu--flat">
        <path d="M-12 0.4C-5 -3.6 5 -3.6 12 -0.2C5 3 -5 3.2 -12 0.4Z" fill="${c}"/>
        <path d="M-11 0.3C-3 -1.2 4 -1.2 11 -0.2" stroke="rgba(255,255,245,.6)" stroke-width=".7" fill="none"/>
      </g>`;
    },
  };
  /* теплі відтінки настою під кожен сорт */
  const NLIQ = {
    shu: '#5B2C16',
    shen: '#C28B3C',
    oolong: '#B8873C',
    red: '#9C4220',
    green: '#C9BC72',
  };
  /* міцність змінює густоту настою: м'яко світліше, міцно глибше */
  function mixHex(a, b, t) {
    const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const [x, y] = [p(a), p(b)];
    return `#${x
      .map((v, i) =>
        Math.round(v + (y[i] - v) * t)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')}`;
  }
  const STR_MIX = { soft: ['#FAF6F2', 0.3], strong: ['#2E2019', 0.24] };
  const liqFor = (tea, str) => {
    const base = NLIQ[tea] || LIQ[tea],
      m = STR_MIX[str];
    return m ? mixHex(base, m[0], m[1]) : base;
  };
  /* каліграфічні ієрогліфи сорту (контури з js/native-calc-glyphs.js) */
  const HZ_TEA = { shu: '熟', shen: '生', oolong: '乌龙', red: '红', green: '绿' };
  const HZ = window.DP_HANZI || {};
  const glyph = (ch, x, y, size) =>
    HZ[ch] ? `<path transform="translate(${x} ${y}) scale(${size / 1000})" d="${HZ[ch]}"/>` : '';
  // horizontal (for SVG medallion) or vertical (for №5) run of glyphs, 1000-unit grid
  function hzSVG(tea, vertical = false) {
    const chars = [...(HZ_TEA[tea] || '')];
    const n = chars.length;
    const vb = vertical ? `0 0 1000 ${n * 1000}` : `0 0 ${n * 1000} 1000`;
    const paths = chars
      .map((ch, i) => glyph(ch, vertical ? 0 : i * 1000, vertical ? i * 1000 : 0, 1000))
      .join('');
    return { vb, paths };
  }
  const seal = () =>
    `<svg class="dp-calc-seal" viewBox="-120 -120 1240 1240" aria-hidden="true" focusable="false"
      ><rect class="dp-calc-seal-f" x="-90" y="-90" width="1180" height="1180" rx="90"/>${glyph('茶', 0, 0, 1000)}</svg>`;
  /* міні-печатка «виконано» */
  const stamp = (cls = '') =>
    `<svg class="dp-calc-stamp ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"
      ><rect x="2.5" y="2.5" width="19" height="19" rx="4.5"/><path d="M7.4 12.4 10.6 15.4 16.8 8.6"/></svg>`;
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
            <g transform="${place}">${NLEAF[tea](r)}</g>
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
  function water(y, deep, cx, k = 1) {
    return `
      <g class="dp-calc-slosh" style="transform-origin:${cx}px ${y}px">
        <g class="dp-calc-amp" style="transform-origin:${cx}px ${y}px">
          <path class="dp-calc-wave dp-calc-wave--b" d="${wavePath(y - 1.5 * k, deep, 2.6 * k, 74)}"/>
          <path class="dp-calc-wave dp-calc-wave--f" d="${wavePath(y + k, deep, 2 * k, 60)}"/>
          <path class="dp-calc-surf" d="${wavePath(y + k, deep, 2 * k, 60, -60, 420, true)}"/>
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
          <svg class="dp-calc-medal-hz" data-hz-svg x="40" y="40" width="140" height="140"></svg>
          <g class="dp-calc-liq" style="--h:196px">
            ${water(16, 230, 110, 1.7)}
            <g class="dp-calc-rip" data-cy="16" data-cx="110"></g>
          </g>
          <g class="dp-calc-leaves" data-medal-leaves></g>
        </g>
        <circle class="dp-calc-medal-rim" cx="110" cy="110" r="108.6"/>
        <circle class="dp-calc-medal-rim2" cx="110" cy="110" r="96.2"/>
        <circle class="dp-calc-medal-track" cx="110" cy="110" r="101"/>
        <circle class="dp-calc-medal-ring" cx="110" cy="110" r="101" pathLength="100"/>
      </svg>`;
  }
  /* світла бамбукова чабань (№4): палуба з ламелями, бортик, піддон, стік крізь решітку */
  function chaban(id) {
    const n = 14;
    const gaps = Array.from({ length: n - 1 }, (_, i) => {
      const k = (i + 1) / n;
      return `<path d="M${(46 + 208 * k).toFixed(1)} 222L${(22 + 256 * k).toFixed(1)} 246"/>`;
    }).join('');
    const drips = [70, 104, 136, 166, 198, 230]
      .map(
        (x, i) =>
          `<path class="dp-calc-drip" style="--k:${i}" d="M${x} 247.6c-1.3 1.9-2 2.9-2 3.8a2 2 0 0 0 4 0c0-.9-.7-1.9-2-3.8z"/>`,
      )
      .join('');
    return `
      <g class="dp-calc-chaban">
        <defs><clipPath id="${id}-cb"><path d="M46 222H254L278 246H22Z"/></clipPath></defs>
        <path class="dp-calc-cb-tray" d="M18 246H282V254a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4z"/>
        <path class="dp-calc-cb-lip" d="M18 246H282"/>
        <path class="dp-calc-cb-deck" d="M46 222H254L278 246H22Z"/>
        <g clip-path="url(#${id}-cb)">
          <g class="dp-calc-cb-gaps">${gaps}</g>
          <path class="dp-calc-cb-sheen" d="M30 222h50l-6 24H8z"/>
          <ellipse class="dp-calc-cb-shadow" cx="150" cy="236" rx="92" ry="7"/>
        </g>
        <path class="dp-calc-cb-rim" d="M46 222H254L278 246H22Z"/>
        <g class="dp-calc-cb-drips">${drips}</g>
      </g>`;
  }
  /* блики кераміки / скла поверх силуету */
  const GLINT = {
    gaiwan:
      '<path class="dp-calc-glint" d="M74 124c2 26 14 50 34 66"/><path class="dp-calc-glint dp-calc-glint--s" d="M204 122c6 2 12 5 18 10"/>',
    pot: '<path class="dp-calc-glint" d="M92 134c-4 24 4 46 22 60"/><ellipse class="dp-calc-glint-d" cx="128" cy="124" rx="12" ry="2.6"/>',
    xishi:
      '<path class="dp-calc-glint" d="M88 150c0 22 10 40 28 50"/><ellipse class="dp-calc-glint-d" cx="126" cy="128" rx="13" ry="2.8"/>',
    tipod:
      '<path class="dp-calc-glint" d="M103 80v118"/><path class="dp-calc-glint dp-calc-glint--s" d="M196 84v40"/>',
  };
  function scene(o = {}) {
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
                <g class="dp-calc-rip" data-cy="${surf}" data-cx="150">${ripple.repeat(3)}</g>
              </g>
              <g class="dp-calc-leaves"></g>
              <path class="dp-calc-shade" d="${d.clip}"/>
            </g>
            ${pre(d.front)}
            ${GLINT[type] || ''}
            <g class="dp-calc-lid" style="--open:${d.lidOpen}">${pre(d.lid)}</g>
          </g>
        </g>`;
    };
    return `
      <svg class="dp-calc-scene${o.chaban ? ' dp-calc-scene--cb' : ''}" viewBox="0 26 300 ${o.chaban ? 234 : 226}"
        aria-hidden="true" focusable="false">
        <defs>${clips}</defs>
        ${o.chaban ? chaban(id) : '<ellipse class="dp-calc-floor" cx="150" cy="238" rx="112" ry="7"/>'}
        <ellipse class="dp-calc-ground" cx="150" cy="${o.chaban ? 234 : 236}" rx="84" ry="5.5"/>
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
      const hz = $('[data-hz-svg]', svg),
        g = hzSVG(E.st.tea);
      hz.setAttribute('viewBox', g.vb);
      hz.innerHTML = g.paths;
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
      style="--tc:${NLIQ[k]};--liq:${LIQ[k]}"
      ><i class="dp-calc-thumb-i" style="background-image:url('${PHOTO_DATA[k]}')"></i></span>`;
  const VICON_HL = {
    gaiwan: '<path d="M16.5 21.5c1 5.6 4.4 9.6 9.4 11.4"/><path d="M20 13.4c3-1.4 7-2 11-2"/>',
    pot: '<path d="M13.6 26c.4 5 3.6 8.6 8.8 10.4"/><path d="M27 14.4c2-.8 5-.9 8-.2"/>',
    long: '<path d="M21.6 12.4l-1.6 25"/>',
  };
  const vIcon = (type) =>
    `<svg class="dp-calc-vico" viewBox="0 0 64 48" fill="currentColor" aria-hidden="true"
      >${VICON[type]}<g class="dp-calc-vico-hl">${VICON_HL[type] || ''}</g></svg>`;
  /* іконки міцності: 1–3 чайні листки, вогники або краплі */
  const SICON = {
    // ботанічний лист: черешок, асиметрична пластина, центральна і бічні жилки
    leaf:
      '<path class="dp-calc-si-s" d="M4.6 21.6 7.6 17.4"/>' +
      '<path class="dp-calc-si-b" d="M7.6 17.4C4.4 11.6 7.4 4.6 20.2 2.4c1.4 8.6-3.2 15.6-12.6 15z"/>' +
      '<path class="dp-calc-si-v" d="M7.8 17.2C10.6 12.6 14 8.4 18.6 4.4M10.6 13.2 9.4 9.6M12.8 10.4l3.6-.4M14.6 8.4l-.6-3.2"/>',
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
    // brush: the indicator carries an ink stroke that is redrawn on each move
    if (box.dataset.slide === 'brush')
      ind.innerHTML = `<svg viewBox="0 0 220 12" preserveAspectRatio="none" focusable="false"
        ><path pathLength="1" d="M3 7.2C40 3.4 92 4.2 132 4.8s64 1.2 84-1.4c2.6 1 2.4 3.2-.4 4-24 3.4-60 1.6-100 1.6S30 9.8 5 9.4c-2.4-.2-3.2-1.4-2-2.2z"/></svg>`;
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
    if (box.dataset.slide === 'brush' && box._on !== on && !RM) {
      ind.classList.remove('is-stroke');
      void ind.offsetWidth;
      ind.classList.add('is-stroke');
    }
    box._on = on;
    if (!box._ready) {
      box._ready = true;
      requestAnimationFrame(() => box.classList.add('is-ready'));
    }
  }

  /* ---------- фізичний сплеск настою ---------- */
  function slosh(root) {
    if (RM) return;
    // широке коло по поверхні настою від центру
    $$('.dp-calc-v.is-on .dp-calc-rip, .dp-calc-medal-svg .dp-calc-rip', root).forEach((g) => {
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
      el.setAttribute('cx', g.dataset.cx || 150);
      el.setAttribute('cy', g.dataset.cy);
      el.setAttribute('rx', 72);
      el.setAttribute('ry', 4.6);
      el.setAttribute('class', 'dp-calc-rx');
      el.addEventListener('animationend', () => el.remove());
      g.appendChild(el);
    });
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
      prevKey = '',
      prevVes = '',
      tipKey = '',
      tipNow = -2,
      tipPh = '';
    const tipDone = new Set();
    // which tip matters right now: before start warm-up and rinse, while brewing the timing tip,
    // after a pour the serving tip
    const tipCur = () => {
      const n = E.tips().length,
        long = E.calc().long,
        ph = E.tm.phase;
      if (ph === 'running') return long ? 1 : 2;
      if (ph === 'done' || E.st.done.size) return Math.min(n - 1, long ? 2 : 3);
      const first = [0, 1].find((i) => !tipDone.has(i));
      return first == null ? -1 : first;
    };
    const tipSync = (force) => {
      const cur = tipCur(),
        ph = E.tm.phase;
      if (!force && cur === tipNow && ph === tipPh) return;
      const phChanged = ph !== tipPh;
      tipNow = cur;
      tipPh = ph;
      const n = E.tips().length;
      $$('[data-tip]', root).forEach((el) => {
        const i = Number(el.dataset.tip);
        el.classList.toggle('is-done', tipDone.has(i));
        el.classList.toggle('is-now', i === cur && !tipDone.has(i));
      });
      $$('[data-tip-done]', root).forEach((b) => {
        const on = tipDone.has(Number(b.dataset.tipDone));
        b.setAttribute('aria-pressed', String(on));
        const l = $('.dp-calc-tdl', b);
        if (l) l.textContent = on ? 'Виконано' : 'Позначити виконаним';
      });
      $$('[data-tipcount]', root).forEach((el) => {
        el.textContent = `виконано ${tipDone.size} з ${n}`;
      });
      root.style.setProperty('--tp', (tipDone.size / n).toFixed(3));
      root.style.setProperty('--tn', String(n));
      // №6: the ritual follows the brew when the phase changes
      if (phChanged && cur >= 0) $$('.dp-calc-rites', root).forEach((box) => riteSel(box, cur));
    };
    const tipToggle = (i, on) => {
      if (on ?? !tipDone.has(i)) tipDone.add(i);
      else tipDone.delete(i);
      tipSync(true);
    };
    root.addEventListener('click', (e) => {
      const page = e.target.closest('.dp-calc-page');
      if (page) {
        $$('.dp-calc-page.is-active', root).forEach(
          (p) => p !== page && p.classList.remove('is-active'),
        );
        page.classList.add('is-active');
      }
      if (page && !RM) {
        page.classList.remove('is-flip');
        void page.offsetWidth;
        page.classList.add('is-flip');
        setTimeout(() => page.classList.remove('is-flip'), 700);
      }
      const rite = e.target.closest('[data-rite]');
      if (rite) riteSel(rite.parentElement, Number(rite.dataset.rite));
      const td = e.target.closest('[data-tip-done]');
      if (td) {
        tipToggle(Number(td.dataset.tipDone));
        return;
      }
      const nx = e.target.closest('[data-rite-next]');
      if (nx) {
        const box = nx.closest('.dp-calc-rites'),
          i = Number(nx.dataset.riteNext),
          n = $$('[data-rite]', box).length;
        tipToggle(i, true);
        riteSel(box, (i + 1) % n);
        const t = $(`[data-rite="${(i + 1) % n}"]`, box);
        t && t.focus({ preventScroll: true });
        return;
      }
      const tap = e.target.closest('[data-tip-tap]');
      if (tap && !e.target.closest('a,button:not([data-tip-tap])'))
        tipToggle(Number(tap.dataset.tip));
      const b = e.target.closest('[data-set],[data-act],[data-pour]');
      if (!b || !root.contains(b)) return;
      if (b.dataset.set) {
        if (!RM) {
          b.classList.remove('is-press');
          void b.offsetWidth;
          b.classList.add('is-press');
          setTimeout(() => b.classList.remove('is-press'), 600);
        }
        E.set(b.dataset.set, b.dataset.v);
      } else if (b.dataset.act === 'toggle') E.toggle();
      else if (b.dataset.act === 'reset') E.reset();
      else if (b.dataset.act === 'ask') {
        const st = E.st;
        document.dispatchEvent(
          new CustomEvent('dp:ask-sommelier', {
            detail: {
              kind: st.tea,
              teaName: TEAS[st.tea].label,
              vesselName: VESSELS[st.vessel].label,
              method: VESSELS[st.vessel].m,
              root,
            },
          }),
        );
      } else if (b.dataset.pour != null) E.select(Number(b.dataset.pour));
    });
    $$('.dp-calc-stage', root).forEach((w) => bindScene(root, w));
    const paint = () => {
      const f = E.frac(),
        ph = E.tm.phase;
      root.dataset.phase = ph;
      root.style.setProperty('--f', f.toFixed(4));
      root.style.setProperty('--prog', ((E.st.idx + f) / E.pours().length).toFixed(4));
      const pn = E.pours().length;
      root.style.setProperty('--pn', String(pn));
      root.style.setProperty('--pp', Math.min(1, (E.st.idx + f) / Math.max(1, pn - 1)).toFixed(4));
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
      tipSync();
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
      if (prevVes && prevVes !== st.vessel && !RM) {
        root.classList.remove('is-wob');
        void root.offsetWidth;
        root.classList.add('is-wob');
        clearTimeout(root._wb);
        root._wb = setTimeout(() => root.classList.remove('is-wob'), 900);
      }
      prevVes = st.vessel;
      root.style.setProperty('--liq', liqFor(st.tea, st.strength));
      root.dataset.str = st.strength;
      $$('[data-o="teaName"]', root).forEach((el) => {
        el.textContent = TEAS[st.tea].label.toLowerCase();
      });
      $$('[data-hz]', root).forEach((el) => {
        if (el.dataset.key === st.tea) return;
        el.dataset.key = st.tea;
        const g = hzSVG(st.tea, true);
        el.innerHTML = `<svg viewBox="${g.vb}" aria-hidden="true" focusable="false">${g.paths}</svg>`;
      });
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
          const k = E.tips()
            .map((t) => t[0])
            .join('|');
          if (k !== tipKey) {
            if (tipKey) tipDone.clear();
            tipKey = k;
          }
          tipNow = -2;
          if (el.querySelector('[data-rite]')) riteSel(el, el._rite || 0);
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
  /* №6: вибір кроку ритуалу; індекс живе на контейнері і переживає перерендер */
  function riteSel(box, i) {
    if (!box) return;
    box._rite = i;
    $$('[data-rite]', box).forEach((t) => {
      const on = Number(t.dataset.rite) === i;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    $$('[data-rite-p]', box).forEach((p) => {
      p.hidden = Number(p.dataset.riteP) !== i;
    });
  }
  /* №4: картки каталогу з лінійними іконками кроків */
  const TIP_ICON = [
    '<path d="M5 10h12v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M17 12h2a2 2 0 0 1 0 4h-2"/><path d="M8.5 3.5c0 1.6 1.6 1.6 1.6 3.4M12.5 3.5c0 1.6 1.6 1.6 1.6 3.4"/>',
    '<path d="M12 3c-2.4 3.4-5 6.2-5 9a5 5 0 0 0 10 0c0-2.8-2.6-5.6-5-9z"/><path d="M3.5 20.5c2-1.2 4-1.2 6 0s4 1.2 6 0 4-1.2 5 0"/>',
    '<path d="M5.5 4.5h13l-2.4 4.5H7.9z"/><path d="M12 9v5"/><path d="M12 16.8c-1 1.3-1.7 2.1-1.7 2.9a1.7 1.7 0 0 0 3.4 0c0-.8-.7-1.6-1.7-2.9z"/>',
    '<path d="M3.5 6h9.5v6.5a4 4 0 0 1-4 4h-1.5a4 4 0 0 1-4-4z"/><path d="M13 8.5l3.4-2.2"/><path d="M14.5 15h6l-.7 3.6a1.6 1.6 0 0 1-1.6 1.3h-1.4a1.6 1.6 0 0 1-1.6-1.3z"/>',
    '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  ];
  const head = (h) => esc(h.replace(/\.$/, ''));
  const NOWTAG = '<span class="dp-calc-nowtag">зараз</span>';
  /* №4: картки-пам'ятки майстра з тонкими кутиками і чек-печаткою */
  const tipShop = ([h, d], i) => `
    <article class="dp-calc-tip dp-calc-tcard" data-tip="${i}" data-tip-tap>
      <span class="dp-calc-tcard-top"
        ><span class="dp-calc-tcard-i"
          ><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${TIP_ICON[i % 5]}</svg></span
        ><span class="dp-calc-tcard-n">Крок ${i + 1}</span>${NOWTAG}<button type="button" class="dp-calc-tchk"
          data-tip-done="${i}" aria-pressed="false" aria-label="Крок ${i + 1} виконано"
          >${stamp()}</button></span>
      <h4>${head(h)}</h4>
      <p>${esc(d)}</p>
    </article>`;
  /* №6: ритуал 01–05 з чайною лінією; текст обраного кроку під нею */
  const tipRite = ([h, d], i) => `
    <button type="button" class="dp-calc-rite" role="tab" data-rite="${i}" data-tip="${i}"
      aria-selected="${!i}"
      ><span class="dp-calc-rite-dot"
        ><b class="dp-calc-num">${String(i + 1).padStart(2, '0')}</b>${stamp()}</span
      ><span class="dp-calc-rite-t">${head(h)}</span></button
    ><div class="dp-calc-rite-p" role="tabpanel" data-rite-p="${i}" data-tip="${i}"${i ? ' hidden' : ''}
      ><span class="dp-calc-rite-i"
        ><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${TIP_ICON[i % 5]}</svg></span
      ><div class="dp-calc-rite-c"
        ><h4>${head(h)}${NOWTAG}</h4
        ><p>${esc(d)}</p
        ><div class="dp-calc-rite-a"
          ><button type="button" class="dp-calc-rite-done" data-tip-done="${i}" aria-pressed="false"
            >${stamp()}<span class="dp-calc-tdl">Позначити виконаним</span></button
          ><button type="button" class="dp-calc-rite-next" data-rite-next="${i}"
            >Наступний крок<span aria-hidden="true">→</span></button></div></div></div>`;
  /* №5: порада як сторінка чайної книжки: корінець, закладка з печаткою, кутик */
  const tipCard = ([h, d], i) => `
    <article class="dp-calc-tip dp-calc-page" data-tip="${i}" data-tip-tap>
      <span class="dp-calc-spine" aria-hidden="true"></span>
      <span class="dp-calc-mark dp-calc-num"
        ><span>${String(i + 1).padStart(2, '0')}</span>${stamp()}</span>
      <h4>${head(h)}</h4>
      <p>${esc(d)}</p>
      <button type="button" class="dp-calc-pchk" data-tip-done="${i}" aria-pressed="false"
        ><span class="dp-calc-tdl">Позначити виконаним</span></button>
      ${NOWTAG}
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
    tipShop,
    tipRite,
    seal,
    stamp,
    dots,
    RM,
  };
})();
