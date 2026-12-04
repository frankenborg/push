// Deploy horoscope: a daily prophecy for developers, based on the day of the week and your star sign.
(() => {
  const KEY = 'cronexcuse.horoscope';
  const SIGNS = [
    ['aries', '♈', 'Aries', 'Pushes straight to main, asks questions never'],
    ['taurus', '♉', 'Taurus', 'Refuses to upgrade anything since 2014'],
    ['gemini', '♊', 'Gemini', 'Has two branches with the same name'],
    ['cancer', '♋', 'Cancer', 'Emotionally attached to the legacy code'],
    ['leo', '♌', 'Leo', 'Commits with the message "perfect, as always"'],
    ['virgo', '♍', 'Virgo', 'Leaves 47 comments about whitespace'],
    ['libra', '♎', 'Libra', 'Cannot choose between tabs and spaces, uses both'],
    ['scorpio', '♏', 'Scorpio', 'Knows where all the bodies (and TODOs) are buried'],
    ['sagittarius', '♐', 'Sagittarius', 'Rewrites everything in a new framework every month'],
    ['capricorn', '♑', 'Capricorn', 'Has a runbook for the runbook'],
    ['aquarius', '♒', 'Aquarius', 'Invented a config format nobody else understands'],
    ['pisces', '♓', 'Pisces', 'Debugs by vibes alone'],
  ];
  // One theme per day of the week (0 = Sunday).
  const DAYS = [
    { name: 'Sunday', mood: 'The planets are in maintenance mode. So should you be.', lines: [
      'Today {s} should not open the laptop. The laptop will open itself.',
      '{S}, the stars see a quiet pager. The stars have been wrong before.',
      'A Sunday hotfix calls to {s}. Let it go to voicemail.',
    ] },
    { name: 'Monday', mood: 'The moon is in standup. It is running long.', lines: [
      'Today {s} will discover what was deployed on Friday. Brace.',
      '{S}, a meeting will be scheduled to plan another meeting. Attend with snacks.',
      'Your inbox will hold 300 alerts, {s}. Only one matters. It is the 299th.',
    ] },
    { name: 'Tuesday', mood: 'Mars aligns with your CI pipeline. It is red.', lines: [
      'Today {s} should avoid merging to main. A stranger will review your PR.',
      '{S}, a flaky test will pass for you and fail for everyone else.',
      'A long-lost dependency returns to {s}. It brings a breaking change.',
    ] },
    { name: 'Wednesday', mood: 'Mercury reviews your code and requests changes.', lines: [
      'Today {s} will finally understand the regex. By evening, it will be gone again.',
      '{S}, a colleague will say "quick question". It will not be quick.',
      'Halfway through the week, {s} halfway fixes the bug. Ship the half?',
    ] },
    { name: 'Thursday', mood: 'Jupiter grows large, like your node_modules.', lines: [
      'Today {s} will be tempted to refactor. The stars say: not this sprint.',
      '{S}, an old ticket you closed will be reopened by someone you have never met.',
      'A cron job is thinking about {s}. Nobody knows what time it thinks it is.',
    ] },
    { name: 'Friday', mood: 'Saturn forbids deploys. Saturn is ignored. Saturn sighs.', lines: [
      'Today {s} should not deploy to prod. {S} will deploy to prod.',
      '{S}, a "tiny change" at 16:59 will define your weekend.',
      'The stars see {s} on a call at 23:00, saying "it was fine in staging".',
    ] },
    { name: 'Saturday', mood: 'Venus is on call. Venus did not agree to this.', lines: [
      'Today {s} will check the dashboard "just once". It will be eleven times.',
      '{S}, a side project beckons. It will have better tests than work.',
      'Rest, {s}. The servers can feel your fear even from the couch.',
    ] },
  ];
  const LUCKY_CODES = ['200', '201', '204', '301', '304', '418', '429', '451', '500', '503'];
  const LUCKY_THINGS = ['git stash', 'a rubber duck', 'cold coffee', 'the rollback button', 'a fresh terminal',
    'sudo-less humility', 'a sticky note that says DNS', 'the soup of the day', 'a single passing test', 'Ctrl+Z'];

  const stage = document.querySelector('.stage');
  if (!stage) return;

  const now = new Date();
  const dayKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  // Default sign: the "sign of the day", until the visitor picks their own.
  let sign = SIGNS[hash(dayKey) % SIGNS.length][0];
  try {
    const v = localStorage.getItem(KEY);
    if (v && SIGNS.some(([id]) => id === v)) sign = v;
  } catch { /* the stars are private */ }

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const box = el('section', 'horoscope');
  box.setAttribute('aria-label', 'Deploy horoscope');
  const head = el('p', 'horo-head', '🔮 Deploy horoscope');
  const dayLine = el('p', 'horo-day');
  const pickRow = el('div', 'horo-pick');
  const label = el('label', '', 'Your sign:');
  label.htmlFor = 'horo-sign';
  const select = el('select', 'horo-select');
  select.id = 'horo-sign';
  SIGNS.forEach(([id, glyph, name]) => {
    const o = el('option', '', `${glyph} ${name}`);
    o.value = id;
    select.append(o);
  });
  pickRow.append(label, select);
  const card = el('div', 'horo-card');
  const glyph = el('span', 'horo-glyph');
  glyph.setAttribute('aria-hidden', 'true');
  const bodyEl = el('div', 'horo-body');
  const signName = el('p', 'horo-sign');
  const trait = el('p', 'horo-trait');
  const text = el('p', 'horo-text');
  text.setAttribute('aria-live', 'polite');
  const lucky = el('p', 'horo-lucky');
  bodyEl.append(signName, trait, text, lucky);
  card.append(glyph, bodyEl);
  box.append(head, dayLine, pickRow, card);
  stage.append(box);

  const day = DAYS[now.getDay()];
  dayLine.textContent = `${day.name}: ${day.mood}`;

  function render(animate) {
    const s = SIGNS.find(([id]) => id === sign) || SIGNS[0];
    const [id, g, name, t] = s;
    const h = hash(`${dayKey}|${id}`);
    const line = day.lines[h % day.lines.length].replace(/\{s\}/g, name).replace(/\{S\}/g, name);
    select.value = id;
    glyph.textContent = g;
    signName.textContent = name;
    trait.textContent = t;
    text.textContent = line;
    lucky.textContent = '';
    const code = el('b', '', LUCKY_CODES[(h >>> 4) % LUCKY_CODES.length]);
    const thing = el('b', '', LUCKY_THINGS[(h >>> 9) % LUCKY_THINGS.length]);
    lucky.append('Lucky status code: ', code, ' · Lucky charm: ', thing);
    if (animate) { card.classList.remove('reveal'); void card.offsetWidth; card.classList.add('reveal'); }
  }

  select.addEventListener('change', () => {
    sign = select.value;
    try { localStorage.setItem(KEY, sign); } catch { /* private mode */ }
    render(true);
  });

  render(false);
})();
