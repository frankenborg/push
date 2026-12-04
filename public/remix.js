// Excuse remix: glue the first half of one random excuse to the second half of another.
(() => {
  const out = document.getElementById('excuse');
  const deploy = document.getElementById('deploy');
  if (!out || !deploy) return;
  const L = window.CronExcuseLists || {};
  const POOL = [].concat(L.bad || [], L.haiku || [], L.bard || [], L.future || [], L.cat || [], L.ghost || []);
  if (POOL.length < 2) return;

  const clean = (s) => s.replace(/^[^\p{L}\p{N}“"'(]+/u, '').trim();

  function cutPoint(words) {
    const n = words.length;
    if (n < 4) return Math.max(1, Math.floor(n / 2));
    const lo = Math.max(1, Math.floor(n * 0.25)), hi = Math.min(n - 1, Math.ceil(n * 0.75));
    let best = -1, dist = Infinity;
    for (let i = lo; i <= hi; i++) {
      const natural = words[i] === '/' || /[,.;:!?…]$/.test(words[i - 1]);
      if (natural && Math.abs(i - n / 2) < dist) { best = i; dist = Math.abs(i - n / 2); }
    }
    return best > 0 ? best : Math.round(n / 2);
  }

  function halves(text) {
    const words = clean(text).split(/\s+/).filter(Boolean);
    const c = cutPoint(words);
    const first = words.slice(0, c);
    let second = words.slice(c);
    while (second[0] === '/') second = second.slice(1);
    return { first, second };
  }

  function remix() {
    const i = Math.floor(Math.random() * POOL.length);
    let j;
    do { j = Math.floor(Math.random() * POOL.length); } while (j === i);
    const a = halves(POOL[i]).first;
    const b = halves(POOL[j]).second;
    let head = a.join(' ').replace(/[,;:\/]+$/, '').trim();
    let tail = b.join(' ').trim();
    // Lowercase the joint unless it looks like an acronym or "I".
    if (tail && !/^(I\b|[A-Z]{2,}|[A-Z][a-z]*[A-Z])/.test(tail) && !/[.!?…]$/.test(head)) {
      tail = tail.charAt(0).toLowerCase() + tail.slice(1);
    }
    let t = `${head} ${tail}`.trim();
    if (!/[.!?…”")]$/.test(t)) t += '.';
    return '🧬 ' + t;
  }

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'remix-btn';
  btn.textContent = '🧬 Remix an excuse';
  btn.setAttribute('aria-label', 'Remix: combine halves of two random excuses into a new one');

  btn.addEventListener('click', () => {
    if (deploy.disabled) return;
    out.className = 'excuse bad remix';
    out.textContent = remix();
    void out.offsetWidth;
    out.classList.add('pop');
  });

  const sync = () => { btn.disabled = deploy.disabled; };
  new MutationObserver(sync).observe(deploy, { attributes: true, attributeFilter: ['disabled'] });
  sync();

  const after = document.querySelector('.eli5-btn');
  if (after) after.insertAdjacentElement('afterend', btn);
  else out.insertAdjacentElement('afterend', btn);
})();
