// Deploy destinations: Prod, Staging, Grandma's Laptop, Mars.
// Each has its own success rate and excuses. game.js reads window.CronExcuseDest.current() on every press.
(() => {
  const KEY = 'cronexcuse.destination';
  const DESTS = [
    { id: 'prod', icon: '🏭', name: 'Prod', rate: 0.3, wait: 'Deploying… 🚀',
      blurb: 'The classic. Everyone is watching.' },
    { id: 'staging', icon: '🧪', name: 'Staging', rate: 0.6, wait: 'Deploying to staging… 🧪',
      blurb: 'Safer. Nobody looks at it. Not even you.',
      good: [
        '✅ Staging is green. Prod will still explode, but later.',
        '✅ Deployed to staging. It works perfectly, which proves nothing.',
        '✅ Staging accepted the deploy. Staging accepts everything.',
        '✅ Shipped to staging. The only user is a QA bot named Gary.',
      ],
      bad: [
        '🧪 Staging is down. Nobody noticed for three weeks.',
        '🧪 Staging has been secretly serving prod traffic since March.',
        '🧪 Staging data is from 2017. The test user is now 9 years old.',
        '🧪 Someone deployed their personal branch to staging and left for vacation.',
        '🧪 Staging ran out of disk. It is full of screenshots of staging.',
        '🧪 Staging and prod share one database. Surprise!',
        '🧪 The staging certificate expired in a previous decade.',
      ] },
    { id: 'grandma', icon: '👵', name: "Grandma's Laptop", rate: 0.15, wait: 'Deploying to Grandma\u2019s laptop… 👵',
      blurb: 'Windows Vista. 47 toolbars. Unbeatable.',
      good: [
        '✅ Grandma\u2019s laptop booted it! She says it is "very nice, dear".',
        '✅ Deployed! Grandma printed the app and stuck it on the fridge.',
        '✅ It works on Grandma\u2019s machine. Grandma\u2019s machine is now prod.',
        '✅ Success. Grandma sends cookies and asks when you are visiting.',
      ],
      bad: [
        '👵 Grandma closed the terminal because "it looked like a virus".',
        '👵 Install blocked by 14 browser toolbars and a weather widget.',
        '👵 Grandma unplugged the laptop to charge her phone.',
        '👵 The laptop is still installing updates from 2011. 3% complete.',
        '👵 Grandma accidentally replied-all to the deploy logs.',
        '👵 Antivirus quarantined the app, your SSH key and the cat photos.',
        '👵 Grandma typed the password into the search bar. Again.',
        '👵 Deploy failed: the laptop is under a cup of tea.',
      ] },
    { id: 'mars', icon: '🪐', name: 'Mars', rate: 0.05, wait: 'Deploying to Mars… 🛰️ (ETA 14 light-minutes)',
      blurb: 'Latency: 20 minutes. On-call: a rover.',
      good: [
        '✅ Deployed to Mars! The rover did a little dance. First uptime on another planet.',
        '✅ Mars is green. Well, red. But working.',
        '✅ Shipped across 225 million km with zero downtime. NASA is calling.',
        '✅ Martian prod accepted the deploy. A small step for a dev, a giant leap for CI.',
      ],
      bad: [
        '🪐 Packet arrived 20 minutes late. TCP gave up after 30 seconds.',
        '🪐 A dust storm covered the solar panels. Prod is napping until spring.',
        '🪐 Timezone error: nobody configured Mars Coordinated Time.',
        '🪐 The rover rejected the deploy. It is on strike for better wheels.',
        '🪐 Metric vs imperial mismatch. It has happened before.',
        '🪐 DNS. Even on Mars, it is always DNS.',
        '🪐 Deploy landed in a crater. Region not found: mars-south-1.',
        '🪐 The rollback is still in transit. It will arrive in 2031.',
      ] },
  ];

  let cur = 'prod';
  try {
    const v = localStorage.getItem(KEY);
    if (v && DESTS.some((d) => d.id === v)) cur = v;
  } catch { /* private mode */ }
  const find = (id) => DESTS.find((d) => d.id === id) || DESTS[0];

  window.CronExcuseDest = { current: () => find(cur) };

  const btn = document.getElementById('deploy');
  if (!btn) return;
  btn.dataset.dest = cur;

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const box = el('section', 'dest');
  box.setAttribute('aria-label', 'Deploy destination');
  const head = el('p', 'dest-head', '🛰️ Destination');
  const row = el('div', 'dest-row');
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', 'Choose where to deploy');
  const info = el('p', 'dest-info');
  info.setAttribute('aria-live', 'polite');
  const chips = {};
  DESTS.forEach((d) => {
    const b = el('button', 'dest-chip');
    b.type = 'button';
    const i = el('span', 'dest-icon', d.icon);
    i.setAttribute('aria-hidden', 'true');
    b.append(i, el('span', 'dest-name', d.name));
    b.addEventListener('click', () => {
      cur = d.id;
      try { localStorage.setItem(KEY, cur); } catch { /* private mode */ }
      render();
    });
    chips[d.id] = b;
    row.append(b);
  });
  box.append(head, row, info);
  btn.parentNode.insertBefore(box, btn);

  function render() {
    const d = find(cur);
    btn.dataset.dest = d.id;
    DESTS.forEach((x) => chips[x.id].setAttribute('aria-pressed', x.id === d.id ? 'true' : 'false'));
    info.textContent = `${d.icon} ${d.name}: ${Math.round(d.rate * 100)}% base success. ${d.blurb}`;
  }
  render();
})();
