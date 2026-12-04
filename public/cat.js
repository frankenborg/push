// The cat: occasionally walks across the screen during a deploy.
// If it walks over the button, the deploy fails: cat on keyboard.
(() => {
  const btn = document.getElementById('deploy');
  if (!btn) return;
  const CHANCE = 0.12; // how often a cat shows up
  const STOMP = 0.6;   // how often it walks right over the button
  const DUR = 2600;    // walk duration (ms)
  const W = 56;        // cat size (px)
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let busy = false;

  // Capture phase on document: runs before game.js handles the click,
  // so the game can read our verdict straight away.
  document.addEventListener('click', (e) => {
    if (busy || btn.disabled) return;
    if (!(e.target instanceof Element) || !e.target.closest('#deploy')) return;
    if (Math.random() >= CHANCE) return;
    busy = true;
    const stomp = Math.random() < STOMP;
    const r = btn.getBoundingClientRect();
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = window.innerHeight;

    const cat = document.createElement('div');
    cat.className = 'cat-walk';
    cat.setAttribute('aria-hidden', 'true');
    const body = document.createElement('span');
    body.className = 'cat-body';
    body.textContent = '🐈';
    cat.append(body);
    const y = stomp ? r.top + r.height / 2 - W * 0.8 : vh - W - 10;
    cat.style.top = Math.max(0, Math.round(y)) + 'px';
    document.body.append(cat);

    const done = () => { if (cat.isConnected) cat.remove(); busy = false; };
    let hit;
    if (calm.matches || typeof cat.animate !== 'function') {
      cat.style.left = Math.round((stomp ? r.left + r.width / 2 : vw / 2) - W / 2) + 'px';
      cat.classList.add('cat-still');
      hit = 300;
      setTimeout(done, 1700);
    } else {
      const from = -W - 10, to = vw + 10;
      const cx = r.left + r.width / 2;
      hit = Math.round(Math.max(0, Math.min(1, ((cx - W / 2) - from) / (to - from))) * DUR);
      const anim = cat.animate(
        [{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }],
        { duration: DUR, easing: 'linear', fill: 'forwards' }
      );
      anim.onfinish = done;
      setTimeout(done, DUR + 600);
    }

    if (stomp) {
      btn.dataset.cat = 'stomp';
      btn.dataset.catMs = String(Math.max(700, hit + 150));
      setTimeout(() => {
        btn.classList.add('pressed');
        setTimeout(() => btn.classList.remove('pressed'), 260);
      }, hit);
    }

    // After game.js has written "Deploying…", add a hint.
    setTimeout(() => {
      const out = document.getElementById('excuse');
      if (out && btn.disabled) {
        out.textContent = stomp ? 'Deploying… 🚀 wait, is that a cat? 🐈' : 'Deploying… 🚀 (a cat is watching 🐈)';
      }
    }, 0);
  }, true);
})();
