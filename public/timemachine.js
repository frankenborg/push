// Time machine: "Roll back time" undoes the last deploy result in the stats.
// game.js does the actual undo when it hears 'cronexcuse:rollback-request'.
(() => {
  const btn = document.getElementById('deploy');
  const stats = document.querySelector('.stats');
  if (!btn || !stats) return;

  const SIDE_EFFECTS = [
    'Side effect: you are now your own grandfather. HR has questions.',
    'Side effect: the goat remembers everything. Time travel does not work on goats.',
    'Side effect: your coffee is still gone. Caffeine is not refundable.',
    'Side effect: a butterfly in staging flapped its wings. Prod got a typhoon.',
    'Side effect: somewhere, an intern now has a mustache. Nobody knows why.',
    'Side effect: the logs still say it happened. Logs never forget.',
    'Side effect: DNS propagation now arrives before you change the record.',
    'Side effect: the customers still complained. They complain in all timelines.',
    'Side effect: you met yourself in the server room. It was awkward.',
    'Side effect: the cron job ran yesterday, tomorrow and twice last Tuesday.',
    'Side effect: your git history is now a git mystery.',
    'Side effect: the pager went off in 1997. Someone answered.',
  ];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const box = el('section', 'tm');
  box.setAttribute('aria-label', 'Time machine');
  const tmBtn = el('button', 'tm-btn');
  tmBtn.type = 'button';
  const icon = el('span', 'tm-icon', '⏪');
  icon.setAttribute('aria-hidden', 'true');
  tmBtn.append(icon, el('span', '', 'Roll back time'));
  const note = el('p', 'tm-note');
  note.setAttribute('role', 'status');
  box.append(tmBtn, note);
  stats.insertAdjacentElement('afterend', box);

  let busy = false;

  function canUndo() {
    try {
      const s = JSON.parse(localStorage.getItem('cronexcuse.stats') || '{}');
      return !!s && (s.last === 'ok' || s.last === 'bad') && typeof s.total === 'number' && s.total > 0;
    } catch { return false; }
  }

  function refresh() {
    const ok = canUndo();
    tmBtn.disabled = busy || btn.disabled || !ok;
    tmBtn.setAttribute('aria-label', ok ? 'Roll back time: undo the last deploy result in the stats'
      : 'Roll back time: deploy first, there is nothing to undo');
  }

  function warp() {
    if (calm.matches) return;
    const w = el('div', 'tm-warp');
    w.setAttribute('aria-hidden', 'true');
    w.append(el('span', 'tm-swirl'), el('span', 'tm-clock', '🕰️'), el('span', 'tm-whoosh', 'WHOOOSH'));
    // Outside <body>, so the failure shake does not move the time vortex.
    document.documentElement.append(w);
    setTimeout(() => w.remove(), 1400);
  }

  tmBtn.addEventListener('click', () => {
    if (busy || btn.disabled || !canUndo()) { refresh(); return; }
    busy = true;
    refresh();
    note.classList.remove('warn');
    note.textContent = 'Spinning up the flux capacitor… ⏳';
    tmBtn.classList.remove('spin');
    void tmBtn.offsetWidth;
    tmBtn.classList.add('spin');
    warp();
    setTimeout(() => {
      stats.classList.remove('tm-rewind');
      void stats.offsetWidth;
      stats.classList.add('tm-rewind');
      document.dispatchEvent(new CustomEvent('cronexcuse:rollback-request'));
    }, calm.matches ? 0 : 700);
  });

  document.addEventListener('cronexcuse:rollback', (e) => {
    busy = false;
    tmBtn.classList.remove('spin');
    const d = e.detail || {};
    note.textContent = '';
    if (d.undone) {
      note.classList.add('warn');
      note.append(el('b', '', d.ok ? '⏪ That success never happened. ' : '⏪ That outage never happened. '), pick(SIDE_EFFECTS));
    } else {
      note.classList.remove('warn');
      note.textContent = 'The time machine sputters. Nothing to undo (the past is already rolled back).';
    }
    setTimeout(() => stats.classList.remove('tm-rewind'), 800);
    refresh();
  });

  document.addEventListener('cronexcuse:deploy', () => { note.textContent = ''; note.classList.remove('warn'); refresh(); });
  new MutationObserver(refresh).observe(btn, { attributes: true, attributeFilter: ['disabled'] });

  refresh();
})();
