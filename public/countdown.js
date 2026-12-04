// Dramatic countdown: 3… 2… 1… before every deploy, with captions and dramatic music subtitles.
// Stretches the deploy wait via data-cat-ms on the button (game.js reads it; it does not force a failure).
(() => {
  const KEY = 'cronexcuse.countdown';
  const STEP = 650;
  const LIFT = 450;
  const btn = document.getElementById('deploy');
  if (!btn) return;

  let on = true;
  try { on = localStorage.getItem(KEY) !== 'off'; } catch { /* private mode */ }

  const STEPS = [
    ['3', 'Engines ignite', ['♪ timpani rumbles ominously ♪', '♪ low brass, very serious ♪', '[ DRAMATIC MUSIC BEGINS ]']],
    ['2', 'Point of no return', ['♪ violins hold one tense note ♪', '[ DRAMATIC MUSIC INTENSIFIES ]', '♪ a choir gasps in Latin ♪']],
    ['1', 'Godspeed', ['♪ full orchestra, maximum drums ♪', '[ MUSIC SWELLS TO AN UNREASONABLE VOLUME ]', '♪ somewhere, a gong is struck ♪']],
  ];
  const LIFTOFF = ['🚀 LIFTOFF', '🚀 SHIPPED', '🚀 NO TURNING BACK'];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const overlay = el('div', 'cd');
  overlay.setAttribute('role', 'status');
  overlay.setAttribute('aria-live', 'assertive');
  const inner = el('div', 'cd-inner');
  const num = el('p', 'cd-num');
  const cap = el('p', 'cd-cap');
  const music = el('p', 'cd-music');
  inner.append(num, cap, music);
  overlay.append(inner);
  document.body.append(overlay);

  let timers = [], running = false;

  function clear() { timers.forEach(clearTimeout); timers = []; }
  function hide() { clear(); running = false; overlay.classList.remove('show', 'tick'); }

  function show(n, c, m, lift) {
    num.textContent = n;
    num.classList.toggle('lift', !!lift);
    cap.textContent = c;
    music.textContent = m;
    overlay.classList.remove('tick');
    void overlay.offsetWidth;
    overlay.classList.add('tick', 'show');
  }

  function run() {
    clear();
    running = true;
    STEPS.forEach(([n, c, cues], i) => {
      timers.push(setTimeout(() => show(n, c, pick(cues)), i * STEP));
    });
    timers.push(setTimeout(() => show(pick(LIFTOFF), '', '[ MUSIC STOPS ABRUPTLY ]', true), STEPS.length * STEP));
    timers.push(setTimeout(hide, STEPS.length * STEP + LIFT));
  }

  // Capture phase, after cat.js: lengthen the deploy so the result lands after the countdown.
  document.addEventListener('click', (e) => {
    if (!on || running || btn.disabled) return;
    if (!(e.target instanceof Element) || !e.target.closest('#deploy')) return;
    const need = STEPS.length * STEP + LIFT;
    const cur = Number(btn.dataset.catMs) || 0;
    btn.dataset.catMs = String(Math.max(cur, need));
    run();
  }, true);

  document.addEventListener('cronexcuse:deploy', hide);

  // Toggle
  const toggle = el('button', 'cd-toggle');
  toggle.type = 'button';
  function label() {
    toggle.setAttribute('aria-pressed', on ? 'true' : 'false');
    toggle.textContent = on ? '⏱️ Countdown on' : '⏱️ Countdown off';
    toggle.setAttribute('aria-label', on ? 'Dramatic countdown is on. Tap to deploy instantly.' : 'Dramatic countdown is off. Tap to turn it on.');
  }
  toggle.addEventListener('click', () => {
    on = !on;
    try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* private mode */ }
    label();
  });
  label();
  const stage = document.querySelector('.stage') || document.body;
  stage.insertBefore(toggle, stage.firstChild);
})();
