// Coffee meter: drains with every deploy. Below 20% the success rate drops.
// "Brew coffee" refills it after a 5-second brew.
(() => {
  const KEY = 'cronexcuse.coffee';
  const DRAIN = 8;
  const LOW = 20;
  const BREW_MS = 5000;
  const btn = document.getElementById('deploy');
  const stats = document.querySelector('.stats');
  if (!btn || !stats) return;

  const clamp = (n) => Math.max(0, Math.min(100, n));
  let level = 100;
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && typeof s.level === 'number' && Number.isFinite(s.level)) level = clamp(s.level);
  } catch { /* fresh pot */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ level })); } catch { /* private mode */ } };

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const box = el('section', 'coffee');
  box.setAttribute('aria-label', 'Coffee meter');
  const head = el('p', 'coffee-head', '☕ Coffee meter');
  const row = el('div', 'coffee-row');
  const mugWrap = el('div', 'coffee-mugwrap');
  mugWrap.setAttribute('aria-hidden', 'true');
  const steam = el('span', 'coffee-steam');
  steam.append(el('i'), el('i'), el('i'));
  const mug = el('div', 'coffee-mug');
  const liquid = el('span', 'coffee-liquid');
  mug.append(liquid);
  mugWrap.append(steam, mug);
  const info = el('div', 'coffee-info');
  const levelText = el('p', 'coffee-level');
  const mood = el('p', 'coffee-mood');
  mood.setAttribute('role', 'status');
  const meter = el('div', 'coffee-meter');
  meter.setAttribute('role', 'meter');
  meter.setAttribute('aria-label', 'Coffee level');
  meter.setAttribute('aria-valuemin', '0');
  meter.setAttribute('aria-valuemax', '100');
  const fill = el('i');
  meter.append(fill);
  info.append(levelText, mood, meter);
  row.append(mugWrap, info);
  const brew = el('button', 'coffee-brew', '☕ Brew coffee');
  brew.type = 'button';
  box.append(head, row, brew);
  stats.parentNode.insertBefore(box, stats);

  function moodText(l) {
    if (l >= 80) return 'Fully caffeinated. Typing at 140 words per minute.';
    if (l >= 50) return 'Adequately caffeinated. Code compiles. Mostly.';
    if (l >= LOW) return 'Running low. Variable names getting shorter.';
    if (l > 0) return 'Decaf mode: deploys fail a lot more now. Brew something!';
    return 'Empty. You are now debugging in your sleep. Success rate: grim.';
  }

  let brewing = false, tick = 0, freshTimer = 0;

  function render() {
    const l = Math.round(level);
    const low = l < LOW;
    levelText.textContent = `Coffee ${l}%`;
    if (!brewing) {
      mood.textContent = moodText(l);
      liquid.style.setProperty('--coffee', l + '%');
    }
    fill.style.width = Math.max(2, l) + '%';
    meter.classList.toggle('low', low);
    mug.classList.toggle('low', low);
    box.classList.toggle('low-alert', low && !brewing);
    meter.setAttribute('aria-valuenow', String(l));
    if (low) btn.dataset.decaf = '1';
    else delete btn.dataset.decaf;
  }

  brew.addEventListener('click', () => {
    if (brewing) return;
    brewing = true;
    clearTimeout(freshTimer);
    box.classList.remove('fresh', 'low-alert');
    box.classList.add('brewing');
    brew.disabled = true;
    void liquid.offsetWidth;
    liquid.style.setProperty('--coffee', '100%');
    const end = Date.now() + BREW_MS;
    const update = () => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      brew.textContent = `Brewing… ${left}s`;
      mood.textContent = 'Gurgle gurgle. The machine is doing its best. ☕';
    };
    update();
    tick = setInterval(update, 250);
    setTimeout(() => {
      clearInterval(tick);
      brewing = false;
      level = 100;
      save();
      box.classList.remove('brewing');
      box.classList.add('fresh');
      brew.disabled = false;
      brew.textContent = '☕ Brew coffee';
      render();
      mood.textContent = 'Fresh pot! You feel ready to break prod at full speed.';
      freshTimer = setTimeout(() => box.classList.remove('fresh'), 4000);
    }, BREW_MS);
  });

  document.addEventListener('cronexcuse:deploy', () => {
    level = clamp(level - DRAIN);
    save();
    render();
  });

  render();
})();
