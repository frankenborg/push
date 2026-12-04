// Ouija board: after a failed deploy, a planchette slowly spells out the root cause. It is always D, N, S.
(() => {
  const stats = document.querySelector('.stats');
  if (!stats) return;
  const ANSWER = 'DNS';
  const NOTES = [
    'The spirits have spoken. They always say this.',
    'The spirits have seen this before. Many times.',
    'Even beyond the veil, it is DNS.',
    'A cold wind blows through the resolver.',
    'The dead have checked the TTL. It was too long.',
  ];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const box = el('section', 'ouija');
  box.hidden = true;
  box.setAttribute('aria-label', 'Ouija board root cause analysis');
  const head = el('p', 'ouija-head', '🕯️ Root cause séance');
  const board = el('div', 'ouija-board');
  board.setAttribute('aria-hidden', 'true');
  const keys = {};
  const top = el('div', 'ouija-top');
  const yes = el('span', 'ouija-mark', 'YES');
  const no = el('span', 'ouija-mark', 'NO');
  top.append(yes, no);
  keys.YES = yes; keys.NO = no;
  const rowA = el('div', 'ouija-row');
  const rowB = el('div', 'ouija-row');
  const rowN = el('div', 'ouija-row nums');
  'ABCDEFGHIJKLM'.split('').forEach((c) => { const s = el('span', 'ouija-l', c); keys[c] = s; rowA.append(s); });
  'NOPQRSTUVWXYZ'.split('').forEach((c) => { const s = el('span', 'ouija-l', c); keys[c] = s; rowB.append(s); });
  '1234567890'.split('').forEach((c) => { const s = el('span', 'ouija-l', c); keys[c] = s; rowN.append(s); });
  const bye = el('span', 'ouija-mark ouija-bye', 'GOODBYE');
  keys.BYE = bye;
  const plan = el('span', 'ouija-planchette');
  board.append(top, rowA, rowB, rowN, bye, plan);
  const outText = el('p', 'ouija-out');
  const note = el('p', 'ouija-note');
  const live = el('p', 'ouija-note');
  live.setAttribute('role', 'status');
  live.style.position = 'absolute';
  live.style.width = '1px';
  live.style.height = '1px';
  live.style.overflow = 'hidden';
  live.style.clipPath = 'inset(50%)';
  box.append(head, board, outText, note, live);
  stats.parentNode.insertBefore(box, stats);

  let timers = [];
  const clear = () => { timers.forEach(clearTimeout); timers = []; };
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  function moveTo(target) {
    let x, y;
    if (target) {
      x = target.offsetLeft + target.offsetWidth / 2 - 22;
      y = target.offsetTop + target.offsetHeight / 2 - 22;
    } else {
      x = board.clientWidth / 2 - 22;
      y = board.clientHeight / 2 - 26;
    }
    plan.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }
  function unlight() { Object.values(keys).forEach((k) => k.classList.remove('lit')); }

  function seance() {
    clear();
    unlight();
    box.hidden = false;
    outText.textContent = '';
    note.textContent = 'The planchette begins to move…';
    live.textContent = 'Consulting the spirits for the root cause.';
    const finalNote = pick(NOTES);
    if (calm.matches) {
      moveTo(keys[ANSWER[ANSWER.length - 1]]);
      ANSWER.split('').forEach((c) => keys[c].classList.add('lit'));
      outText.textContent = ANSWER.split('').join(' ');
      note.textContent = finalNote;
      live.textContent = `Root cause: ${ANSWER}. ${finalNote}`;
      return;
    }
    box.classList.add('drift');
    moveTo(null);
    const STEP = 1400;
    ANSWER.split('').forEach((c, i) => {
      later(() => { unlight(); moveTo(keys[c]); }, 500 + i * STEP);
      later(() => {
        keys[c].classList.add('lit');
        outText.textContent = ANSWER.slice(0, i + 1).split('').join(' ');
      }, 500 + i * STEP + 1050);
    });
    const end = 500 + ANSWER.length * STEP;
    later(() => {
      unlight();
      moveTo(keys.BYE);
      note.textContent = finalNote;
      live.textContent = `Root cause: ${ANSWER}. ${finalNote}`;
    }, end);
    later(() => { keys.BYE.classList.add('lit'); box.classList.remove('drift'); }, end + 1050);
  }

  document.addEventListener('cronexcuse:deploy', (e) => {
    const ok = !!(e.detail && e.detail.ok);
    if (ok) { clear(); box.classList.remove('drift'); box.hidden = true; return; }
    seance();
  });
})();
