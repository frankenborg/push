// Gravity: when on, a failed deploy makes the stats boxes fall to the bottom of the screen,
// bounce a few times, then climb back up to where they belong.
(() => {
  const KEY = 'cronexcuse.gravity';
  const stats = document.querySelector('.stats');
  if (!stats) return;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  let on = false;
  try { on = localStorage.getItem(KEY) === '1'; } catch { /* private mode */ }

  const running = new Map(); // box -> [animations]

  function stop(box) {
    const list = running.get(box);
    if (list) list.forEach((a) => { try { a.cancel(); } catch { /* gone */ } });
    running.delete(box);
    box.classList.remove('gravity-falling');
  }

  function drop() {
    if (calm.matches) return;
    const boxes = [...stats.querySelectorAll(':scope > div')];
    if (!boxes.length || typeof boxes[0].animate !== 'function') return;
    boxes.forEach(stop);
    const vh = window.innerHeight || document.documentElement.clientHeight;
    boxes.forEach((box, i) => {
      const r = box.getBoundingClientRect();
      let d = vh - r.bottom - 10;
      if (d < 60) d = 60;
      const spin = (Math.random() * 16 - 8).toFixed(1);
      const delay = i * 90 + Math.random() * 80;
      const t = (y, rot) => `translateY(${y.toFixed(1)}px) rotate(${rot}deg)`;
      box.classList.add('gravity-falling');
      const fall = box.animate([
        { transform: t(0, 0), offset: 0, easing: 'cubic-bezier(.55,0,1,.45)' },
        { transform: t(d, spin), offset: 0.42, easing: 'cubic-bezier(0,.55,.45,1)' },
        { transform: t(d * 0.72, spin * 0.6), offset: 0.58, easing: 'cubic-bezier(.55,0,1,.45)' },
        { transform: t(d, spin * 0.4), offset: 0.72, easing: 'cubic-bezier(0,.55,.45,1)' },
        { transform: t(d * 0.9, spin * 0.2), offset: 0.81, easing: 'cubic-bezier(.55,0,1,.45)' },
        { transform: t(d, 0), offset: 0.9, easing: 'cubic-bezier(0,.55,.45,1)' },
        { transform: t(d * 0.97, 0), offset: 0.95, easing: 'cubic-bezier(.55,0,1,.45)' },
        { transform: t(d, 0), offset: 1 },
      ], { duration: 1500, delay, fill: 'forwards' });
      const list = [fall];
      running.set(box, list);
      fall.onfinish = () => {
        if (running.get(box) !== list) return;
        // A short rest on the floor, then a determined climb back up.
        const climb = box.animate([
          { transform: t(d, 0), offset: 0 },
          { transform: t(d * 0.66, -3), offset: 0.3 },
          { transform: t(d * 0.33, 3), offset: 0.6 },
          { transform: t(-8, 0), offset: 0.88 },
          { transform: t(0, 0), offset: 1 },
        ], { duration: 1100, delay: 600 + i * 70, easing: 'ease-in-out', fill: 'forwards' });
        list.push(climb);
        climb.onfinish = () => { if (running.get(box) === list) stop(box); };
      };
    });
  }

  document.addEventListener('cronexcuse:deploy', (e) => {
    if (!on || !e.detail || e.detail.ok) return;
    drop();
  });

  // Toggle
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'gravity-toggle';
  function label() {
    toggle.setAttribute('aria-pressed', on ? 'true' : 'false');
    toggle.textContent = on ? '🍎 Gravity: ON' : '🍎 Gravity';
    toggle.setAttribute('aria-label', on ? 'Gravity is on: stats fall when a deploy fails. Tap to turn off.' : 'Turn on gravity: stats fall when a deploy fails');
  }
  toggle.addEventListener('click', () => {
    on = !on;
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* private mode */ }
    label();
    if (!on) [...stats.querySelectorAll(':scope > div')].forEach(stop);
  });
  label();
  const stage = document.querySelector('.stage') || document.body;
  const after = stage.querySelector('.pager-toggle') || stage.querySelector('.corp-toggle') || stage.querySelector('.cd-toggle');
  if (after) after.insertAdjacentElement('afterend', toggle);
  else stage.insertBefore(toggle, stage.firstChild);
})();
