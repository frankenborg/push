// Deployathan: the button has a name, an age (in deploys) and a birthday every 100 deploys.
(() => {
  const NAME = 'Deployathan';
  const EVERY = 100;
  const btn = document.getElementById('deploy');
  if (!btn) return;

  let total = 0;
  try {
    const s = JSON.parse(localStorage.getItem('cronexcuse.stats') || '{}');
    if (s && typeof s.total === 'number' && s.total >= 0) total = Math.floor(s.total);
  } catch { /* newborn button */ }

  const WISHES = [
    'Happy birthday, Deployathan! 🎂 Make a wish (it will be a rollback).',
    'Happy birthday, Deployathan! 🎉 Still not production ready.',
    'Happy birthday, Deployathan! 🎂 The candles are on fire. So is prod.',
    'Happy birthday, Deployathan! 🎈 Another year of being pressed.',
    'Happy birthday, Deployathan! 🎂 The cake passed all tests. The cake is a lie.',
  ];
  const COLORS = ['#FF7369', '#FFB06D', '#6ee7a0', '#7cc4ff', '#f5e663', '#d79bff'];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  // Build the name tag with DOM APIs
  const tag = document.createElement('div');
  tag.className = 'nametag';
  const name = document.createElement('span');
  name.className = 'nametag-name';
  name.textContent = '🔴 ' + NAME;
  const age = document.createElement('span');
  age.className = 'nametag-age';
  const next = document.createElement('span');
  next.className = 'nametag-next';
  const party = document.createElement('p');
  party.className = 'nametag-party';
  party.setAttribute('role', 'status');
  tag.append(name, age, next, party);
  btn.insertAdjacentElement('afterend', tag);
  btn.setAttribute('aria-describedby', 'deployathan-age');
  age.id = 'deployathan-age';

  function render() {
    age.textContent = `age ${total} ${total === 1 ? 'deploy' : 'deploys'}`;
    const left = EVERY - (total % EVERY);
    next.textContent = `· next birthday in ${left} ${left === 1 ? 'deploy' : 'deploys'}`;
  }

  let partyTimer = 0;
  function confetti() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = document.createElement('div');
    box.className = 'confetti';
    box.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 90; i++) {
      const p = document.createElement('i');
      p.style.left = (Math.random() * 100) + 'vw';
      p.style.background = pick(COLORS);
      p.style.setProperty('--dur', (2.4 + Math.random() * 2).toFixed(2) + 's');
      p.style.setProperty('--delay', (Math.random() * 1.2).toFixed(2) + 's');
      p.style.setProperty('--drift', Math.round(Math.random() * 160 - 80) + 'px');
      p.style.setProperty('--spin', Math.round(360 + Math.random() * 1080) * (Math.random() < .5 ? -1 : 1) + 'deg');
      if (Math.random() < .3) { p.style.width = '8px'; p.style.height = '8px'; p.style.borderRadius = '50%'; }
      box.append(p);
    }
    document.body.append(box);
    setTimeout(() => box.remove(), 5200);
  }

  function birthday() {
    const years = total / EVERY;
    party.textContent = `${pick(WISHES)} (birthday #${years})`;
    tag.classList.remove('birthday');
    void tag.offsetWidth;
    tag.classList.add('birthday');
    confetti();
    clearTimeout(partyTimer);
    partyTimer = setTimeout(() => { party.textContent = ''; tag.classList.remove('birthday'); }, 9000);
  }

  document.addEventListener('cronexcuse:deploy', (e) => {
    const t = e.detail && typeof e.detail.total === 'number' ? e.detail.total : total + 1;
    total = t;
    render();
    if (total > 0 && total % EVERY === 0) birthday();
  });

  render();
})();
