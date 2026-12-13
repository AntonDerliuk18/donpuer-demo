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
      out += `
        <g class="dp-calc-lf" style="--dl:${delay}s;--dx:${dx}px;--rz:${rz}deg">
          <g transform="${place}">${LEAF_SHAPE[tea](r)}</g>
        </g>`;
    }
    return out;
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
      return `
        <g class="dp-calc-v" data-vk="${vk}">
          <g transform="translate(150 232) scale(${sc}) translate(-150 -232)">
            ${pre(d.back)}
            <g class="dp-calc-leaves"></g>
            <g class="dp-calc-pour">
              <path class="dp-calc-pw" d="M150 ${top}V${d.bottom}"/>
              <path class="dp-calc-pc" d="M150 ${top}V${d.bottom}"/>
            </g>
            <g clip-path="url(#${id}-${type})">
              <g class="dp-calc-liq" style="--h:${d.bottom - d.top + 4}px">
                <rect x="40" y="${surf}" width="220" height="${d.bottom - d.top + 20}"/>
                <ellipse cx="150" cy="${surf}" rx="110" ry="4" class="dp-calc-surf"/>
              </g>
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
          <path d="M128 70c-9-13 9-19 0-34"/>
          <path d="M150 64c-9-13 9-19 0-34"/>
          <path d="M172 70c-9-13 9-19 0-34"/>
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
  /* брижі по настою від курсора і дотику; тап до старту дає коротку пробну струю */
  function bindScene(root, wrap) {
    const svg = $('.dp-calc-scene', wrap);
    let lastRip = 0,
      tapT = 0;
    const ripple = (e, big) => {
      if (RM || (root.dataset.phase === 'idle' && !root.classList.contains('is-tap'))) return;
      const now = performance.now();
      if (!big && now - lastRip < 280) return;
      lastRip = now;
      const g = $('.dp-calc-v.is-on .dp-calc-rip', svg);
      if (!g) return;
      const m = g.getScreenCTM();
      if (!m) return;
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const x = Math.max(80, Math.min(220, pt.matrixTransform(m.inverse()).x));
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
      el.setAttribute('cx', x.toFixed(1));
      el.setAttribute('cy', g.dataset.cy);
      el.setAttribute('rx', big ? 70 : 44);
      el.setAttribute('ry', big ? 4.5 : 3.2);
      el.setAttribute('class', 'dp-calc-rx');
      el.addEventListener('animationend', () => el.remove());
      g.appendChild(el);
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
    strength: (cls = '') =>
      SK.map(
        (k, i) => `
          <button type="button" class="dp-calc-str ${cls}" data-set="strength" data-v="${k}"
            ><i class="dp-calc-dots" aria-hidden="true">${'<b></b>'.repeat(i + 1)}</i
            >${esc(STR[k].label)}</button>`,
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

  /* ---------- підключення варіанта до рушія ---------- */
  function wire(root, E, o = {}) {
    const pref = `dpcp${++uid}`;
    let prevDone = new Set(),
      phase = 'idle',
      pourT = 0;
    root.addEventListener('click', (e) => {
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
      if (ph === 'running' && phase !== 'running' && !RM) {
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
      prevDone = new Set(st.done);
      o.render && o.render(E, d);
      paint();
    };
    E.on('render', render);
    E.on('tick', paint);
    render();
    return { render, paint };
  }
  const tipCard = ([h, d], i) => `
    <article class="dp-calc-tip">
      <span class="dp-calc-tip-n dp-calc-num">${String(i + 1).padStart(2, '0')}</span>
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
    ctl,
    wire,
    tipCard,
    dots,
    RM,
  };
})();
