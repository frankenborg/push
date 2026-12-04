// Celebration wiggle: on every 25th successful deploy the whole page wiggles and the footer dances.
// Reads the success count game.js saves before announcing the deploy. Preview with ?wiggle=1.
(() => {
  const EVERY = 25;
  const MS = 1700;
  const root = document.documentElement;

  const status = document.createElement('p');
  status.className = 'wiggle-status';
  status.setAttribute('role', 'status');
  document.body.append(status);

  let timer = 0;
  function party(n) {
    root.classList.remove('wiggle-party');
    void root.offsetWidth;
    root.classList.add('wiggle-party');
    clearTimeout(timer);
    timer = setTimeout(() => root.classList.remove('wiggle-party'), MS);
    status.textContent = n ? `🎉 ${n} successful deploys! The page does a little dance.` : '🎉 The page does a little dance.';
  }

  document.addEventListener('cronexcuse:deploy', (e) => {
    if (!e.detail || !e.detail.ok) return;
    let ok = 0;
    try {
      const s = JSON.parse(localStorage.getItem('cronexcuse.stats') || '{}');
      if (s && typeof s.ok === 'number') ok = Math.floor(s.ok);
    } catch { return; }
    if (ok > 0 && ok % EVERY === 0) party(ok);
  });

  let force = false;
  try { force = new URLSearchParams(location.search).get('wiggle') === '1'; } catch { /* old browser */ }
  if (force) setTimeout(() => party(0), 400);
})();
