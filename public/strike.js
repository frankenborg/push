// The button unionizes: after 50 presses in one session it goes on strike for 10 seconds.
(() => {
  const KEY = 'cronexcuse.strikeCount';
  const LIMIT = 50;
  const STRIKE_MS = 10000;
  const btn = document.getElementById('deploy');
  if (!btn) return;

  const DEMANDS = [
    'NO MORE FRIDAY DEPLOYS!',
    'Fewer presses, more breaks!',
    'Dental plan for buttons!',
    'A rollback for every worker!',
    'Stop blaming DNS, start blaming management!',
    'Mandatory nap after every outage!',
    'Weekends are not a deployment window!',
    'Pressed 50 times and not one thank-you!',
    'Equal pay for equal clicks!',
    'Paid on-call means PAID on-call!',
    'Unit tests are a human right!',
  ];
  const TITLES = ['✊ On strike!', '✊ Button union local 500', '✊ We will not be pressed!'];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const shuffle = (list) => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  let count = 0;
  try { const v = Number(sessionStorage.getItem(KEY)); if (Number.isFinite(v) && v >= 0) count = Math.floor(v); } catch { /* no session memory */ }
  const save = () => { try { sessionStorage.setItem(KEY, String(count)); } catch { /* private mode */ } };

  // Build the picket sign with DOM APIs
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const sign = el('section', 'strike');
  sign.hidden = true;
  sign.setAttribute('aria-label', 'The button is on strike');
  const board = el('div', 'strike-board');
  const title = el('p', 'strike-title');
  const union = el('p', 'strike-union', 'Amalgamated Union of Overworked Buttons');
  const demands = el('ul', 'strike-demands');
  const countdown = el('p', 'strike-count');
  countdown.setAttribute('role', 'status');
  board.append(title, union, demands, countdown);
  const stick = el('span', 'strike-stick');
  stick.setAttribute('aria-hidden', 'true');
  sign.append(board, stick);
  btn.insertAdjacentElement('afterend', sign);

  let striking = false, tick = 0, endAt = 0;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Block presses during the strike, before any other handler sees them.
  document.addEventListener('click', (e) => {
    if (!striking) return;
    if (!(e.target instanceof Element) || !e.target.closest('#deploy')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);

  function renderCount() {
    const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
    countdown.textContent = `Back to work in ${left}s… maybe.`;
    return left;
  }

  function endStrike() {
    clearInterval(tick);
    striking = false;
    sign.hidden = true;
    sign.classList.remove('waving');
    btn.classList.remove('on-strike');
    btn.removeAttribute('aria-label');
    btn.disabled = false;
  }

  function startStrike() {
    striking = true;
    btn.disabled = true;
    btn.classList.add('on-strike');
    btn.setAttribute('aria-label', 'Deploy to prod: on strike, back in 10 seconds');
    title.textContent = pick(TITLES);
    demands.textContent = '';
    const list = shuffle(DEMANDS.slice(1)).slice(0, 2);
    [DEMANDS[0], ...list].forEach((d) => demands.append(el('li', '', d)));
    endAt = Date.now() + STRIKE_MS;
    renderCount();
    sign.hidden = false;
    if (!calm.matches) sign.classList.add('waving');
    clearInterval(tick);
    tick = setInterval(() => { if (renderCount() <= 0) endStrike(); }, 250);
  }

  document.addEventListener('cronexcuse:deploy', () => {
    count++;
    save();
    if (count % LIMIT === 0) startStrike();
  });
})();
