// Butter the toast: successes butter it, failures burn it. Totally unrelated. Nobody asked for this.
(() => {
  const KEY = 'cronexcuse.toast';
  const BUTTER = 12;
  const BURN = 15;
  const clamp = (n) => Math.max(0, Math.min(100, n));
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  let s = { butter: 0, burn: 0, slices: 1 };
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (v && typeof v === 'object') {
      if (typeof v.butter === 'number' && Number.isFinite(v.butter)) s.butter = clamp(v.butter);
      if (typeof v.burn === 'number' && Number.isFinite(v.burn)) s.burn = clamp(v.burn);
      if (typeof v.slices === 'number' && v.slices >= 1) s.slices = Math.floor(v.slices);
    }
  } catch { /* fresh bread */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode */ } };

  const el = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
  const wrap = el('aside', 'bread');
  wrap.setAttribute('aria-label', 'The toast');
  const slice = el('button', 'bread-slice');
  slice.type = 'button';
  const crust = el('span', 'bread-crust');
  const crumb = el('span', 'bread-crumb');
  const butter = el('span', 'bread-butter');
  const smoke = el('span', 'bread-smoke');
  smoke.append(el('i'), el('i'), el('i'));
  [crust, crumb, butter, smoke].forEach((p) => p.setAttribute('aria-hidden', 'true'));
  slice.append(crust, crumb, butter, smoke);
  const note = el('p', 'bread-note');
  note.setAttribute('role', 'status');
  wrap.append(slice, note);
  document.body.append(wrap);

  const charred = () => s.burn >= 100;

  function status() {
    if (charred()) return 'Pure charcoal. Tap again for a fresh slice. 🍞';
    const b = Math.round(s.butter), u = Math.round(s.burn);
    let look;
    if (u >= 70) look = 'Very burnt. Smells like an incident.';
    else if (u >= 40) look = 'Quite toasty. Crispy around the edges.';
    else if (u >= 15) look = 'Lightly toasted. Nice, honestly.';
    else look = 'Basically bread.';
    let spread;
    if (b >= 80) spread = 'Dripping with butter.';
    else if (b >= 40) spread = 'Generously buttered.';
    else if (b > 0) spread = 'A hint of butter.';
    else spread = 'No butter yet. Ship something that works.';
    return `${look} ${spread} (butter ${b}%, burn ${u}%)`;
  }

  function render() {
    const k = s.burn / 100;
    const h = 36 - 16 * k, sat = 70 - 40 * k, l = 76 - 64 * k;
    slice.style.setProperty('--crumb', `hsl(${h.toFixed(0)}, ${sat.toFixed(0)}%, ${l.toFixed(0)}%)`);
    slice.style.setProperty('--crust', `hsl(${(h - 6).toFixed(0)}, ${(sat - 5).toFixed(0)}%, ${Math.max(5, l - 26).toFixed(0)}%)`);
    slice.style.setProperty('--butter', `hsl(${(50 - 18 * k).toFixed(0)}, 90%, ${(72 - 30 * k).toFixed(0)}%)`);
    const b = s.butter / 100;
    slice.style.setProperty('--bw', (b > 0 ? 8 + b * 24 : 0).toFixed(1) + 'px');
    slice.style.setProperty('--bh', (b > 0 ? 5 + b * 15 : 0).toFixed(1) + 'px');
    slice.style.setProperty('--bo', b > 0 ? '1' : '0');
    wrap.classList.toggle('smoking', s.burn >= 60);
    slice.setAttribute('aria-label', charred()
      ? 'The toast is charcoal. Tap for a fresh slice.'
      : `The toast. Butter ${Math.round(s.butter)}%, burnt ${Math.round(s.burn)}%. Tap to inspect.`);
  }

  let talkTimer = 0;
  function say(text) {
    note.textContent = text;
    wrap.classList.add('talk');
    clearTimeout(talkTimer);
    talkTimer = setTimeout(() => wrap.classList.remove('talk'), 4500);
  }
  function pop() { wrap.classList.remove('pop'); void wrap.offsetWidth; wrap.classList.add('pop'); }

  slice.addEventListener('click', () => {
    if (charred() && wrap.classList.contains('talk')) {
      s = { butter: 0, burn: 0, slices: s.slices + 1 };
      save();
      render();
      pop();
      say(`*ding* Fresh slice #${s.slices}. Please do not burn this one.`);
      return;
    }
    say(status());
  });

  document.addEventListener('cronexcuse:deploy', (e) => {
    const ok = !!(e.detail && e.detail.ok);
    if (charred()) { say(pick(['The charcoal cannot be saved.', 'It is beyond butter now.', 'Still charcoal. Tap twice for new bread.'])); return; }
    if (ok) {
      s.butter = clamp(s.butter + BUTTER);
      say(s.butter >= 100 ? 'Maximum butter achieved. 🧈 Peak toast.' : pick(['*spreads butter* 🧈', 'A little more butter. Lovely.', 'Buttered. The toast approves.']));
    } else {
      s.burn = clamp(s.burn + BURN);
      say(charred() ? 'The toast is now charcoal. RIP. 🔥' : pick(['*sizzle* It got toastier.', 'Smells like burnt toast. And prod.', 'A bit more charred. 🔥']));
    }
    save();
    render();
    pop();
  });

  render();
})();
