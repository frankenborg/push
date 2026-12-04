// CRON.EXCUSE: press the button, deploy to prod, get an outcome.
(() => {
  const GOOD = [
    '✅ Deployed in 0.4s. Nobody believes you.',
    '✅ Zero downtime. Suspicious. Very suspicious.',
    '✅ Shipped! 3 users noticed. 2 complained.',
    '✅ Prod is green. Tests were never run.',
  ];
  const BAD = [
    '🔥 Outage: the database was “just resting its eyes”.',
    '🔥 It worked on my machine. My machine is now prod.',
    '🔥 DNS. It is always DNS.',
    '🔥 A cron job became self-aware and took Friday off.',
    '🔥 Intern renamed the cloud. Region not found.',
    '🔥 Mercury is in retrograde and so is our API.',
    '🔥 Prod deleted. Good news: no more bugs.',
    '🔥 The server is fine. The building is on fire.',
  ];
  const CAT = [
    '🐈 Cat on keyboard. Commit message: "kkkkkkkkkkkkkkkk". Merged to main.',
    '🐈 Cat on keyboard. It sat on the button and refused to move. Prod is now a nap.',
    '🐈 Cat on keyboard. Rolled back, redeployed, then knocked staging off the desk.',
    '🐈 Cat on keyboard. Production now runs entirely on purring.',
  ];
  const SUCCESS_RATE = 0.3;
  const KEY = 'cronexcuse.stats';

  const btn = document.getElementById('deploy');
  const out = document.getElementById('excuse');
  let stats = { total: 0, ok: 0, bad: 0 };
  try { stats = { ...stats, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* fresh start */ }

  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  function showStats() {
    document.getElementById('s-total').textContent = stats.total;
    document.getElementById('s-ok').textContent = stats.ok;
    document.getElementById('s-bad').textContent = stats.bad;
    document.getElementById('s-up').textContent = stats.total ? `${Math.round((stats.ok / stats.total) * 100)}%` : '100%';
  }

  btn.addEventListener('click', () => {
    const catStomp = btn.dataset.cat === 'stomp';
    const wait = Math.max(700, Number(btn.dataset.catMs) || 0);
    delete btn.dataset.cat;
    delete btn.dataset.catMs;
    btn.disabled = true;
    out.className = 'excuse wait';
    out.textContent = 'Deploying… 🚀';
    setTimeout(() => {
      const ok = !catStomp && Math.random() < SUCCESS_RATE;
      stats.total++; ok ? stats.ok++ : stats.bad++;
      try { localStorage.setItem(KEY, JSON.stringify(stats)); } catch { /* private mode */ }
      out.className = 'excuse ' + (ok ? 'ok' : 'bad');
      out.textContent = pick(catStomp ? CAT : ok ? GOOD : BAD) + (stats.total > 5 ? ` (deploy #${stats.total})` : '');
      if (!ok) { document.body.classList.remove('shake'); void document.body.offsetWidth; document.body.classList.add('shake'); }
      showStats();
      btn.disabled = false;
      document.dispatchEvent(new CustomEvent('cronexcuse:deploy', { detail: { ok, total: stats.total } }));
    }, wait);
  });
  showStats();
})();
