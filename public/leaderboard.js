// Hall of Catastrophe: track your longest run of failed deploys and compare it on a shared leaderboard.
(() => {
  const KEY = 'cronexcuse.leaderboard';
  const TABLE = 'streaks';
  const TOP = 20;
  const stage = document.querySelector('.stage');
  const out = document.getElementById('excuse');
  if (!stage) return;

  let s = null;
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (v && typeof v === 'object') {
      s = {
        best: typeof v.best === 'number' && v.best >= 0 ? Math.floor(v.best) : 0,
        cur: typeof v.cur === 'number' && v.cur >= 0 ? Math.floor(v.cur) : 0,
        excuse: typeof v.excuse === 'string' ? v.excuse.slice(0, 200) : '',
      };
    }
  } catch { /* fresh */ }
  if (!s) {
    // Seed from the trophy shelf's current streak, if any.
    let cur = 0;
    try {
      const a = JSON.parse(localStorage.getItem('cronexcuse.achievements') || 'null');
      if (a && typeof a.failStreak === 'number' && a.failStreak > 0) cur = Math.floor(a.failStreak);
    } catch { /* none */ }
    s = { best: cur, cur, excuse: '' };
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode */ } };

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const box = el('section', 'lb');
  box.setAttribute('aria-label', 'Hall of Catastrophe leaderboard');
  const head = el('p', 'lb-head', '💀 Hall of Catastrophe');
  const sub = el('p', 'lb-sub', `The ${TOP} longest failure streaks of all time. Glory to the broken.`);
  const mine = el('p', 'lb-mine');
  const actions = el('div', 'lb-actions');
  const submit = el('button', 'lb-btn');
  submit.type = 'button';
  const refresh = el('button', 'lb-btn ghost', '🔄 Refresh');
  refresh.type = 'button';
  actions.append(submit, refresh);
  const msg = el('p', 'lb-msg');
  msg.setAttribute('role', 'status');
  const list = el('ol', 'lb-list');
  box.append(head, sub, mine, actions, msg, list);
  stage.append(box);

  const hasData = typeof window.FrankenData === 'object' && window.FrankenData;
  let me = null, busy = false, myRow = null;

  function say(text, err) { msg.textContent = text; msg.classList.toggle('err', !!err); }

  function renderMine() {
    mine.textContent = '';
    mine.append('Your worst streak: ', el('b', '', `${s.best} ${s.best === 1 ? 'outage' : 'outages'} in a row`),
      ` · current: ${s.cur}`);
    if (!hasData) { submit.disabled = true; submit.textContent = 'Leaderboard unavailable'; return; }
    if (!me) { submit.disabled = busy; submit.textContent = '🔑 Sign in to submit your streak'; return; }
    submit.disabled = busy || s.best < 1;
    submit.textContent = s.best < 1 ? 'Fail a deploy first' : `💀 Submit my streak (${s.best})`;
  }

  function renderList(rows) {
    list.textContent = '';
    if (!rows.length) {
      list.append(el('li', 'lb-empty', 'No catastrophes recorded yet. Be the first disaster.'));
      return;
    }
    rows.forEach((r, i) => {
      const li = el('li', 'lb-row');
      if (me && r.user && r.user.id === me.id) li.classList.add('me');
      const medal = i === 0 ? '🔥' : i === 1 ? '💥' : i === 2 ? '🧯' : String(i + 1);
      const rank = el('span', 'lb-rank', medal);
      rank.setAttribute('aria-label', `Rank ${i + 1}`);
      const who = el('div', 'lb-who');
      who.append(el('p', 'lb-name', (r.user && r.user.name) || 'Anonymous on-call'),
        el('p', 'lb-excuse', typeof r.excuse === 'string' ? r.excuse : ''));
      const score = el('span', 'lb-score', `${r.streak} 🔥`);
      score.setAttribute('aria-label', `${r.streak} failed deploys in a row`);
      li.append(rank, who, score);
      list.append(li);
    });
  }

  async function load() {
    if (!hasData) { say('The leaderboard could not load. Try again later.', true); return; }
    try {
      let rows = [], before;
      for (let p = 0; p < 5; p++) {
        const opts = { limit: 200, order: 'newest' };
        if (before) opts.before = before;
        const page = await FrankenData.list(TABLE, opts);
        rows = rows.concat(page);
        if (page.length < 200) break;
        before = page[page.length - 1].id;
      }
      const byUser = new Map();
      rows.forEach((r) => {
        if (!r || typeof r.streak !== 'number' || r.streak < 1) return;
        const k = r.user && r.user.id ? r.user.id : r.id;
        const prev = byUser.get(k);
        if (!prev || r.streak > prev.streak) byUser.set(k, r);
      });
      const top = [...byUser.values()]
        .sort((a, b) => b.streak - a.streak || (a.updated || 0) - (b.updated || 0))
        .slice(0, TOP);
      renderList(top);
      if (msg.classList.contains('err')) say('');
    } catch (e) {
      say('Could not load the leaderboard (fittingly, it failed). Try refresh.', true);
    }
  }

  async function findMine() {
    if (!me) { myRow = null; return; }
    try {
      const rows = await FrankenData.list(TABLE, { mine: true, limit: 1 });
      myRow = rows[0] || null;
    } catch { myRow = null; }
  }

  submit.addEventListener('click', async () => {
    if (busy || !hasData) return;
    if (!me) { FrankenData.signIn(); return; }
    if (s.best < 1) return;
    busy = true;
    renderMine();
    say('Filing your catastrophe with the authorities…');
    try {
      await findMine();
      const values = { streak: s.best, excuse: s.excuse || '' };
      if (myRow) {
        if (myRow.streak >= s.best) {
          say(`You are already on record with ${myRow.streak} in a row. Fail harder to climb.`);
        } else {
          await FrankenData.update(TABLE, myRow.id, values);
          say(`Updated! ${s.best} outages in a row, now immortalised. 💀`);
        }
      } else {
        await FrankenData.add(TABLE, values);
        say(`Submitted! ${s.best} outages in a row, now immortalised. 💀`);
      }
      await load();
    } catch (e) {
      if (e && e.status === 401) { me = null; say('Your session expired. Please sign in again.', true); }
      else if (e && e.status === 429) say('Too many submissions. Even disasters need a breather. Try in a minute.', true);
      else say('Submitting failed. The leaderboard is having an outage of its own. Try again.', true);
    } finally {
      busy = false;
      renderMine();
    }
  });

  refresh.addEventListener('click', () => { say('Refreshing…'); load().then(() => { if (!msg.classList.contains('err')) say(''); }); });

  // Registered before Corporate Mode, so we read the plain excuse.
  document.addEventListener('cronexcuse:deploy', (e) => {
    const ok = !!(e.detail && e.detail.ok);
    if (ok) s.cur = 0;
    else {
      s.cur++;
      if (s.cur > s.best) {
        s.best = s.cur;
        const t = out ? (out.textContent || '').replace(/\s*\(deploy #\d+\)\s*$/, '').trim() : '';
        s.excuse = t.slice(0, 200);
      }
    }
    save();
    renderMine();
  });

  renderMine();
  if (hasData) {
    FrankenData.me().then((u) => { me = u; renderMine(); return load(); })
      .catch(() => { renderMine(); load(); });
  } else {
    load();
  }
})();
