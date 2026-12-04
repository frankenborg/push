// Excuse voting: thumbs-up your favourite excuses. Tally stays in this browser.
// Loaded before corporate.js, so it records the plain excuse text.
(() => {
  const KEY = 'cronexcuse.votes';
  const MAX_ENTRIES = 300;
  const out = document.getElementById('excuse');
  const stats = document.querySelector('.stats');
  if (!out || !stats) return;

  let tally = {}, lastAt = {};
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && typeof s === 'object') {
      if (s.tally && typeof s.tally === 'object') {
        Object.keys(s.tally).forEach((k) => {
          const n = s.tally[k];
          if (typeof n === 'number' && n > 0) tally[k.slice(0, 200)] = Math.floor(n);
        });
      }
      if (s.lastAt && typeof s.lastAt === 'object') {
        Object.keys(s.lastAt).forEach((k) => { if (typeof s.lastAt[k] === 'number') lastAt[k] = s.lastAt[k]; });
      }
    }
  } catch { /* no votes yet */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ tally, lastAt })); } catch { /* private mode */ } };

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  // Vote button under the result
  const row = el('div', 'vote-row');
  row.hidden = true;
  const btn = el('button', 'vote-btn');
  btn.type = 'button';
  const count = el('span', 'vote-count');
  row.append(btn, count);
  out.insertAdjacentElement('afterend', row);

  // Favourite card in the stats area
  const fav = el('section', 'fav');
  fav.setAttribute('aria-label', 'Your favourite excuse');
  const favHead = el('p', 'fav-head', '👍 Your favourite excuse');
  const favText = el('p', 'fav-text');
  const favMeta = el('p', 'fav-meta');
  fav.append(favHead, favText, favMeta);
  stats.insertAdjacentElement('afterend', fav);

  let current = '', voted = false;

  function renderFav() {
    let best = '', n = 0, at = 0, total = 0;
    Object.keys(tally).forEach((k) => {
      const c = tally[k];
      total += c;
      const t = lastAt[k] || 0;
      if (c > n || (c === n && t > at)) { best = k; n = c; at = t; }
    });
    if (!best) {
      favText.textContent = 'No votes yet. Thumbs-up an excuse you love.';
      favText.classList.add('empty');
      favMeta.textContent = '';
      return;
    }
    favText.textContent = best;
    favText.classList.remove('empty');
    favMeta.textContent = `${n} ${n === 1 ? 'vote' : 'votes'} · ${total} ${total === 1 ? 'vote' : 'votes'} cast in total`;
  }

  function renderBtn() {
    btn.setAttribute('aria-pressed', voted ? 'true' : 'false');
    btn.textContent = voted ? '👍 Voted!' : '👍 Great excuse';
    btn.setAttribute('aria-label', voted ? 'You voted for this excuse' : 'Thumbs-up this excuse');
    const c = tally[current] || 0;
    count.textContent = c ? `You liked this one ${c}×` : '';
  }

  function prune() {
    const keys = Object.keys(tally);
    if (keys.length <= MAX_ENTRIES) return;
    keys.sort((a, b) => (tally[a] - tally[b]) || ((lastAt[a] || 0) - (lastAt[b] || 0)))
      .slice(0, keys.length - MAX_ENTRIES)
      .forEach((k) => { delete tally[k]; delete lastAt[k]; });
  }

  btn.addEventListener('click', () => {
    if (voted || !current) return;
    voted = true;
    tally[current] = (tally[current] || 0) + 1;
    lastAt[current] = Date.now();
    prune();
    save();
    renderBtn();
    renderFav();
    btn.classList.remove('pop');
    void btn.offsetWidth;
    btn.classList.add('pop');
  });

  document.addEventListener('cronexcuse:deploy', () => {
    const t = (out.textContent || '').replace(/\s*\(deploy #\d+\)\s*$/, '').trim().slice(0, 200);
    if (!t) { row.hidden = true; current = ''; return; }
    current = t;
    voted = false;
    row.hidden = false;
    renderBtn();
  });

  renderFav();
})();
