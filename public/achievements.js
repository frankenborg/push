// Achievements: unlock trophies for questionable deploy habits. Shown on a small trophy shelf.
(() => {
  const KEY = 'cronexcuse.achievements';
  const FAILS_NEEDED = 10;
  const LIST = [
    { id: 'friday', icon: '🎲', name: 'Living Dangerously', desc: 'Deployed to prod on a Friday afternoon.',
      check: (c) => c.now.getDay() === 5 && c.now.getHours() >= 12 },
    { id: 'nightowl', icon: '🦉', name: 'Night Owl', desc: 'Deployed after midnight. Go to bed.',
      check: (c) => c.now.getHours() < 5 },
    { id: 'tenfails', icon: '💀', name: 'Ten Failures in a Row', desc: `${FAILS_NEEDED} outages back to back. Impressive, honestly.`,
      check: (c) => c.streak >= FAILS_NEEDED },
  ];

  let state = { unlocked: {}, failStreak: 0 };
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && typeof s === 'object') {
      if (s.unlocked && typeof s.unlocked === 'object') state.unlocked = s.unlocked;
      if (typeof s.failStreak === 'number' && s.failStreak >= 0) state.failStreak = Math.floor(s.failStreak);
    }
  } catch { /* empty shelf */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ } };

  const anchor = document.querySelector('.stats');
  if (!anchor) return;

  // Build the shelf with DOM APIs
  const box = document.createElement('section');
  box.className = 'trophies';
  box.setAttribute('aria-label', 'Achievements');
  const head = document.createElement('p');
  head.className = 'trophies-head';
  const headTitle = document.createElement('span');
  headTitle.textContent = '🏆 Trophy shelf ';
  const count = document.createElement('span');
  count.className = 'trophies-count';
  head.append(headTitle, count);
  const shelf = document.createElement('ul');
  shelf.className = 'trophies-shelf';
  const refs = {};
  LIST.forEach((a) => {
    const li = document.createElement('li');
    li.className = 'trophy';
    const icon = document.createElement('span');
    icon.className = 'trophy-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = a.icon;
    const name = document.createElement('span');
    name.className = 'trophy-name';
    name.textContent = a.name;
    const desc = document.createElement('span');
    desc.className = 'trophy-desc';
    desc.textContent = a.desc;
    const prog = document.createElement('span');
    prog.className = 'trophy-progress';
    li.append(icon, name, desc, prog);
    shelf.append(li);
    refs[a.id] = { li, prog };
  });
  box.append(head, shelf);
  anchor.insertAdjacentElement('afterend', box);

  const toast = document.createElement('p');
  toast.className = 'trophy-toast';
  toast.setAttribute('role', 'status');
  document.body.append(toast);

  function render() {
    let n = 0;
    LIST.forEach((a) => {
      const won = !!state.unlocked[a.id];
      if (won) n++;
      const r = refs[a.id];
      r.li.classList.toggle('won', won);
      r.li.setAttribute('aria-label', `${a.name}: ${won ? 'unlocked' : 'locked'}. ${a.desc}`);
      if (a.id === 'tenfails' && !won) r.prog.textContent = `Current streak: ${Math.min(state.failStreak, FAILS_NEEDED)}/${FAILS_NEEDED}`;
      else if (won) r.prog.textContent = 'Unlocked ' + new Date(state.unlocked[a.id]).toLocaleDateString();
      else r.prog.textContent = 'Locked';
    });
    count.textContent = `(${n}/${LIST.length})`;
  }

  let toastTimer = 0;
  const queue = [];
  function showNext() {
    if (toast.classList.contains('show') || !queue.length) return;
    const a = queue.shift();
    toast.textContent = `${a.icon} Achievement unlocked: ${a.name}!`;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.classList.remove('show'); setTimeout(showNext, 350); }, 3800);
  }

  document.addEventListener('cronexcuse:deploy', (e) => {
    const ok = !!(e.detail && e.detail.ok);
    state.failStreak = ok ? 0 : state.failStreak + 1;
    const ctx = { now: new Date(), ok, streak: state.failStreak };
    LIST.forEach((a) => {
      if (state.unlocked[a.id] || !a.check(ctx)) return;
      state.unlocked[a.id] = Date.now();
      const li = refs[a.id].li;
      li.classList.remove('fresh');
      void li.offsetWidth;
      li.classList.add('fresh');
      queue.push(a);
    });
    save();
    render();
    showNext();
  });

  render();
})();
