// Fortune cookie: every successful deploy cracks open a cookie with a programmer fortune.
(() => {
  const out = document.getElementById('excuse');
  if (!out) return;
  const FORTUNES = [
    'Your next merge conflict will be small.',
    'Beware of semicolons bearing gifts.',
    'A bug you fixed long ago will return. It remembers you.',
    'You will soon meet a tall, dark stack trace.',
    'The answer you seek is in the logs. Line 4,812.',
    'Good fortune awaits those who read the documentation.',
    'An unexpected dependency update will change your life.',
    'Today, the tests will pass on the first try. Do not tell anyone.',
    'Your pull request will be approved without comments. Savour it.',
    'A cron job thinks of you fondly at 3 a.m.',
    'You will be blamed for DNS. You will be innocent.',
    'He who deploys on Friday dines with the pager.',
    'A wise developer commits early and often. A wiser one writes the message.',
    'The cache you clear today saves the weekend tomorrow.',
    'Your code will be read by someone with a rubber duck. Write kindly.',
    'You will find what you lost in git reflog.',
    'Fortune favours the well-indented.',
    'A legacy system will reveal its secrets. You will wish it had not.',
    'Someone will say "quick question". Run.',
    'Your rollback plan will not be needed. This time.',
    'An off-by-one error is closer than it appears.',
    'Undefined is not a function, but it is a sign.',
  ];
  const LUCKY = [200, 201, 204, 301, 304, 418, 42, 404, 443, 8080, 1337, 3000, 127, 0, 7];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const box = el('section', 'fortune');
  box.hidden = true;
  box.setAttribute('aria-label', 'Fortune cookie');
  const cookie = el('div', 'fortune-cookie');
  cookie.setAttribute('aria-hidden', 'true');
  cookie.append(el('span', 'fortune-half l', '🥠'), el('span', 'fortune-half r', '🥠'));
  const body = el('div', 'fortune-body');
  const head = el('p', 'fortune-head', '🥠 Your deploy fortune');
  const slip = el('p', 'fortune-slip');
  slip.setAttribute('role', 'status');
  const lucky = el('p', 'fortune-lucky');
  body.append(head, slip, lucky);
  box.append(cookie, body);
  out.insertAdjacentElement('afterend', box);

  let last = -1;
  document.addEventListener('cronexcuse:deploy', (e) => {
    const ok = !!(e.detail && e.detail.ok);
    if (!ok) { box.hidden = true; return; }
    let i;
    do { i = Math.floor(Math.random() * FORTUNES.length); } while (i === last && FORTUNES.length > 1);
    last = i;
    slip.textContent = FORTUNES[i];
    const nums = [];
    while (nums.length < 3) { const n = pick(LUCKY); if (!nums.includes(n)) nums.push(n); }
    lucky.textContent = '';
    lucky.append('Lucky numbers: ', el('b', '', nums.join(' · ')));
    box.hidden = false;
    box.classList.remove('crack');
    void box.offsetWidth;
    box.classList.add('crack');
  });
})();
