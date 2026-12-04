// Cat rain: on every 13th failed deploy, it rains cats for three seconds.
// Reads the outage count that game.js saves before announcing the deploy.
(() => {
  const EVERY = 13;
  const RAIN_MS = 3000;
  const CATS = ['🐈', '🐱', '😺', '😸', '😻', '🐈‍⬛', '😹', '😼'];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  function rain() {
    if (calm.matches) return;
    const box = document.createElement('div');
    box.className = 'catrain';
    box.setAttribute('aria-hidden', 'true');
    const n = Math.max(30, Math.min(70, Math.round((window.innerWidth || 400) / 18)));
    for (let i = 0; i < n; i++) {
      const c = document.createElement('span');
      c.textContent = pick(CATS);
      const dur = 1.1 + Math.random() * 0.9;
      // Spread spawns over the 3 seconds so the last cats land around the 3s mark.
      const delay = Math.random() * Math.max(0.2, RAIN_MS / 1000 - dur);
      c.style.left = (Math.random() * 96) + 'vw';
      c.style.setProperty('--size', Math.round(20 + Math.random() * 22) + 'px');
      c.style.setProperty('--dur', dur.toFixed(2) + 's');
      c.style.setProperty('--delay', delay.toFixed(2) + 's');
      c.style.setProperty('--drift', Math.round(Math.random() * 120 - 60) + 'px');
      c.style.setProperty('--spin', Math.round(Math.random() * 540 - 270) + 'deg');
      box.append(c);
    }
    // Outside <body>, so the failure shake does not move the sky.
    document.documentElement.append(box);
    setTimeout(() => box.remove(), RAIN_MS + 400);
  }

  document.addEventListener('cronexcuse:deploy', (e) => {
    if (!e.detail || e.detail.ok) return;
    let bad = 0;
    try {
      const s = JSON.parse(localStorage.getItem('cronexcuse.stats') || '{}');
      if (s && typeof s.bad === 'number') bad = Math.floor(s.bad);
    } catch { return; }
    if (bad > 0 && bad % EVERY === 0) rain();
  });
})();
