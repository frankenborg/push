// Tamagotchi server: a tiny pixel pet. Deploys feed it, successes cheer it up, failures make it sad.
(() => {
  const KEY = 'cronexcuse.tamagotchi';
  const FOOD_DECAY = 5;  // per hour
  const JOY_DECAY = 1.5; // per hour
  const FEED = 12;
  const NAMES = ['Serverina', 'Rackbert', 'Bytey', 'Uptimmy', 'Sir Hosts-a-lot', 'Pingu', 'Lil Mainframe', 'Kernelia'];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const clamp = (n) => Math.max(0, Math.min(100, n));

  const stats = document.querySelector('.stats');
  if (!stats) return;

  let s = { name: pick(NAMES), food: 70, joy: 60, fed: 0, last: Date.now() };
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (v && typeof v === 'object') {
      if (typeof v.name === 'string' && v.name.trim()) s.name = v.name.trim().slice(0, 24);
      if (typeof v.food === 'number' && Number.isFinite(v.food)) s.food = clamp(v.food);
      if (typeof v.joy === 'number' && Number.isFinite(v.joy)) s.joy = clamp(v.joy);
      if (typeof v.fed === 'number' && v.fed >= 0) s.fed = Math.floor(v.fed);
      if (typeof v.last === 'number' && v.last <= Date.now()) s.last = v.last;
    }
  } catch { /* brand new pet */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode */ } };

  // Pixel art: 14×14 server body with an 8×6 screen (x 3–10, y 3–8)
  const W = 14;
  function base() {
    const g = [];
    for (let y = 0; y < W; y++) {
      const row = [];
      for (let x = 0; x < W; x++) {
        let c = '.';
        if (y === 0) c = x >= 1 && x <= 12 ? 'k' : '.';
        else if (y === 12) c = 'k';
        else if (y === 13) c = (x === 2 || x === 3 || x === 10 || x === 11) ? 'k' : '.';
        else if (x === 0 || x === 13) c = 'k';
        else if (x === 1 || x === 12) c = 'g';
        else if (y === 1 || y === 11) c = 'g';
        else if (y === 2 || y === 9) c = 'k';
        else if (y >= 3 && y <= 8) c = (x === 2 || x === 11) ? 'k' : 's';
        else if (y === 10) c = (x === 3 || x === 5) ? 'l' : (x >= 7 && x <= 10) ? (x % 2 ? 'd' : 'o') : 'g';
        row.push(c);
      }
      g.push(row);
    }
    return g;
  }
  const EYES = [[2, 1], [2, 2], [5, 1], [5, 2]];
  const FACES = {
    happy: [[1, 2], [2, 1], [3, 2], [4, 2], [5, 1], [6, 2], [1, 4], [6, 4], [2, 5], [3, 5], [4, 5], [5, 5]],
    ok: [...EYES, [2, 4], [3, 4], [4, 4], [5, 4]],
    sad: [...EYES, [2, 4], [3, 4], [4, 4], [5, 4], [1, 5], [6, 5]],
    hungry: [...EYES, [3, 4], [4, 4], [3, 5], [4, 5]],
    crashed: [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3], [4, 1], [6, 1], [5, 2], [4, 3], [6, 3], [2, 5], [3, 5], [4, 5], [5, 5]],
  };
  const LINES = {
    happy: ['*happy fan noises* Uptime feels amazing.', 'Beep boop! All green, all good.', 'Purring at 3,000 RPM. Pet me more deploys.'],
    ok: ['Idling politely. Load average: content.', 'Humming along. Could go for a deploy.', 'Status: fine. Probably.'],
    sad: ['*sad beeps* Another outage? Really?', 'My logs are full of tears.', 'Feeling like a 500 error.'],
    hungry: ['Hungry! Feed me a deploy. Any deploy.', 'My RAM is rumbling. Deploy something?', 'Running on fumes and cached memories.'],
    crashed: ['Kernel panic from starvation. Press DEPLOY to reboot.', 'Crashed. Too hungry to compute. Feed me a deploy!'],
  };
  const LABELS = { happy: 'Happy', ok: 'Content', sad: 'Sad', hungry: 'Hungry', crashed: 'Crashed' };

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const box = el('section', 'tama');
  box.setAttribute('aria-label', 'Tamagotchi server');
  const head = el('p', 'tama-head', '👾 Pet server');
  const row = el('div', 'tama-row');
  const screen = el('div', 'tama-screen');
  const pet = el('div', 'tama-pet bob');
  pet.setAttribute('role', 'img');
  const cells = [];
  for (let i = 0; i < W * W; i++) { const p = el('span', 'px'); p.setAttribute('aria-hidden', 'true'); cells.push(p); pet.append(p); }
  screen.append(pet);

  const info = el('div', 'tama-info');
  const nameRow = el('div', 'tama-namerow');
  const name = el('p', 'tama-name');
  const edit = el('button', 'tama-edit', '✏️');
  edit.type = 'button';
  edit.setAttribute('aria-label', 'Rename your pet server');
  nameRow.append(name, edit);

  const form = el('form', 'tama-form');
  form.hidden = true;
  const lab = el('label', '', 'New name for your pet server');
  lab.htmlFor = 'tama-name-input';
  const input = el('input');
  input.id = 'tama-name-input';
  input.type = 'text';
  input.maxLength = 24;
  input.autocomplete = 'off';
  const saveBtn = el('button', 'tama-save', 'Save');
  saveBtn.type = 'submit';
  const cancel = el('button', 'tama-cancel', 'Cancel');
  cancel.type = 'button';
  form.append(lab, input, saveBtn, cancel);

  const mood = el('p', 'tama-mood');
  mood.setAttribute('role', 'status');
  const bar = (label) => {
    const r = el('div', 'tama-bar');
    const m = el('div', 'tama-meter');
    m.setAttribute('role', 'meter');
    m.setAttribute('aria-label', label);
    m.setAttribute('aria-valuemin', '0');
    m.setAttribute('aria-valuemax', '100');
    const f = el('i');
    m.append(f);
    r.append(el('span', '', label), m);
    return { r, m, f };
  };
  const food = bar('🍕 Food');
  const joy = bar('💖 Happiness');
  const meta = el('p', 'tama-meta');
  info.append(nameRow, form, mood, food.r, joy.r, meta);
  row.append(screen, info);
  box.append(head, row);
  stats.insertAdjacentElement('afterend', box);

  function state() {
    if (s.food <= 0) return 'crashed';
    if (s.food < 25) return 'hungry';
    if (s.joy >= 60) return 'happy';
    if (s.joy < 30) return 'sad';
    return 'ok';
  }

  function setMeter(b, v) {
    const n = Math.round(v);
    b.f.style.width = Math.max(2, n) + '%';
    b.m.classList.toggle('low', n < 30);
    b.m.setAttribute('aria-valuenow', String(n));
  }

  let lastMood = '';
  function render(line) {
    const m = state();
    const g = base();
    FACES[m].forEach(([x, y]) => { g[y + 3][x + 3] = 'f'; });
    g.flat().forEach((c, i) => { cells[i].className = 'px px-' + c; });
    ['happy', 'ok', 'sad', 'hungry', 'crashed'].forEach((k) => box.classList.toggle(k, k === m));
    pet.classList.toggle('bob', m !== 'crashed');
    pet.setAttribute('aria-label', `${s.name}, a pixel server. Mood: ${LABELS[m]}.`);
    name.textContent = s.name;
    if (line) mood.textContent = line;
    else if (m !== lastMood || !mood.textContent) mood.textContent = pick(LINES[m]);
    lastMood = m;
    setMeter(food, s.food);
    setMeter(joy, s.joy);
    meta.textContent = `Mood: ${LABELS[m]} · deploys eaten: ${s.fed}`;
  }

  function decay() {
    const now = Date.now();
    const hours = (now - s.last) / 3600000;
    s.last = now;
    if (hours <= 0) return;
    s.food = clamp(s.food - hours * FOOD_DECAY);
    s.joy = clamp(s.joy - hours * JOY_DECAY);
  }

  function animate(cls) {
    pet.classList.remove('eat', 'cry');
    void pet.offsetWidth;
    pet.classList.add(cls);
    setTimeout(() => pet.classList.remove(cls), 1300);
  }

  document.addEventListener('cronexcuse:deploy', (e) => {
    const ok = !!(e.detail && e.detail.ok);
    decay();
    const wasCrashed = s.food <= 0;
    s.food = clamp(s.food + FEED);
    s.fed++;
    s.joy = clamp(s.joy + (ok ? 15 : -10));
    save();
    let line;
    if (wasCrashed) line = 'Rebooting… *nom* I live again!';
    else if (ok) line = pick(['*nom nom* A successful deploy! Delicious.', 'Yum, green build flavour! ✨', '*happy beeps* More of those, please.']);
    else line = pick(['*nom*… that deploy tasted like smoke. 😢', 'Ate it. It was on fire. *sad beep*', 'Food, yes. Outage, no. Mixed feelings.']);
    render(line);
    animate(ok ? 'eat' : 'cry');
  });

  edit.addEventListener('click', () => {
    input.value = s.name;
    form.hidden = false;
    nameRow.hidden = true;
    input.focus();
    input.select();
  });
  function closeForm() { form.hidden = true; nameRow.hidden = false; edit.focus(); }
  cancel.addEventListener('click', closeForm);
  input.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); closeForm(); } });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = input.value.replace(/\s+/g, ' ').trim().slice(0, 24);
    if (v) { s.name = v; save(); }
    closeForm();
    render(v ? `Hello! I am ${s.name} now. I love it.` : '');
  });

  decay();
  save();
  render();
  setInterval(() => { decay(); save(); render(); }, 60000);
})();
