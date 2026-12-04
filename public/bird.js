// Bird watching: now and then a random bird flies across the top of the page.
// Tap it to add it to your spotted-birds log (saved in localStorage).
(() => {
  const KEY = 'cronexcuse.birds';
  const stage = document.querySelector('.stage');
  if (!stage) return;

  // [id, emoji, name, weight, quip]
  const BIRDS = [
    ['sparrow', '🐦', 'House Sparrow', 10, 'Lives in the server room vents. Nobody complains.'],
    ['pigeon', '🕊️', 'Rock Dove', 9, 'Carrier pigeon. Still faster than our VPN.'],
    ['mallard', '🦆', 'Mallard', 8, 'Cousin of the rubber duck. Gives worse advice.'],
    ['raven', '🐦‍⬛', 'Common Raven', 6, 'Croaks "nevermore" at every Friday deploy.'],
    ['parakeet', '🦜', 'Rose-ringed Parakeet', 6, 'Repeats "it works on my machine" all day.'],
    ['owl', '🦉', 'Tawny Owl', 5, 'On call every night. Never complains.'],
    ['swan', '🦢', 'Mute Swan', 4, 'Graceful above, paddling furiously below. Like prod.'],
    ['eagle', '🦅', 'Golden Eagle', 3, 'Spots a missing semicolon from 2 km away.'],
    ['flamingo', '🦩', 'Greater Flamingo', 3, 'Stands on one leg, like our load balancer.'],
    ['peacock', '🦚', 'Indian Peafowl', 2, 'Shows off its dashboard. All green, all fake.'],
    ['rooster', '🐓', 'Rooster', 2, 'A cron job with feathers. Runs at the wrong time.'],
    ['dodo', '🦤', 'Dodo', 0.6, 'Extinct. Like your legacy code. Somehow it is still here.'],
  ];
  const TOTAL_W = BIRDS.reduce((s, b) => s + b[3], 0);
  const pickBird = () => {
    let r = Math.random() * TOTAL_W;
    for (const b of BIRDS) { r -= b[3]; if (r < 0) return b; }
    return BIRDS[0];
  };
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  let seen = {};
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (v && v.seen && typeof v.seen === 'object') {
      BIRDS.forEach(([id]) => {
        const s = v.seen[id];
        if (s && typeof s.n === 'number' && s.n > 0) seen[id] = { n: Math.floor(s.n), first: typeof s.first === 'number' ? s.first : Date.now() };
      });
    }
  } catch { /* empty notebook */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ seen })); } catch { /* private mode */ } };

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  // Log section
  const box = el('section', 'birds');
  box.setAttribute('aria-label', 'Bird watching log');
  const head = el('p', 'birds-head', '🔭 Bird watching log');
  const sub = el('p', 'birds-sub');
  const list = el('ul', 'birds-list');
  const msg = el('p', 'birds-msg');
  msg.setAttribute('role', 'status');
  const reset = el('button', 'birds-reset', '🗑️ Start a new notebook');
  reset.type = 'button';
  box.append(head, sub, list, msg, reset);
  stage.append(box);

  let freshId = '';
  function render() {
    const kinds = BIRDS.filter(([id]) => seen[id]).length;
    const total = Object.values(seen).reduce((s, x) => s + x.n, 0);
    sub.textContent = kinds
      ? `${kinds}/${BIRDS.length} species, ${total} ${total === 1 ? 'sighting' : 'sightings'}. Keep an eye on the sky (top of the page).`
      : 'Birds fly across the top of the page now and then. Tap one to log it.';
    reset.disabled = kinds === 0;
    list.textContent = '';
    BIRDS.forEach(([id, emoji, name, , quip]) => {
      const s = seen[id];
      const li = el('li', 'birds-item' + (s ? '' : ' unseen') + (id === freshId ? ' fresh' : ''));
      const icon = el('span', 'birds-icon', emoji);
      icon.setAttribute('aria-hidden', 'true');
      const info = el('div', 'birds-info');
      info.append(
        el('p', 'birds-name', s ? name : '???'),
        el('p', 'birds-meta', s ? `Seen ${s.n}× · first ${new Date(s.first).toLocaleDateString()}` : 'Not spotted yet'),
        el('p', 'birds-quip', s ? quip : ''),
      );
      li.append(icon, info);
      list.append(li);
    });
  }

  reset.addEventListener('click', () => {
    if (!window.confirm('Start a new notebook? Your spotted birds will be forgotten.')) return;
    seen = {};
    freshId = '';
    save();
    render();
    msg.textContent = 'Fresh notebook. The birds have no idea.';
  });

  // Flying birds
  let flying = null;

  function popAt(x, y, text) {
    const p = el('div', 'bird-pop', text);
    p.setAttribute('aria-hidden', 'true');
    p.style.left = Math.max(80, Math.min((window.innerWidth || 400) - 80, x)) + 'px';
    p.style.top = Math.max(4, y) + 'px';
    document.documentElement.append(p);
    setTimeout(() => p.remove(), 1700);
  }

  function spawn() {
    if (flying || document.hidden) return;
    const [id, emoji, name] = pickBird();
    const vw = document.documentElement.clientWidth || window.innerWidth || 400;
    const ltr = Math.random() < 0.5;
    const top = Math.round(6 + Math.random() * 50);
    const b = el('button', 'bird-fly' + (ltr ? ' ltr' : ''));
    b.type = 'button';
    b.setAttribute('aria-label', `A ${name} is flying by. Tap to log it.`);
    const face = el('span', 'bird-face', emoji);
    face.setAttribute('aria-hidden', 'true');
    b.append(face);
    b.style.top = top + 'px';
    // Outside <body>, so the failure shake does not move the sky.
    document.documentElement.append(b);

    let anim = null, gone = false;
    const done = () => {
      if (gone) return;
      gone = true;
      if (anim) { try { anim.cancel(); } catch { /* gone */ } }
      b.remove();
      flying = null;
    };
    flying = b;

    if (calm.matches || typeof b.animate !== 'function') {
      b.style.left = Math.round(vw * (0.2 + Math.random() * 0.6)) + 'px';
      b.classList.add('still');
      setTimeout(done, 6000);
    } else {
      const from = ltr ? -70 : vw + 10, to = ltr ? vw + 10 : -70;
      const dur = 7000 + Math.random() * 3500;
      const mid = (a, k) => from + (to - from) * k + 'px';
      anim = b.animate([
        { transform: `translate(${mid(0, 0)}, 0px)` },
        { transform: `translate(${mid(0, 0.25)}, 18px)` },
        { transform: `translate(${mid(0, 0.5)}, -2px)` },
        { transform: `translate(${mid(0, 0.75)}, 16px)` },
        { transform: `translate(${to}px, 0px)` },
      ], { duration: dur, easing: 'linear', fill: 'forwards' });
      anim.onfinish = done;
      setTimeout(done, dur + 500);
    }

    b.addEventListener('click', () => {
      if (gone) return;
      const r = b.getBoundingClientRect();
      const first = !seen[id];
      seen[id] = seen[id] ? { n: seen[id].n + 1, first: seen[id].first } : { n: 1, first: Date.now() };
      save();
      freshId = id;
      render();
      msg.textContent = first ? `🎉 New species! ${name} added to your log.` : `${name} spotted again (${seen[id].n}×).`;
      popAt(r.left + r.width / 2, r.bottom + 2, first ? `🔭 New: ${name}!` : `🔭 ${name} ×${seen[id].n}`);
      done();
    });
  }

  let force = false;
  try { force = new URLSearchParams(location.search).get('bird') === '1'; } catch { /* old browser */ }

  function schedule(ms) {
    setTimeout(() => { spawn(); schedule(25000 + Math.random() * 45000); }, ms);
  }
  schedule(force ? 2000 : 10000 + Math.random() * 15000);

  render();
})();
