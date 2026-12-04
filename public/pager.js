// On-call pager: random fake incidents slide in. Acknowledge within 5 seconds,
// or the next deploy's success rate drops. Sets data-pager (missed pages) on the deploy button; game.js reads it.
(() => {
  const KEY = 'cronexcuse.pager';
  const ACK_MS = 5000;
  const MIN_GAP = 30000, MAX_GAP = 90000;
  const MAX_OWED = 2;
  const btn = document.getElementById('deploy');
  if (!btn) return;

  const INCIDENTS = [
    ['checkout-service', 'is on fire. Literally. Someone saw smoke.'],
    ['prod-db-01', 'reports 100% CPU. It is mining feelings.'],
    ['DNS', 'is down. You knew this day would come.'],
    ['the cron job', 'has run 4,000 times in the last minute.'],
    ['auth-service', 'is letting everyone in. Including the goat.'],
    ['the load balancer', 'is balancing nothing. Everything is on one server.'],
    ['disk /var/log', 'is 100% full of the word "why".'],
    ['payments-api', 'returns HTTP 418. It is now a teapot.'],
    ['the status page', 'says all systems operational. It is lying.'],
    ['the coffee machine', 'is unreachable. Severity raised to SEV-0.'],
    ['staging', 'is somehow serving production traffic. Again.'],
    ['the SSL certificate', 'expired 4 minutes ago. Nobody renewed it.'],
    ['the queue', 'has 9 million messages and they are all "retry".'],
    ['the intern\u2019s laptop', 'has been promoted to primary database.'],
  ];
  const ACKED = [
    '✅ Acknowledged. Congratulations, it is your problem now.',
    '✅ Acked. The fire is still burning, but officially.',
    '✅ Acknowledged in record time. Your manager is mildly impressed.',
    '✅ Acked. Incident downgraded to "someone is looking at it".',
  ];
  const MISSED = [
    '⏰ Page missed! Escalated to your manager. Next deploy is cursed.',
    '⏰ Too slow! The fire spread. Next deploy is cursed.',
    '⏰ Missed! The pager now holds a grudge. Next deploy is cursed.',
  ];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  let st = { on: true, owed: 0, acked: 0, missed: 0 };
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (v && typeof v === 'object') {
      if (typeof v.on === 'boolean') st.on = v.on;
      ['owed', 'acked', 'missed'].forEach((k) => { if (typeof v[k] === 'number' && v[k] >= 0) st[k] = Math.floor(v[k]); });
      st.owed = Math.min(MAX_OWED, st.owed);
    }
  } catch { /* fresh pager */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* private mode */ } };

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  // Pager popup
  const pager = el('section', 'pager');
  pager.hidden = true;
  pager.setAttribute('role', 'alert');
  pager.setAttribute('aria-label', 'On-call pager');
  const top = el('div', 'pager-top');
  const icon = el('span', 'pager-icon', '📟');
  icon.setAttribute('aria-hidden', 'true');
  const head = el('p', 'pager-head', 'PAGERDOOM · SEV-1');
  const timeLeft = el('span', 'pager-time');
  top.append(icon, head, timeLeft);
  const msg = el('p', 'pager-msg');
  const bar = el('div', 'pager-bar');
  bar.setAttribute('aria-hidden', 'true');
  const fill = el('i');
  bar.append(fill);
  const ack = el('button', 'pager-ack', 'Acknowledge');
  ack.type = 'button';
  pager.append(top, msg, bar, ack);
  document.body.append(pager);

  // Curse badge under the button
  const badge = el('p', 'pager-badge');
  badge.setAttribute('role', 'status');
  badge.hidden = true;
  btn.insertAdjacentElement('afterend', badge);

  function renderCurse() {
    if (st.owed > 0) {
      btn.dataset.pager = String(st.owed);
      badge.hidden = false;
      const k = Math.pow(0.5, st.owed);
      badge.textContent = `📟 ${st.owed === 1 ? 'Missed page' : st.owed + ' missed pages'}: next deploy success ×${k}`;
    } else {
      delete btn.dataset.pager;
      badge.hidden = true;
      badge.textContent = '';
    }
  }

  let schedTimer = 0, ackTimer = 0, tick = 0, hideTimer = 0, deadline = 0, active = false, armed = false;

  function hide(delay) {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      pager.classList.remove('show');
      hideTimer = setTimeout(() => { pager.hidden = true; pager.classList.remove('acked', 'missed'); }, 300);
    }, delay);
  }

  function schedule(ms) {
    clearTimeout(schedTimer);
    if (!st.on || !armed) return;
    schedTimer = setTimeout(fire, ms != null ? ms : MIN_GAP + Math.random() * (MAX_GAP - MIN_GAP));
  }

  function fire() {
    if (!st.on || active) return;
    if (document.hidden || btn.disabled) { schedule(4000); return; }
    const [what, why] = pick(INCIDENTS);
    active = true;
    clearTimeout(hideTimer);
    pager.classList.remove('acked', 'missed', 'show');
    msg.textContent = `🔥 ${what} ${why}`;
    ack.disabled = false;
    ack.textContent = 'Acknowledge';
    pager.hidden = false;
    void pager.offsetWidth;
    pager.classList.add('show');
    try { if (navigator.vibrate) navigator.vibrate([120, 60, 120]); } catch { /* no buzz */ }
    deadline = Date.now() + ACK_MS;
    const update = () => {
      const left = Math.max(0, deadline - Date.now());
      fill.style.width = (left / ACK_MS * 100).toFixed(1) + '%';
      timeLeft.textContent = Math.ceil(left / 1000) + 's';
    };
    update();
    tick = setInterval(update, 100);
    ackTimer = setTimeout(miss, ACK_MS);
  }

  function settle() {
    active = false;
    clearInterval(tick);
    clearTimeout(ackTimer);
    ack.disabled = true;
    timeLeft.textContent = '';
  }

  function miss() {
    if (!active) return;
    settle();
    st.missed++;
    st.owed = Math.min(MAX_OWED, st.owed + 1);
    save();
    renderCurse();
    fill.style.width = '0%';
    msg.textContent = pick(MISSED);
    ack.textContent = 'Missed';
    pager.classList.add('missed');
    hide(2600);
    schedule();
  }

  ack.addEventListener('click', () => {
    if (!active) return;
    settle();
    st.acked++;
    save();
    msg.textContent = pick(ACKED);
    ack.textContent = 'Acknowledged ✓';
    pager.classList.add('acked');
    hide(1800);
    schedule();
  });

  // The curse is spent on the next deploy.
  document.addEventListener('cronexcuse:deploy', () => {
    if (!armed) { armed = true; schedule(); }
    if (st.owed > 0) { st.owed = 0; save(); renderCurse(); }
  });

  // Toggle
  const toggle = el('button', 'pager-toggle');
  toggle.type = 'button';
  function label() {
    toggle.setAttribute('aria-pressed', st.on ? 'true' : 'false');
    toggle.textContent = st.on ? '📟 Pager on' : '📟 Pager off';
    toggle.setAttribute('aria-label', st.on ? 'On-call pager is on. Tap to go off call.' : 'On-call pager is off. Tap to go on call.');
  }
  toggle.addEventListener('click', () => {
    st.on = !st.on;
    save();
    label();
    if (st.on) schedule();
    else {
      clearTimeout(schedTimer);
      if (active) { settle(); hide(0); }
    }
  });
  label();
  const stage = document.querySelector('.stage') || document.body;
  const after = stage.querySelector('.corp-toggle') || stage.querySelector('.sound-toggle') || stage.querySelector('.cd-toggle');
  if (after) after.insertAdjacentElement('afterend', toggle);
  else stage.insertBefore(toggle, stage.firstChild);

  renderCurse();
})();
