// Weird Flex: counts deploys fired before the previous result could possibly have been read.
(() => {
  const KEY = 'cronexcuse.weirdflex';
  const btn = document.getElementById('deploy');
  const out = document.getElementById('excuse');
  const stats = document.querySelector('.stats');
  if (!btn || !out || !stats) return;

  let count = 0;
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && typeof s.count === 'number' && s.count >= 0) count = Math.floor(s.count);
  } catch { /* no flexing yet */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ count })); } catch { /* private mode */ } };

  const QUIPS = [
    'Did not even read it. Weird flex, but OK.',
    'Reading results is for people with rollback plans.',
    'TL;DR: you did not R.',
    'Who needs logs when you have confidence?',
    'The excuse was still loading in your brain. Shipped anyway.',
    'Speed-running incidents, any%.',
    'The result wrote a whole sentence for you. Rude.',
  ];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const box = el('section', 'flex');
  box.setAttribute('aria-label', 'Weird Flex counter');
  const icon = el('span', 'flex-icon', '💪');
  icon.setAttribute('aria-hidden', 'true');
  const text = el('div', 'flex-text');
  const label = el('p', 'flex-label', 'Weird Flex');
  const desc = el('p', 'flex-desc', 'Deploys fired without reading the previous result');
  const quip = el('p', 'flex-quip');
  quip.setAttribute('role', 'status');
  text.append(label, desc, quip);
  const num = el('span', 'flex-count');
  box.append(icon, text, num);
  stats.insertAdjacentElement('afterend', box);

  function render() {
    num.textContent = String(count);
    num.setAttribute('aria-label', `${count} weird ${count === 1 ? 'flex' : 'flexes'}`);
  }

  let resultAt = 0, timer = 0;

  document.addEventListener('cronexcuse:deploy', () => { resultAt = Date.now(); });

  // Capture phase: judge the click before game.js replaces the result.
  document.addEventListener('click', (e) => {
    if (btn.disabled || !resultAt) return;
    if (!(e.target instanceof Element) || !e.target.closest('#deploy')) return;
    const words = (out.textContent || '').trim().split(/\s+/).filter(Boolean).length;
    const need = Math.min(4500, Math.max(1000, words * 220));
    const elapsed = Date.now() - resultAt;
    resultAt = 0;
    if (elapsed >= need) return;
    count++;
    save();
    render();
    quip.textContent = pick(QUIPS);
    box.classList.remove('pop');
    void box.offsetWidth;
    box.classList.add('pop');
    clearTimeout(timer);
    timer = setTimeout(() => { quip.textContent = ''; box.classList.remove('pop'); }, 4000);
  }, true);

  render();
})();
