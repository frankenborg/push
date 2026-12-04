// The moon controls uptime: works out the real current moon phase and bends the success rate.
// Sets data-moon on the deploy button (a multiplier); game.js reads it.
(() => {
  const btn = document.getElementById('deploy');
  if (!btn) return;
  const SYNODIC = 29.530588853; // days per lunar cycle
  const REF_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14); // a known new moon

  // [icon, name, note, multiplier]
  const PHASES = [
    ['🌑', 'New moon', 'Nobody can see the servers. Nobody can see them fail either.', 1.3],
    ['🌒', 'Waxing crescent', 'The moon is growing, and so is your confidence. Careful.', 1.15],
    ['🌓', 'First quarter', 'Half a moon, half a rollback plan.', 1.0],
    ['🌔', 'Waxing gibbous', 'Tides rising in the message queue. Something is coming.', 0.85],
    ['🌕', 'Full moon', 'Full moon: werewolves in the data center.', 0.5],
    ['🌖', 'Waning gibbous', 'The werewolves are leaving. They chewed through some cables.', 0.85],
    ['🌗', 'Last quarter', 'The moon is shrinking, like your on-call budget.', 1.0],
    ['🌘', 'Waning crescent', 'A sliver of moon, a sliver of hope.', 1.15],
  ];

  function phase(now) {
    const days = (now - REF_NEW_MOON) / 86400000;
    const age = ((days % SYNODIC) + SYNODIC) % SYNODIC;
    const idx = Math.floor((age / SYNODIC) * 8 + 0.5) % 8;
    const lit = Math.round((1 - Math.cos((2 * Math.PI * age) / SYNODIC)) / 2 * 100);
    return { idx, lit, age };
  }

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const box = el('section', 'moon');
  box.setAttribute('aria-label', 'Moon phase');
  const icon = el('span', 'moon-icon');
  icon.setAttribute('aria-hidden', 'true');
  const text = el('div', 'moon-text');
  const head = el('p', 'moon-head');
  const note = el('p', 'moon-note');
  const odds = el('p', 'moon-odds');
  text.append(head, note, odds);
  box.append(icon, text);
  btn.parentNode.insertBefore(box, btn);

  function render() {
    const p = phase(Date.now());
    const [emoji, name, line, k] = PHASES[p.idx];
    btn.dataset.moon = String(k);
    box.classList.toggle('full', p.idx === 4);
    icon.textContent = emoji;
    head.textContent = `🌙 The moon controls uptime · ${name}`;
    note.textContent = line;
    odds.textContent = '';
    const dir = k > 1 ? 'up' : k < 1 ? 'down' : 'flat';
    const b = el('b', dir, `×${k}`);
    odds.append(`${p.lit}% lit · lunar success modifier `, b);
  }

  render();
  setInterval(render, 600000);
})();
