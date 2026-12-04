// Prod weather forecast: a tiny widget above the button, driven by recent deploy results.
(() => {
  const KEY = 'cronexcuse.forecast';
  const WINDOW = 10;
  const btn = document.getElementById('deploy');
  if (!btn) return;

  let recent = [];
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && Array.isArray(s.recent)) recent = s.recent.filter((v) => typeof v === 'boolean').slice(-WINDOW);
  } catch { /* clear skies */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ recent })); } catch { /* private mode */ } };
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  const TIERS = [
    { max: 20, icon: '☀️', sky: 'Clear skies', things: ['a successful deploy', 'smooth rollouts', 'green dashboards'],
      details: ['high pressure of overconfidence building', 'UV index: blinding optimism', 'a light breeze of passing tests', 'perfect conditions to break something'] },
    { max: 40, icon: '🌤️', sky: 'Mostly sunny', things: ['minor hiccups', 'flaky tests', 'a 502 or two'],
      details: ['scattered warnings in the logs', 'patchy caching around lunchtime', 'a few clouds of tech debt on the horizon', 'mild gusts of "works on my machine"'] },
    { max: 60, icon: '⛅', sky: 'Partly cloudy', things: ['timeouts', 'memory leaks', 'rollbacks'],
      details: ['light DNS showers in the afternoon', 'fog over the load balancer', 'intermittent cron drizzle after midnight', 'humidity rising in the on-call channel'] },
    { max: 80, icon: '🌧️', sky: 'Rain likely', things: ['500 errors', 'cascading failures', 'pager alerts'],
      details: ['heavy DNS showers in the afternoon', 'a cold front of angry tickets moving in', 'flooding in the error queue', 'visibility near zero in the logs'] },
    { max: 101, icon: '⛈️', sky: 'Storm warning', things: ['total outage', 'prod catching fire', 'a 3 a.m. incident call'],
      details: ['category 5 hurricane of stack traces', 'lightning strikes on the database', 'tornado touching down in the CI pipeline', 'evacuate the server room, bring snacks'] },
  ];

  // Build the widget with DOM APIs
  const box = document.createElement('section');
  box.className = 'forecast';
  box.setAttribute('aria-label', 'Prod weather forecast');
  const icon = document.createElement('span');
  icon.className = 'forecast-icon';
  icon.setAttribute('aria-hidden', 'true');
  const textWrap = document.createElement('div');
  textWrap.className = 'forecast-text';
  const head = document.createElement('p');
  head.className = 'forecast-head';
  const line = document.createElement('p');
  line.className = 'forecast-line';
  textWrap.append(head, line);
  box.append(icon, textWrap);
  btn.parentNode.insertBefore(box, btn);

  function failChance() {
    if (!recent.length) return 70; // the climate here is not great
    // Newer deploys weigh more.
    let w = 0, bad = 0;
    recent.forEach((ok, i) => { const k = i + 1; w += k; if (!ok) bad += k; });
    const raw = (bad + 0.7) / (w + 1) * 100;
    return Math.max(3, Math.min(99, Math.round(raw / 5) * 5 || 5));
  }

  function streak() {
    let n = 0;
    const last = recent[recent.length - 1];
    for (let i = recent.length - 1; i >= 0 && recent[i] === last; i--) n++;
    return { ok: last, n };
  }

  function render(animate) {
    const pct = failChance();
    const tier = TIERS.find((t) => pct < t.max) || TIERS[TIERS.length - 1];
    let detail = pick(tier.details);
    const s = streak();
    if (s.n >= 3 && s.ok === false) detail = pick(['outage front stalled over prod', `${s.n} storms in a row, umbrellas mandatory`, 'the forecast has given up and gone home']);
    else if (s.n >= 3 && s.ok === true) detail = pick(['suspiciously long dry spell', `${s.n} sunny deploys, a storm is surely brewing`, 'calm before the storm']);
    if (new Date().getDay() === 5) detail += '. Friday deploy advisory in effect';
    icon.textContent = tier.icon;
    head.textContent = `Prod forecast · ${tier.sky}`;
    const thing = pick(tier.things);
    line.textContent = pct < 20
      ? `${100 - pct}% chance of ${thing}, ${detail}.`
      : `${pct}% chance of ${thing}, ${detail}.`;
    if (animate) { box.classList.remove('update'); void box.offsetWidth; box.classList.add('update'); }
  }

  document.addEventListener('cronexcuse:deploy', (e) => {
    recent.push(!!(e.detail && e.detail.ok));
    recent = recent.slice(-WINDOW);
    save();
    render(true);
  });

  render(false);
})();
