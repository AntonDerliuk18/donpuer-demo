/* ================= AI-Сомельє: нативні варіанти 4–6 (donpuer.com) =================
   Крок 1: лише каркас вікна. Спільний «мозок» B (розбір запитів, піднос) уже передається,
   блоки відповідей і картки товарів з’являться на кроці 6. Префікс класів dp-chat-. */
(() => {
'use strict';
const CH = window.DPChat;
if (!CH) return;
const { LOGO, esc } = CH;

const NATIVE_CHATS = [
  { key: 'light', name: 'Світлий консультант', short: 'Консультант', idea: 'Білий чат, стримана шапка #49342A, картки товарів у стилі каталогу сайту.', step: 7 },
  { key: 'cream', name: 'Кремовий мінімал', short: 'Мінімал', idea: 'Легкий віджет #FAF6F2, зелений акцент #5C906C, чипси-підказки.', step: 8 },
  { key: 'picker', name: 'Інтерактивний підбирач', short: 'Підбирач', idea: 'Старт із сітки сценаріїв (ефект / смак / привід) у стилі фільтрів сайту і плавний перехід у діалог.', step: 9 },
];

function mountDraft(root, B, d, n) {
  root.classList.add('dp-native', 'dp-chat', `dp-chat--${d.key}`);
  root.innerHTML = `
<div class="dp-chat-win" role="dialog" aria-label="AI Чайний Сомельє, варіант ${n}">
  <header class="dp-chat-head">
    <span class="dp-chat-logo" aria-hidden="true">${LOGO}</span>
    <p><b>Чайний майстер</b><small>варіант ${n} · ${esc(d.name)}</small></p>
    <button type="button" class="dp-chat-x" data-dp-chat-close aria-label="Згорнути"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
  </header>
  <div class="dp-chat-body">
    <p class="dp-chat-badge">Каркас</p>
    <p>${esc(d.idea)}</p>
    <p class="dp-chat-mut">Розмова, картки товарів і піднос з’являться на кроці ${d.step}. Мозок і піднос уже спільні з варіантами 1–3: у підносі зараз ${B.S.tray.length} поз.</p>
  </div>
</div>`;
  root.addEventListener('click', (e) => { if (e.target.closest('[data-dp-chat-close]')) root.classList.add('is-closed'); });
}

NATIVE_CHATS.forEach((d, i) => CH.CONCEPTS.push({ name: d.name, short: d.short, idea: d.idea, native: true, mount(root, B) { mountDraft(root, B, d, 4 + i); } }));
CH.NATIVE_CHATS = NATIVE_CHATS;
})();
