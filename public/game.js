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
  // Haiku excuses: five, seven, five syllables of on-call misery.
  const HAIKU = [
    '🔥 Pager wakes at three / the dashboard is solid red / coffee will not help',
    '🔥 DNS again / the records point to nowhere / so does my career',
    '🔥 Friday afternoon / one small change, what could go wrong / prod said: all of it',
    '🔥 Cron job at midnight / ran at noon instead, twelve times / the logs are just screams',
    '🔥 Rollback has failed too / the backup was untested / the backup is gone',
    '🔥 It works on my box / my box is not in the cloud / nor is my weekend',
    '🔥 Silent alarm bells / on-call phone face down, asleep / the CEO calls',
    '🔥 Heap grows, never shrinks / a leak, like my hope, at three / restart, pray, repeat',
    '🔥 Intern merged to main / no review, no tests, no fear / I admire the nerve',
    '🔥 Five nines promised them / we delivered only one / it was the wrong nine',
  ];
  const HAIKU_RATE = 0.3;
  // Shakespearean errors: the Bard reviews the outage.
  const BARD = [
    '🎭 To deploy or not to deploy, that was the question. We chose wrongly.',
    '🎭 Is this a stack trace I see before me? Its frames pointing toward my commit?',
    '🎭 Something is rotten in the state of the database.',
    '🎭 O DNS, DNS! Wherefore art thou DNS? Deny thy records and refuse thy name.',
    '🎭 Now is the winter of our discontent, made glorious summer by this rollback. It also failed.',
    '🎭 All the world\u2019s a stage, and staging was skipped entirely.',
    '🎭 Friends, Romans, on-call engineers, lend me your pagers.',
    '🎭 The fault, dear Brutus, is not in our stars, but in our YAML.',
    '🎭 Out, damned bug! Out, I say! (It did not go out.)',
    '🎭 Parting is such sweet sorrow, said the server, as it left the cluster.',
    '🎭 Double, double, toil and trouble; prod is burning, servers rubble.',
    '🎭 A rollback! A rollback! My kingdom for a rollback!',
  ];
  const BARD_RATE = 0.2;
  // Excuses from the future: incident reports filed in the year 3024.
  const FUTURE = [
    'The quantum cache collapsed into a superposition of 200 and 500.',
    'Prod was deployed to a parallel universe. That universe is fine. Ours is not.',
    'The AI on-call engineer filed for emotional leave after reading our YAML.',
    'A time-travelling intern rolled back to 2024. Everything is jQuery now.',
    'DNS. Even after a thousand years, it is still DNS.',
    'The Dyson sphere data centre entered eclipse. Solar-powered prod is napping.',
    'Our neural uplink pushed the deploy straight into the CTO\u2019s dream. She hated it.',
    'The teleporter duplicated the database. Both copies claim to be primary.',
    'Latency to the Andromeda region is 2.5 million years. The health check timed out.',
    'The robots unionised and refuse to run cron jobs on Fridays. Or ever.',
    'A wormhole in the load balancer routed traffic to last Tuesday.',
    'Schrödinger\u2019s server is both up and down until someone opens the dashboard.',
    'The holographic rubber duck gained sentience and refuses to debug for free.',
    'Legacy code from 2026 found in the core. Nobody can read JavaScript anymore.',
    'The galactic certificate expired. Renewal requires a signature from Alpha Centauri.',
  ];
  const FUTURE_RATE = 0.15;
  function future() {
    const m = 1 + Math.floor(Math.random() * 12);
    const d = 1 + Math.floor(Math.random() * 28);
    const date = `3024-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    return `🛸 [${date}] ${FUTURE[Math.floor(Math.random() * FUTURE.length)]}`;
  }
  const CAT = [
    '🐈 Cat on keyboard. Commit message: "kkkkkkkkkkkkkkkk". Merged to main.',
    '🐈 Cat on keyboard. It sat on the button and refused to move. Prod is now a nap.',
    '🐈 Cat on keyboard. Rolled back, redeployed, then knocked staging off the desk.',
    '🐈 Cat on keyboard. Production now runs entirely on purring.',
  ];
  const GODLY = [
    '⚡ God Mode: deployed by divine right. Tests were blessed, not run.',
    '⚡ God Mode: prod bowed before you. DNS resolved out of respect.',
    '⚡ God Mode: zero downtime. The pager is afraid of you.',
    '⚡ God Mode: shipped. The cron job ran on time for once.',
    '⚡ God Mode: the cat tried. The cat failed.',
  ];
  // Midnight haunting (set by ghost.js): the ghost of a deploy that never finished speaks.
  const GHOST_BAD = [
    '👻 Ooooh… I was deployed in 2019… I never finished… neither will you…',
    '👻 The ghost of a deploy past whispers: "still at 99%… still at 99%…"',
    '👻 A cold draft in the server room. The pipeline is spinning. Nobody started it.',
    '👻 "I was the hotfix," moans the ghost. "They never merged me." Prod is now haunted.',
    '👻 The ghost rattles its chains of unresolved promises. await never returned.',
    '👻 Boo. The ghost rolled back your deploy to a version that never existed.',
    '👻 Unfinished business detected: one migration, half applied, forever.',
    '👻 The logs are filled with whispers. All of them say "timeout".',
  ];
  const GHOST_GOOD = [
    '👻 The ghost nods slowly. "You finished… what I never could…" Deployed.',
    '👻 Shipped. Somewhere in the dark, a progress bar finally reaches 100%.',
    '👻 Success. The ghost is jealous. Watch your back.',
  ];
  // Shared, read-only copies of the failure excuses (used by remix.js).
  window.CronExcuseLists = Object.freeze({
    bad: BAD.slice(), haiku: HAIKU.slice(), bard: BARD.slice(), future: FUTURE.slice(),
    cat: CAT.slice(), ghost: GHOST_BAD.slice(),
  });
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
    // Destination (set by destination.js): own success rate and excuses. Prod keeps the classic lists.
    let dest = null;
    try { dest = window.CronExcuseDest && window.CronExcuseDest.current ? window.CronExcuseDest.current() : null; } catch { dest = null; }
    const baseRate = dest && typeof dest.rate === 'number' ? dest.rate : SUCCESS_RATE;
    const custom = dest && dest.id !== 'prod' && Array.isArray(dest.good) && Array.isArray(dest.bad) ? dest : null;
    btn.disabled = true;
    out.className = 'excuse wait';
    out.textContent = (dest && dest.wait) || 'Deploying… 🚀';
    setTimeout(() => {
      // Low coffee (set by coffee.js) makes success much less likely.
      // The moon (set by moon.js) bends the odds too.
      const moonK = Number(btn.dataset.moon);
      const lunar = Number.isFinite(moonK) && moonK > 0 ? moonK : 1;
      // Missed on-call pages (set by pager.js) halve the odds, per missed page.
      const pagerN = Number(btn.dataset.pager);
      const pagerK = Number.isFinite(pagerN) && pagerN > 0 ? Math.pow(0.5, Math.min(2, pagerN)) : 1;
      // Shop upgrades (set by shop.js) nudge the odds a little.
      const shopN = Number(btn.dataset.shop);
      const shopK = Number.isFinite(shopN) && shopN > 0 ? Math.min(1.5, shopN) : 1;
      const rate = Math.min(0.95, (btn.dataset.decaf === '1' ? baseRate * 0.4 : baseRate) * lunar * pagerK * shopK);
      // God Mode (set by god.js): the Konami code guarantees success.
      const god = btn.dataset.god === '1';
      const ok = god || (!catStomp && Math.random() < rate);
      stats.total++; ok ? stats.ok++ : stats.bad++;
      stats.last = ok ? 'ok' : 'bad';
      try { localStorage.setItem(KEY, JSON.stringify(stats)); } catch { /* private mode */ }
      out.className = 'excuse ' + (ok ? 'ok' : 'bad');
      const roll = Math.random();
      const ghost = btn.dataset.ghost === '1';
      const list = god ? GODLY : catStomp ? CAT : ghost ? (ok ? GHOST_GOOD : GHOST_BAD) : custom ? (ok ? custom.good : custom.bad) : ok ? GOOD : (roll < HAIKU_RATE ? HAIKU : roll < HAIKU_RATE + BARD_RATE ? BARD : BAD);
      const fromFuture = list === BAD && Math.random() < FUTURE_RATE / (1 - HAIKU_RATE - BARD_RATE);
      out.textContent = (fromFuture ? future() : pick(list)) + (stats.total > 5 ? ` (deploy #${stats.total})` : '');
      if (!ok) { document.body.classList.remove('shake'); void document.body.offsetWidth; document.body.classList.add('shake'); }
      showStats();
      btn.disabled = false;
      document.dispatchEvent(new CustomEvent('cronexcuse:deploy', { detail: { ok, total: stats.total, dest: dest ? dest.id : 'prod' } }));
    }, wait);
  });
  showStats();
})();
