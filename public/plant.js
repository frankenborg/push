// The office plant: successful deploys water it. Failures and neglect make it wilt.
// If it dies, a tiny funeral is held.
(() => {
  const KEY = 'cronexcuse.plant';
  const DECAY_PER_HOUR = 3;
  const WATER = 18;
  const FAIL = 9;
  const NAMES = ['Fernando', 'Leafy McLeafface', 'Photosynthia', 'Sir Root', 'Ficus Prime', 'Planty McDeployface',
    'Kevin II', 'Chloe Rophyll', 'Sprout Request', 'Bonsai Bob', 'Monstera.js', 'Cactus Jack'];
  const EPITAPHS = [
    'It worked on its windowsill.',
    'Gone to the great greenhouse in the cloud.',
    'Never once deployed on a Friday.',
    'It asked for so little. Water. A green build.',
    'Status: 404 leaves found.',
    'Rolled back to soil.',
  ];
  const CAUSE_FAIL = ['drowned in stack traces', 'overwatered with tears from the on-call channel', 'wilted at the sight of another outage', 'was blamed for DNS. It could not take it'];
  const CAUSE_TIME = ['nobody shipped anything that worked', 'forgotten during a very long standup', 'thirst. Pure, uninterrupted thirst'];
  const EULOGIES = [
    'The goat said a few words. They were "baa".',
    'The duck quacked softly. Nobody understood, but everyone agreed.',
    'The intern brought flowers. They were also plastic.',
    'A moment of silence was held. Then the pager went off.',
  ];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const clamp = (n) => Math.max(0, Math.min(100, n));

  const fresh = (funerals) => ({ health: 80, name: pick(NAMES), waterings: 0, born: Date.now(), last: Date.now(),
    dead: false, cause: '', funerals: funerals || 0 });
  let s = fresh(0);
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (v && typeof v === 'object' && typeof v.health === 'number') {
      s.health = clamp(v.health);
      if (typeof v.name === 'string' && v.name) s.name = v.name.slice(0, 40);
      if (typeof v.waterings === 'number' && v.waterings >= 0) s.waterings = Math.floor(v.waterings);
      if (typeof v.born === 'number') s.born = v.born;
      if (typeof v.last === 'number' && v.last <= Date.now()) s.last = v.last;
      s.dead = !!v.dead;
      if (typeof v.cause === 'string') s.cause = v.cause.slice(0, 120);
      if (typeof v.funerals === 'number' && v.funerals >= 0) s.funerals = Math.floor(v.funerals);
    }
  } catch { /* new pot */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode */ } };

  const stage = document.querySelector('.stage');
  if (!stage) return;

  // Build with DOM APIs
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const box = el('section', 'plant');
  box.setAttribute('aria-label', 'Office plant');
  const head = el('p', 'plant-head', '🪴 The office plant');
  const row = el('div', 'plant-row');
  const pot = el('div', 'plant-pot');
  pot.setAttribute('aria-hidden', 'true');
  const face = el('span', 'plant-face', '🪴');
  const drop = el('span', 'plant-drop', '💧');
  pot.append(face, drop);
  const info = el('div', 'plant-info');
  const name = el('p', 'plant-name');
  const mood = el('p', 'plant-mood');
  mood.setAttribute('role', 'status');
  const meter = el('div', 'plant-meter');
  meter.setAttribute('role', 'meter');
  meter.setAttribute('aria-label', 'Plant health');
  meter.setAttribute('aria-valuemin', '0');
  meter.setAttribute('aria-valuemax', '100');
  const fill = el('i');
  meter.append(fill);
  const meta = el('p', 'plant-meta');
  info.append(name, mood, meter, meta);
  row.append(pot, info);

  const funeral = el('div', 'plant-funeral');
  funeral.hidden = true;
  const stone = el('div', 'plant-stone', '🪦');
  stone.setAttribute('aria-hidden', 'true');
  const rip = el('p', 'plant-rip');
  const epitaph = el('p', 'plant-epitaph');
  const mourners = el('p', 'plant-mourners', '🐐🕯️🦆🕯️🐈');
  mourners.setAttribute('aria-hidden', 'true');
  const eulogy = el('p', 'plant-eulogy');
  const replant = el('button', 'plant-replant', '🌱 Plant a new one');
  replant.type = 'button';
  funeral.append(stone, rip, epitaph, mourners, eulogy, replant);
  box.append(head, row, funeral);
  stage.append(box);

  function moodText(h) {
    if (h >= 80) return 'Thriving. Suspiciously green.';
    if (h >= 60) return 'Doing fine. Leaves mostly pointing up.';
    if (h >= 40) return 'A bit droopy. Could use a green build.';
    if (h >= 20) return 'Wilting. Dropping leaves like packets.';
    return 'Barely hanging on. Please deploy something that works.';
  }

  function render() {
    box.classList.toggle('mourning', s.dead);
    row.hidden = s.dead;
    funeral.hidden = !s.dead;
    if (s.dead) {
      const days = Math.max(1, Math.round((Date.now() - s.born) / 86400000));
      rip.textContent = `Here lies ${s.name}`;
      epitaph.textContent = `"${pick(EPITAPHS)}"`;
      eulogy.textContent = `Watered ${s.waterings} ${s.waterings === 1 ? 'time' : 'times'}, lived about ${days} ${days === 1 ? 'day' : 'days'}. Cause of death: ${s.cause || 'unknown'}. ${pick(EULOGIES)}`;
      return;
    }
    const h = Math.round(s.health);
    face.textContent = h >= 40 ? '🪴' : h >= 15 ? '🌿' : '🥀';
    const droop = (100 - h) * 0.35;
    face.style.transform = `rotate(${droop.toFixed(1)}deg) scaleY(${(1 - (100 - h) / 400).toFixed(2)})`;
    face.style.filter = `saturate(${(0.2 + h / 125).toFixed(2)}) sepia(${((100 - h) / 160).toFixed(2)})`;
    name.textContent = s.name;
    mood.textContent = moodText(h);
    fill.style.width = Math.max(2, h) + '%';
    meter.classList.toggle('low', h < 35);
    meter.setAttribute('aria-valuenow', String(h));
    meta.textContent = `Health ${h}% · watered ${s.waterings}× · funerals held: ${s.funerals}`;
  }

  function die(cause) {
    s.health = 0;
    s.dead = true;
    s.cause = cause;
    s.funerals++;
  }

  function decay() {
    if (s.dead) return;
    const now = Date.now();
    const hours = (now - s.last) / 3600000;
    s.last = now;
    if (hours <= 0) return;
    s.health = clamp(s.health - hours * DECAY_PER_HOUR);
    if (s.health <= 0) die(pick(CAUSE_TIME));
  }

  document.addEventListener('cronexcuse:deploy', (e) => {
    const ok = !!(e.detail && e.detail.ok);
    decay();
    if (s.dead) { save(); render(); return; }
    if (ok) {
      s.health = clamp(s.health + WATER);
      s.waterings++;
      box.classList.remove('watered');
      void box.offsetWidth;
      box.classList.add('watered');
    } else {
      s.health = clamp(s.health - FAIL);
      if (s.health <= 0) die(pick(CAUSE_FAIL));
    }
    save();
    render();
  });

  replant.addEventListener('click', () => {
    s = fresh(s.funerals);
    save();
    render();
    mood.textContent = `${s.name} has been potted. Be nice to it.`;
  });

  decay();
  save();
  render();
  setInterval(() => {
    const wasDead = s.dead;
    decay();
    save();
    if (!wasDead) render();
  }, 60000);
})();
