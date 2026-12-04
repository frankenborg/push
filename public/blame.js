// Blame wheel: after a failed deploy, spin to find out who is responsible.
(() => {
  const KEY = 'cronexcuse.blame';
  const CULPRITS = [
    ['🧑‍🎓', 'Intern', 'The intern', 'They were told to "clean up the servers". They did.'],
    ['🌐', 'DNS', 'DNS', 'It is always DNS. The wheel merely confirms it.'],
    ['☄️', 'Cosmic ray', 'A cosmic ray', 'One bit flipped. That bit was production.'],
    ['🪐', 'Mercury', 'Mercury in retrograde', 'Astrologically, the rollback was inevitable.'],
    ['🧔', 'Kevin', 'Kevin', 'Nobody knows what Kevin did. Kevin does not know either.'],
    ['🐈', 'Cat', 'The cat on the keyboard', 'Commit message: "gggggggggggg". Approved and merged.'],
    ['⏰', 'Cron', 'A rogue cron job', 'Scheduled for 3 a.m. Runs whenever it feels like it.'],
    ['🪞', 'You', 'You', 'The wheel has spoken. The call is coming from inside the house.'],
  ];
  const COLORS = ['#FF7369', '#FFB06D', '#ff9a85', '#ffd29a'];
  const SEG = 360 / CULPRITS.length;
  const stats = document.querySelector('.stats');
  if (!stats) return;

  let tally = {};
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && s.tally && typeof s.tally === 'object') tally = s.tally;
  } catch { /* nobody blamed yet */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ tally })); } catch { /* private mode */ } };

  // Build the wheel with DOM APIs
  const box = document.createElement('section');
  box.className = 'blame';
  box.setAttribute('aria-label', 'Blame wheel');
  const head = document.createElement('p');
  head.className = 'blame-head';
  head.textContent = '🎡 Wheel of blame';
  const wrap = document.createElement('div');
  wrap.className = 'blame-wrap';
  const pointer = document.createElement('span');
  pointer.className = 'blame-pointer';
  pointer.setAttribute('aria-hidden', 'true');
  const wheel = document.createElement('div');
  wheel.className = 'blame-wheel';
  wheel.setAttribute('aria-hidden', 'true');
  const stops = CULPRITS.map((_, i) => `${COLORS[i % COLORS.length]} ${i * SEG}deg ${(i + 1) * SEG}deg`).join(', ');
  wheel.style.background = `conic-gradient(from 0deg, ${stops})`;
  CULPRITS.forEach(([emoji, short], i) => {
    const l = document.createElement('span');
    l.className = 'blame-label';
    l.style.transform = `rotate(${i * SEG + SEG / 2}deg)`;
    const e = document.createElement('b');
    e.textContent = emoji;
    const t = document.createElement('span');
    t.textContent = short;
    l.append(e, t);
    wheel.append(l);
  });
  const hub = document.createElement('span');
  hub.className = 'blame-hub';
  hub.setAttribute('aria-hidden', 'true');
  hub.textContent = '🔥';
  wrap.append(pointer, wheel, hub);
  const spin = document.createElement('button');
  spin.type = 'button';
  spin.className = 'blame-spin';
  spin.textContent = 'Spin the blame wheel';
  const result = document.createElement('p');
  result.className = 'blame-result';
  result.setAttribute('role', 'status');
  const tallyLine = document.createElement('p');
  tallyLine.className = 'blame-tally';
  box.append(head, wrap, spin, result, tallyLine);
  stats.insertAdjacentElement('afterend', box);

  let armed = false, spinning = false, rot = 0;

  function setResult(text, who) {
    result.textContent = '';
    if (who) {
      const s = document.createElement('strong');
      s.textContent = who;
      result.append('Root cause: ', s, '. ' + text);
    } else result.textContent = text;
  }

  function renderTally() {
    let best = null, n = 0;
    CULPRITS.forEach(([, , name]) => {
      const c = typeof tally[name] === 'number' ? tally[name] : 0;
      if (c > n) { n = c; best = name; }
    });
    tallyLine.textContent = best ? `Most blamed: ${best} (${n}×)` : '';
  }

  function refresh() {
    spin.disabled = !armed || spinning;
    spin.setAttribute('aria-label', armed ? 'Spin the blame wheel to find who caused the outage' : 'Blame wheel: fail a deploy first');
  }

  spin.addEventListener('click', () => {
    if (!armed || spinning) return;
    spinning = true;
    armed = false;
    refresh();
    setResult('The wheel is deliberating… 🎡');
    const i = Math.floor(Math.random() * CULPRITS.length);
    const jitter = (Math.random() - 0.5) * SEG * 0.7;
    const want = ((360 - (i * SEG + SEG / 2 + jitter)) % 360 + 360) % 360;
    const cur = ((rot % 360) + 360) % 360;
    rot += 360 * 5 + ((want - cur + 360) % 360);
    wheel.style.transform = `rotate(${rot}deg)`;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => {
      const [emoji, , name, quip] = CULPRITS[i];
      tally[name] = (typeof tally[name] === 'number' ? tally[name] : 0) + 1;
      save();
      setResult(`${quip} ${emoji}`, name);
      renderTally();
      spinning = false;
      refresh();
    }, calm ? 300 : 3700);
  });

  document.addEventListener('cronexcuse:deploy', (e) => {
    const ok = !!(e.detail && e.detail.ok);
    if (spinning) { if (!ok) armed = true; refresh(); return; }
    armed = !ok;
    setResult(ok ? 'Nothing to blame. Yet. 😇' : 'An outage! Someone must be blamed. Spin the wheel.');
    refresh();
  });

  setResult('Fail a deploy, then spin to find the culprit.');
  renderTally();
  refresh();
})();
