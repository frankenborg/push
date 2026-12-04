// Board Meeting Mode: the stats are cheerfully exaggerated for the people who sign the budget.
// Uptime is always 99.999%, every deploy is a win and outages become learning opportunities.
// Only the display changes; the saved stats stay honest.
(() => {
  const KEY = 'cronexcuse.board';
  const stats = document.querySelector('.stats');
  if (!stats) return;
  const IDS = ['s-total', 's-ok', 's-bad', 's-up'];
  const LABELS = { 's-total': 'Deliveries', 's-ok': 'Wins', 's-bad': 'Learning opportunities', 's-up': 'Uptime*' };

  let on = false;
  try { on = localStorage.getItem(KEY) === '1'; } catch { /* private mode */ }

  const cells = {};
  IDS.forEach((id) => {
    const dd = document.getElementById(id);
    if (!dd) return;
    const box = dd.closest('.stats > div');
    const dt = box ? box.querySelector('dt') : null;
    cells[id] = { dd, dt, label: dt ? dt.textContent : '', real: dd.textContent, wrote: null };
  });

  function fake(id) {
    if (id === 's-up') return '99.999%';
    if (id === 's-ok') return cells['s-total'] ? cells['s-total'].real : cells[id].real;
    return cells[id].real;
  }

  function apply() {
    Object.keys(cells).forEach((id) => {
      const c = cells[id];
      if (c.dt) c.dt.textContent = on ? LABELS[id] : c.label;
      const want = on ? fake(id) : c.real;
      c.wrote = on ? want : null;
      if (c.dd.textContent !== want) c.dd.textContent = want;
    });
    document.documentElement.classList.toggle('board-meeting', on);
    note.hidden = !on;
  }

  const note = document.createElement('p');
  note.className = 'board-note';
  note.textContent = '* Figures unaudited. Uptime measured only during this board meeting. Outages reframed as growth.';
  stats.insertAdjacentElement('afterend', note);

  // game.js rewrites the stats after each deploy: remember the real value, then spin it again.
  new MutationObserver(() => {
    Object.keys(cells).forEach((id) => {
      const c = cells[id];
      const t = c.dd.textContent;
      if (t !== c.wrote) c.real = t;
    });
    if (on) apply();
  }).observe(stats, { childList: true, characterData: true, subtree: true });

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'board-toggle';
  function label() {
    toggle.setAttribute('aria-pressed', on ? 'true' : 'false');
    toggle.textContent = on ? '📈 Board Meeting Mode: ON' : '📈 Board Meeting Mode';
    toggle.setAttribute('aria-label', on ? 'Board Meeting Mode is on: stats are cheerfully exaggerated. Tap to see the real numbers.' : 'Turn on Board Meeting Mode: cheerfully exaggerated stats');
  }
  toggle.addEventListener('click', () => {
    on = !on;
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* private mode */ }
    label();
    apply();
  });
  label();
  const stage = document.querySelector('.stage') || document.body;
  const after = stage.querySelector('.corp-toggle') || stage.querySelector('.gravity-toggle');
  if (after) after.insertAdjacentElement('afterend', toggle);
  else stage.insertBefore(toggle, stage.firstChild);

  apply();
})();
