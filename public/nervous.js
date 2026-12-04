// Nervous button: DEPLOY TO PROD is slightly afraid of the cursor.
// It shies a few pixels away (never out of reach) and trembles on touch.
(() => {
  const btn = document.getElementById('deploy');
  if (!btn) return;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const RADIUS = 110;   // how close the cursor must get before panic sets in (px)
  const MAX = 12;       // furthest it will flee (px)
  const INSIDE_MAX = 4; // when the cursor is on it, it only flinches

  let ox = 0, oy = 0;   // current offset
  let px = 0, py = 0, pending = false;

  function setOffset(x, y) {
    ox = x; oy = y;
    btn.style.setProperty('--flee-x', x.toFixed(1) + 'px');
    btn.style.setProperty('--flee-y', y.toFixed(1) + 'px');
  }

  function relax() {
    setOffset(0, 0);
    btn.classList.remove('nervous');
  }

  function update() {
    pending = false;
    if (calm.matches || btn.disabled) { relax(); return; }
    // Measure where the button would be without its flinch, to avoid feedback loops.
    const r = btn.getBoundingClientRect();
    const left = r.left - ox, top = r.top - oy, right = r.right - ox, bottom = r.bottom - oy;
    const dx = Math.max(left - px, 0, px - right);
    const dy = Math.max(top - py, 0, py - bottom);
    const dist = Math.hypot(dx, dy);
    if (dist >= RADIUS) { relax(); return; }
    const inside = dist === 0;
    const strength = 1 - dist / RADIUS;
    const cx = (left + right) / 2, cy = (top + bottom) / 2;
    let vx = cx - px, vy = cy - py;
    const len = Math.hypot(vx, vy) || 1;
    vx /= len; vy /= len;
    const amount = (inside ? INSIDE_MAX : MAX) * strength;
    setOffset(vx * amount, vy * amount);
    btn.classList.toggle('nervous', strength > 0.35);
  }

  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    px = e.clientX; py = e.clientY;
    if (!pending) { pending = true; requestAnimationFrame(update); }
  }, { passive: true });

  document.documentElement.addEventListener('mouseleave', relax);
  window.addEventListener('blur', relax);
  window.addEventListener('scroll', () => { if (!pending) { pending = true; requestAnimationFrame(update); } }, { passive: true });

  // Phones: a little tremble as the thumb lands, before the press counts.
  btn.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || calm.matches || btn.disabled) return;
    btn.classList.remove('tremble');
    void btn.offsetWidth;
    btn.classList.add('tremble');
  });
  btn.addEventListener('animationend', (e) => {
    if (e.animationName === 'deploy-tremble') btn.classList.remove('tremble');
  });

  // Once a deploy is done, take a breath.
  document.addEventListener('cronexcuse:deploy', () => { btn.classList.remove('tremble'); });
})();
