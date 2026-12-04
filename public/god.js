// God Mode: the Konami code (↑ ↑ ↓ ↓ ← → ← → B A) makes the next 10 deploys succeed. Golden button included.
// Sets data-god="1" on the deploy button; game.js reads it.
(() => {
  const KEY = 'cronexcuse.god';
  const DEPLOYS = 10;
  const SEQ = ['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right', 'b', 'a'];
  const btn = document.getElementById('deploy');
  if (!btn) return;

  let left = 0;
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && typeof s.left === 'number' && s.left > 0) left = Math.min(DEPLOYS, Math.floor(s.left));
  } catch { /* mortal */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ left })); } catch { /* private mode */ } };

  const badge = document.createElement('p');
  badge.className = 'god-badge';
  badge.setAttribute('role', 'status');
  badge.hidden = true;
  btn.insertAdjacentElement('afterend', badge);

  function render() {
    const on = left > 0;
    btn.classList.toggle('god', on);
    if (on) btn.dataset.god = '1';
    else delete btn.dataset.god;
    badge.hidden = !on;
    badge.textContent = on ? `⚡ God Mode: ${left} guaranteed ${left === 1 ? 'deploy' : 'deploys'} left` : '';
  }

  function unlock() {
    left = DEPLOYS;
    save();
    render();
    badge.classList.remove('fresh');
    void badge.offsetWidth;
    badge.classList.add('fresh');
    const out = document.getElementById('excuse');
    if (out && !btn.disabled) {
      out.className = 'excuse ok';
      out.textContent = '⚡ GOD MODE UNLOCKED. +30 lives. Prod cannot hurt you now.';
    }
  }

  let pos = 0;
  function feed(token) {
    if (token === SEQ[pos]) pos++;
    else pos = token === SEQ[0] ? 1 : 0;
    if (pos === SEQ.length) { pos = 0; unlock(); }
  }

  const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', b: 'b', B: 'b', a: 'a', A: 'a' };
  document.addEventListener('keydown', (e) => {
    const t = e.target;
    if (t instanceof Element && t.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = KEYS[e.key];
    if (k) feed(k); else pos = 0;
  });

  // Touch: swipe the arrows, then two taps (anywhere but the button) for B and A.
  let sx = 0, sy = 0, tracking = false;
  document.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) { tracking = false; return; }
    tracking = true;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (!tracking) return;
    tracking = false;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - sx, dy = t.clientY - sy;
    const ax = Math.abs(dx), ay = Math.abs(dy);
    if (Math.max(ax, ay) >= 40) {
      feed(ax > ay ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    } else if (Math.max(ax, ay) < 12 && pos >= 8) {
      if (e.target instanceof Element && e.target.closest('#deploy, button, a, input, select')) { pos = 0; return; }
      feed(SEQ[pos]);
    } else {
      pos = 0;
    }
  }, { passive: true });

  document.addEventListener('cronexcuse:deploy', () => {
    if (left <= 0) return;
    left--;
    save();
    render();
  });

  render();
})();
