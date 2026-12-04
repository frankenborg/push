// The button gets tired: the more you press it without a break, the more reluctant its label gets.
// It rests and recovers when left alone. Sets data-tired (0-3) on the deploy button for styling.
(() => {
  const KEY = 'cronexcuse.tired';
  const RECOVER_MS = 8000; // one press of fatigue recovered per 8 s of rest
  const MAX = 60;
  const LEVELS = [
    [0, 'DEPLOY TO PROD'],
    [8, 'deploy to prod?'],
    [18, 'do we have to?'],
    [30, 'fine. deploying.'],
  ];
  const LABELS = LEVELS.map(([, t]) => t);
  const btn = document.getElementById('deploy');
  if (!btn) return;

  let fatigue = 0, last = Date.now();
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && typeof s.fatigue === 'number' && Number.isFinite(s.fatigue)) fatigue = Math.max(0, Math.min(MAX, s.fatigue));
    if (s && typeof s.last === 'number' && s.last <= Date.now()) last = s.last;
  } catch { /* well rested */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ fatigue, last })); } catch { /* private mode */ } };

  function rest() {
    const now = Date.now();
    const gone = (now - last) / RECOVER_MS;
    if (gone > 0) fatigue = Math.max(0, fatigue - gone);
    last = now;
  }

  let shown = btn.textContent.trim();

  function render() {
    let lvl = 0;
    LEVELS.forEach(([min], i) => { if (fatigue >= min) lvl = i; });
    const want = LEVELS[lvl][1];
    btn.dataset.tired = String(lvl);
    if (want === shown) return;
    const cur = btn.textContent.trim();
    // Only touch the label if it is still ours (or pirate mode has translated it).
    const ours = cur === shown || LABELS.includes(cur) || document.documentElement.classList.contains('pirate');
    if (!ours || btn.children.length) return;
    btn.textContent = want;
    shown = want;
  }

  document.addEventListener('cronexcuse:deploy', () => {
    rest();
    fatigue = Math.min(MAX, fatigue + 1);
    save();
    render();
  });

  rest();
  save();
  render();
  setInterval(() => {
    if (btn.disabled) return;
    rest();
    save();
    render();
  }, 4000);
})();
