// Penguin mascot: waddles nervously while deploying, slips on its belly when a deploy fails,
// and does a little dance on success. Drawn in SVG, built with DOM APIs.
(() => {
  const KEY = 'cronexcuse.penguin';
  const NS = 'http://www.w3.org/2000/svg';
  const stats = document.querySelector('.stats');
  const out = document.getElementById('excuse');
  const btn = document.getElementById('deploy');
  if (!stats || !out || !btn) return;

  const SLIP = [
    '*slips on a puddle of 500 errors and belly-slides across the floor*',
    '*whoosh* The penguin hit a patch of black ice. Also known as prod.',
    '*faceplants, slides 3 metres, pretends it was on purpose*',
    '*slips on a stack trace* "I meant to do that."',
    '*belly flop!* The penguin has been rolled back. Horizontally.',
    '*skids across the server room floor, knocks over a rack*',
  ];
  const DANCE = [
    '*does a happy little waddle dance*',
    '*flaps wings wildly* Deploy succeeded! Fish for everyone!',
    '*tap-dances like it is in a nature documentary*',
    '*wiggles triumphantly* Green builds make penguins happy.',
    '*breakdances on the ice. Mostly ice. Some dance.*',
  ];
  const WAIT = '*waddles nervously, eyeing the floor for ice*';
  const POKE = [
    '*startled hop* Noot noot?',
    '*stares at you* The penguin does not do on-call.',
    '*hops* Please do not poke the mascot during a deploy.',
    '*adjusts imaginary tie* The penguin is a professional.',
  ];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  let tally = { falls: 0, dances: 0 };
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && typeof s === 'object') {
      if (typeof s.falls === 'number' && s.falls >= 0) tally.falls = Math.floor(s.falls);
      if (typeof s.dances === 'number' && s.dances >= 0) tally.dances = Math.floor(s.dances);
    }
  } catch { /* fresh penguin */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(tally)); } catch { /* private mode */ } };

  const svgEl = (tag, attrs) => {
    const e = document.createElementNS(NS, tag);
    Object.entries(attrs || {}).forEach(([k, v]) => e.setAttribute(k, String(v)));
    return e;
  };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  // Penguin drawn with its feet at (0, 0).
  const svg = svgEl('svg', { viewBox: '-80 -88 200 96', class: 'penguin-svg', 'aria-hidden': 'true', focusable: 'false' });
  const ice = svgEl('rect', { x: -78, y: 0, width: 196, height: 6, rx: 3, fill: '#bfe3ff', opacity: '.55' });
  const shine = svgEl('rect', { x: -40, y: 1, width: 30, height: 2, rx: 1, fill: '#fff', opacity: '.6' });
  const skid = svgEl('g', { class: 'pg-skid', stroke: '#9fd4ff', 'stroke-width': 2, 'stroke-linecap': 'round' });
  skid.append(
    svgEl('line', { x1: -6, y1: -6, x2: 14, y2: -6 }),
    svgEl('line', { x1: -2, y1: -14, x2: 18, y2: -14 }),
    svgEl('line', { x1: 2, y1: -22, x2: 16, y2: -22 }),
  );

  const body = svgEl('g', { class: 'pg-body' });
  const wingL = svgEl('g', { class: 'pg-wing-l' });
  wingL.append(svgEl('ellipse', { cx: -21, cy: -30, rx: 6, ry: 16, fill: '#151a24', transform: 'rotate(12 -21 -30)' }));
  const wingR = svgEl('g', { class: 'pg-wing-r' });
  wingR.append(svgEl('ellipse', { cx: 21, cy: -30, rx: 6, ry: 16, fill: '#151a24', transform: 'rotate(-12 21 -30)' }));
  body.append(
    svgEl('ellipse', { cx: -9, cy: -2, rx: 8, ry: 3.5, fill: '#FF7369' }),
    svgEl('ellipse', { cx: 9, cy: -2, rx: 8, ry: 3.5, fill: '#FF7369' }),
    wingL, wingR,
    svgEl('ellipse', { cx: 0, cy: -33, rx: 22, ry: 31, fill: '#1d2330' }),
    svgEl('ellipse', { cx: 0, cy: -27, rx: 15, ry: 23, fill: '#f4f1ea' }),
    svgEl('ellipse', { cx: 0, cy: -50, rx: 13, ry: 9, fill: '#f4f1ea' }),
    svgEl('circle', { cx: -6, cy: -52, r: 3.4, fill: '#fff' }),
    svgEl('circle', { cx: 6, cy: -52, r: 3.4, fill: '#fff' }),
    svgEl('circle', { cx: -5.4, cy: -51.6, r: 1.8, fill: '#111' }),
    svgEl('circle', { cx: 6.6, cy: -51.6, r: 1.8, fill: '#111' }),
    svgEl('polygon', { points: '-5,-46 5,-46 0,-39', fill: '#FFB06D' }),
    svgEl('circle', { cx: -10, cy: -45, r: 2.4, fill: '#ff9a85', opacity: '.5' }),
    svgEl('circle', { cx: 10, cy: -45, r: 2.4, fill: '#ff9a85', opacity: '.5' }),
  );
  svg.append(ice, shine, skid, body);

  const box = el('section', 'penguin');
  box.setAttribute('aria-label', 'Penguin mascot');
  const poke = el('button', 'penguin-btn');
  poke.type = 'button';
  poke.setAttribute('aria-label', 'Penguin mascot. Tap to poke it.');
  poke.append(svg);
  const text = el('div', 'penguin-text');
  const head = el('p', 'penguin-head', '🐧 Deploy penguin');
  const say = el('p', 'penguin-say', 'Standing on thin ice. Waiting for your deploy.');
  say.setAttribute('role', 'status');
  const count = el('p', 'penguin-count');
  text.append(head, say, count);
  box.append(poke, text);
  stats.parentNode.insertBefore(box, stats);

  function renderCount() {
    count.textContent = `Belly flops: ${tally.falls} · Dances: ${tally.dances}`;
  }

  let resetTimer = 0;
  function play(cls, ms) {
    clearTimeout(resetTimer);
    box.classList.remove('wait', 'slip', 'dance', 'poke');
    void box.offsetWidth;
    box.classList.add(cls);
    if (ms) resetTimer = setTimeout(() => box.classList.remove(cls), ms);
  }

  new MutationObserver(() => {
    if (out.classList.contains('wait') && btn.disabled && !box.classList.contains('wait')) {
      play('wait', 0);
      say.textContent = WAIT;
    }
  }).observe(out, { attributes: true, attributeFilter: ['class'] });

  document.addEventListener('cronexcuse:deploy', (e) => {
    const ok = !!(e.detail && e.detail.ok);
    if (ok) {
      tally.dances++;
      play('dance', 2500);
      say.textContent = pick(DANCE);
    } else {
      tally.falls++;
      play('slip', 2700);
      say.textContent = pick(SLIP);
    }
    save();
    renderCount();
  });

  poke.addEventListener('click', () => {
    if (box.classList.contains('slip') || box.classList.contains('dance') || box.classList.contains('wait')) return;
    play('poke', 500);
    say.textContent = pick(POKE);
  });

  renderCount();
})();
