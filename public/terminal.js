// Fake terminal: while a deploy is running, silly log lines scroll by.
(() => {
  const btn = document.getElementById('deploy');
  const out = document.getElementById('excuse');
  if (!btn || !out) return;
  const MAX_LINES = 60;
  const STEP = 140; // ms between log lines

  const LINES = [
    'Reticulating splines…',
    'Bribing the load balancer…',
    'Asking the database nicely…',
    'Convincing the cache it is not stale…',
    'Untangling spaghetti code…',
    'Feeding the hamsters that power the servers…',
    'Negotiating with the firewall…',
    'Waking up the cron job (it is grumpy)…',
    'Checking if DNS has propagated… no. Checking again…',
    'Compiling excuses in advance…',
    'Downloading more RAM…',
    'Polishing the YAML indentation…',
    'Sacrificing a rubber duck to the CI gods…',
    'Re-running flaky tests until they pass…',
    'Skipping tests (nobody will notice)…',
    'Telling the intern not to touch anything…',
    'Warming up the rollback button…',
    'Counting to infinity… almost there…',
    'Distracting the goat with hay…',
    'Hiding the logs from the auditors…',
    'Rotating secrets (spinning them in a circle)…',
    'Spinning up 400 microservices for one button…',
    'Applying duct tape to the pipeline…',
    'Pinging Kevin… Kevin is not responding…',
    'Invalidating everything, just to be safe…',
    'Consulting the deploy horoscope…',
    'Promising the database a long weekend…',
    'Turning it off and on again…',
    'Docker containers containing other containers…',
    'Merging to main with eyes closed…',
  ];
  const WARNINGS = [
    'WARN: it works on my machine',
    'WARN: 3,281 deprecated dependencies, ignoring',
    'WARN: it is Friday',
    'WARN: coffee level critical',
    'WARN: the cat is near the keyboard',
  ];
  const OK_END = ['✔ DEPLOY OK. Nobody touch anything.', '✔ DEPLOY OK. Exit code 0 (suspicious).', '✔ DEPLOY OK. Somehow.'];
  const BAD_END = ['✖ FATAL: prod is on fire. Exit code 🔥', '✖ FATAL: segmentation fault (core dumped on the floor)', '✖ FATAL: everything is fine (it is not)'];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const shuffle = (list) => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // Build the terminal with DOM APIs
  const box = document.createElement('section');
  box.className = 'term';
  box.hidden = true;
  box.setAttribute('aria-label', 'Deploy log');
  const bar = document.createElement('div');
  bar.className = 'term-bar';
  bar.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 3; i++) { const d = document.createElement('span'); d.className = 'term-dot'; bar.append(d); }
  const title = document.createElement('span');
  title.className = 'term-title';
  title.textContent = 'deploy@prod: ~';
  bar.append(title);
  const body = document.createElement('ol');
  body.className = 'term-body';
  body.setAttribute('role', 'log');
  body.setAttribute('aria-live', 'off');
  body.tabIndex = 0;
  box.append(bar, body);
  out.parentNode.insertBefore(box, out);

  const cursor = document.createElement('span');
  cursor.className = 'term-cursor';
  cursor.setAttribute('aria-hidden', 'true');

  function line(text, cls, prompt) {
    const li = document.createElement('li');
    li.className = 'new';
    if (prompt) {
      const p = document.createElement('span');
      p.className = 'term-prompt';
      p.textContent = '$ ';
      li.append(p);
    }
    const t = document.createElement('span');
    if (cls) t.className = cls;
    t.textContent = text;
    li.append(t);
    body.append(li);
    while (body.children.length > MAX_LINES) body.firstElementChild.remove();
    li.append(cursor);
    body.scrollTop = body.scrollHeight;
  }

  const stamp = () => {
    const d = new Date();
    return `[${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}]`;
  };

  let timer = 0, queue = [], running = false;

  function stop() { clearInterval(timer); timer = 0; running = false; }

  function start(n) {
    stop();
    running = true;
    queue = shuffle(LINES);
    box.hidden = false;
    if (body.children.length) line('', 'term-dim');
    line(`git push prod main --force   # deploy #${n}`, '', true);
    timer = setInterval(() => {
      if (!queue.length) queue = shuffle(LINES);
      if (Math.random() < 0.15) line(`${stamp()} ${pick(WARNINGS)}`, 'term-warn');
      else line(`${stamp()} ${queue.shift()}`, '');
    }, STEP);
  }

  // Bubble phase on document: game.js has already disabled the button when a deploy began.
  document.addEventListener('click', (e) => {
    if (!(e.target instanceof Element) || !e.target.closest('#deploy')) return;
    if (!btn.disabled || running) return;
    let total = 0;
    try { const s = JSON.parse(localStorage.getItem('cronexcuse.stats') || '{}'); if (typeof s.total === 'number') total = s.total; } catch { /* ignore */ }
    start(total + 1);
  });

  document.addEventListener('cronexcuse:deploy', (e) => {
    if (!running) return;
    stop();
    const ok = !!(e.detail && e.detail.ok);
    line(`${stamp()} ${pick(ok ? OK_END : BAD_END)}`, ok ? 'term-ok' : 'term-bad');
  });
})();
