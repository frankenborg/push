// Seasonal decorations: snowflakes in December, pumpkins in October, hearts in February.
// Drawn with emoji behind the app. Preview any season with ?season=dec | oct | feb.
(() => {
  const KEY = 'cronexcuse.seasonal';
  const SEASONS = {
    9: { id: 'pumpkins', mark: '🎃', label: 'Spooky season', items: ['🎃', '🎃', '🎃', '🍂', '🦇'], up: false, spin: 360, count: 16 },
    11: { id: 'snow', mark: '❄️', label: 'Snow', items: ['❄', '❅', '❆', '❄'], up: false, spin: 360, count: 26 },
    1: { id: 'hearts', mark: '💕', label: 'Hearts', items: ['❤️', '💕', '💖', '💗', '💘'], up: true, spin: 0, count: 18 },
  };
  const ALIAS = { oct: 9, october: 9, dec: 11, december: 11, feb: 1, february: 1 };

  let month = new Date().getMonth();
  try {
    const q = (new URLSearchParams(location.search).get('season') || '').toLowerCase();
    if (Object.prototype.hasOwnProperty.call(ALIAS, q)) month = ALIAS[q];
  } catch { /* old browser */ }
  const season = SEASONS[month];
  if (!season) return;

  let on = true;
  try { on = localStorage.getItem(KEY) !== 'off'; } catch { /* private mode */ }

  // Decoration layer: outside <body> so the failure shake does not move it, painted above the lava lamp.
  const layer = document.createElement('div');
  layer.className = 'season ' + season.id + (season.up ? ' up' : '');
  layer.setAttribute('aria-hidden', 'true');
  const small = (window.innerWidth || 400) < 500;
  const n = small ? Math.round(season.count * 0.6) : season.count;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.textContent = season.items[i % season.items.length];
    const dur = 9 + Math.random() * 10;
    s.style.setProperty('--x', (Math.random() * 96).toFixed(1) + 'vw');
    s.style.setProperty('--y', (Math.random() * 92).toFixed(1) + 'vh');
    s.style.setProperty('--size', Math.round(14 + Math.random() * 18) + 'px');
    s.style.setProperty('--o', (0.35 + Math.random() * 0.45).toFixed(2));
    s.style.setProperty('--dur', dur.toFixed(1) + 's');
    s.style.setProperty('--delay', (-Math.random() * dur).toFixed(1) + 's');
    s.style.setProperty('--sway', Math.round(10 + Math.random() * 40) + 'px');
    s.style.setProperty('--spin', Math.round((Math.random() < .5 ? -1 : 1) * season.spin * (0.5 + Math.random())) + 'deg');
    layer.append(s);
  }
  document.documentElement.insertBefore(layer, document.body);

  // A small seasonal mark next to the app name.
  const eyebrow = document.querySelector('.eyebrow');
  const mark = document.createElement('span');
  mark.className = 'season-mark';
  mark.setAttribute('aria-hidden', 'true');
  mark.textContent = season.mark;
  if (eyebrow) eyebrow.append(mark);

  // Toggle
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'season-toggle';
  function apply() {
    layer.hidden = !on;
    mark.hidden = !on;
    toggle.setAttribute('aria-pressed', on ? 'true' : 'false');
    toggle.textContent = `${season.mark} ${season.label}: ${on ? 'on' : 'off'}`;
    toggle.setAttribute('aria-label', on ? `Seasonal decorations are on. Tap to hide them.` : `Seasonal decorations are off. Tap to show them.`);
  }
  toggle.addEventListener('click', () => {
    on = !on;
    try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* private mode */ }
    apply();
  });
  apply();
  const stage = document.querySelector('.stage') || document.body;
  const after = stage.querySelector('.gravity-toggle') || stage.querySelector('.pager-toggle') || stage.querySelector('.cd-toggle');
  if (after) after.insertAdjacentElement('afterend', toggle);
  else stage.insertBefore(toggle, stage.firstChild);
})();
