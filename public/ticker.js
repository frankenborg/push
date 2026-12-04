// CRONEXCUSE Inc. (CRNX): a fake stock ticker that crashes on failed deploys and creeps up on success.
(() => {
  const KEY = 'cronexcuse.ticker';
  const START = 100;
  let state = { price: START, prev: START, ath: START, last: null };
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && typeof s.price === 'number' && s.price > 0) {
      state.price = s.price;
      state.prev = typeof s.prev === 'number' && s.prev > 0 ? s.prev : s.price;
      state.ath = typeof s.ath === 'number' ? Math.max(s.ath, s.price) : s.price;
      state.last = typeof s.last === 'boolean' ? s.last : null;
    }
  } catch { /* IPO day */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ } };
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  const NEWS_IDLE = [
    'Analysts rate CRNX "hold your breath"',
    'CRONEXCUSE Inc. pre-market: waiting for someone to press the button',
    'Investors nervous ahead of Friday 16:59 deploy window',
  ];
  const NEWS_DOWN = [
    'CRNX plunges as DNS blamed for everything again',
    'Shareholders demand to know who pressed the button',
    'CRNX trading halted while the intern looks for the cloud',
    'Board replaces CTO with a goat; analysts call it an upgrade',
    'CRNX falls after cron job declares independence',
    'Short sellers send thank-you card to on-call team',
    'Quarterly report postponed: the server room is on fire',
  ];
  const NEWS_UP = [
    'CRNX edges up as deploy somehow works',
    'Analysts baffled by successful release, suspect tests were skipped',
    'CRNX rallies on rumours of a passing build',
    'Investors cautiously optimistic, prepare rollback just in case',
    'CRNX up slightly; experts warn it will not last',
  ];
  const NEWS_PENNY = 'CRNX now a penny stock. Office plants being sold for parts';
  const EXTRAS = [
    ['DNS', '▼ always', 'ticker-down'],
    ['COFFEE', '▲ +12.0%', 'ticker-up'],
    ['FRIDAY', '▼ -99.9%', 'ticker-down'],
    ['GOAT', '▲ +0.5 hay', 'ticker-up'],
    ['YAML', '▼ indentation risk', 'ticker-down'],
  ];

  let headline = state.last === null ? pick(NEWS_IDLE) : pick(state.last ? NEWS_UP : NEWS_DOWN);

  // Build the ticker with DOM APIs
  const bar = document.createElement('div');
  bar.className = 'ticker';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'CRONEXCUSE Inc. stock ticker');
  const track = document.createElement('div');
  track.className = 'ticker-track';
  bar.append(track);

  const refs = [];
  function item(sym, valueEl) {
    const w = document.createElement('span');
    w.className = 'ticker-item';
    const s = document.createElement('span');
    s.className = 'ticker-sym';
    s.textContent = sym;
    w.append(s, valueEl);
    return w;
  }
  function span(cls, text) {
    const e = document.createElement('span');
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function buildGroup(hidden) {
    const g = document.createElement('div');
    g.className = 'ticker-group';
    if (hidden) g.setAttribute('aria-hidden', 'true');
    const r = { price: span('ticker-price'), change: span(''), ath: span('ticker-flat'), news: span('ticker-news') };
    const main = item('CRONEXCUSE Inc. (CRNX)', r.price);
    main.append(r.change);
    g.append(main, item('ATH', r.ath), r.news);
    EXTRAS.forEach(([sym, val, cls]) => g.append(item(sym, span(cls, val))));
    refs.push(r);
    return g;
  }
  track.append(buildGroup(false), buildGroup(true));
  document.body.prepend(bar);

  const money = (n) => '$' + (n < 1 ? n.toFixed(3) : n.toFixed(2));

  function render() {
    const pct = state.prev ? ((state.price - state.prev) / state.prev) * 100 : 0;
    const dir = pct > 0.005 ? 'up' : pct < -0.005 ? 'down' : 'flat';
    const arrow = dir === 'up' ? '▲ +' : dir === 'down' ? '▼ ' : '■ ';
    refs.forEach((r) => {
      r.price.textContent = money(state.price);
      r.change.className = 'ticker-' + dir;
      r.change.textContent = arrow + pct.toFixed(1) + '%';
      r.ath.textContent = money(state.ath);
      r.news.textContent = state.price < 1 ? NEWS_PENNY : headline;
    });
    // Keep a steady reading speed whatever the content width.
    requestAnimationFrame(() => {
      const w = track.scrollWidth / 2;
      if (w > 0) track.style.setProperty('--ticker-dur', Math.max(20, Math.round(w / 60)) + 's');
    });
  }

  let flashTimer = 0;
  function flash(cls) {
    bar.classList.remove('crash', 'rally');
    void bar.offsetWidth;
    bar.classList.add(cls);
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => bar.classList.remove('crash', 'rally'), 900);
  }

  document.addEventListener('cronexcuse:deploy', (e) => {
    const ok = !!(e.detail && e.detail.ok);
    state.prev = state.price;
    const factor = ok ? 1 + (0.01 + Math.random() * 0.03) : 1 - (0.08 + Math.random() * 0.17);
    state.price = Math.max(0.001, Math.round(state.price * factor * 1000) / 1000);
    state.ath = Math.max(state.ath, state.price);
    state.last = ok;
    headline = pick(ok ? NEWS_UP : NEWS_DOWN);
    save();
    render();
    flash(ok ? 'rally' : 'crash');
  });

  render();
})();
