// Ghost of deploys past: during the midnight hour (00:00–00:59 local time) the app is haunted.
// The button turns pale and excuses come from the ghost of a deploy that never finished.
// Sets data-ghost="1" on the deploy button; game.js reads it. Preview with ?ghost=1.
(() => {
  const btn = document.getElementById('deploy');
  const out = document.getElementById('excuse');
  if (!btn || !out) return;

  let force = false;
  try { force = new URLSearchParams(location.search).get('ghost') === '1'; } catch { /* old browser */ }

  const banner = document.createElement('p');
  banner.className = 'ghost-banner';
  banner.setAttribute('role', 'status');
  banner.hidden = true;
  const icon = document.createElement('span');
  icon.className = 'ghost-icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = '👻';
  const strong = document.createElement('b');
  strong.textContent = 'Midnight.';
  banner.append(icon, strong, ' The ghost of a deploy that never finished is haunting prod. It is still at 99%.');
  out.parentNode.insertBefore(banner, out);

  let haunted = null;
  function check() {
    const now = force || new Date().getHours() === 0;
    if (now === haunted) return;
    haunted = now;
    document.documentElement.classList.toggle('haunted', now);
    btn.classList.toggle('haunted', now);
    if (now) btn.dataset.ghost = '1';
    else delete btn.dataset.ghost;
    banner.hidden = !now;
  }

  check();
  setInterval(check, 30000);
})();
