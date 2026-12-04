// Medieval deploy scrolls: every failure is proclaimed by the King of the Server Kingdom.
(() => {
  const out = document.getElementById('excuse');
  if (!out) return;
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  const KINGS = [
    'His Majesty King Cronald the Unpatched',
    'King Rootbeard, Lord of All Servers',
    'His Royal Uptime, Sysadmin the Third',
    'King Kernel the Panicked',
    'Her Majesty Queen Localhost the Eternal',
    'King Deployard, Defender of the Pipeline',
  ];
  const OPENINGS = [
    'Be it known throughout the realm that',
    'It hath come to Our royal attention that',
    'Let it be proclaimed in every tavern and data centre that',
    'With heavy heart, the Crown doth announce that',
    'Whereas the bells of the pager have tolled, know ye that',
  ];
  const DECREES = [
    'Henceforth, no knight shall deploy upon a Friday, on pain of on-call.',
    'The DNS shall be tried for witchcraft at dawn.',
    'Let the rollback commence at once, and let the minstrels sing of it.',
    'The intern shall be placed in the stocks until the logs are read aloud.',
    'The royal treasury shall fund one (1) additional unit test.',
    'All cron jobs are to be confined to the dungeon until further notice.',
    'The court jester shall write the post-mortem, for none other dares.',
    'Let a feast be held in honour of the brave souls on call this night.',
    'Whosoever saith "it works on my machine" shall be banished to staging.',
  ];
  const PLACES = ['Castle Localhost', 'the Keep of Port 443', 'the Tower of Kubernetes', 'the Royal Data Centre', 'Fort Staging'];

  const OLDE = [
    [/\bit is\b/gi, "'tis"], [/\bit was\b/gi, "'twas"], [/\byour\b/gi, 'thy'], [/\byou\b/gi, 'thee'],
    [/\bmy\b/gi, 'mine'], [/\bour\b/gi, 'Our royal'], [/\bhas\b/gi, 'hath'], [/\bdoes\b/gi, 'doth'],
    [/\bnow\b/gi, 'now, alas,'], [/\bno more\b/gi, 'nevermore'], [/\bserver\b/gi, 'castle server'],
    [/\bgood news\b/gi, 'glad tidings'], [/\bfine\b/gi, 'in fine fettle'], [/\bfire\b/gi, 'dragonfire'],
  ];

  function oldify(text) {
    let t = text.replace(/\s*\(deploy #\d+\)\s*$/, '')
      .replace(/^[^A-Za-z“"']+/, '')
      .replace(/^Outage:\s*/i, '')
      .trim();
    if (!t) t = 'the kingdom hath fallen once more.';
    OLDE.forEach(([re, rep]) => { t = t.replace(re, rep); });
    // Lower-case the first letter so it follows the opening phrase (keep acronyms like DNS).
    if (!/^[A-Z]{2}/.test(t)) t = t.charAt(0).toLowerCase() + t.slice(1);
    if (!/[.!?…]$/.test(t)) t += '.';
    return t;
  }

  function ordinal(n) {
    const s = ['th', 'st', 'nd', 'rd'], v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }

  // Build the scroll with DOM APIs
  const card = document.createElement('section');
  card.className = 'proclamation';
  card.hidden = true;
  card.setAttribute('aria-label', 'Royal proclamation');
  const hear = document.createElement('p');
  hear.className = 'proc-hear';
  hear.textContent = 'Hear ye! Hear ye!';
  const king = document.createElement('p');
  king.className = 'proc-king';
  const body = document.createElement('p');
  body.className = 'proc-body';
  const decree = document.createElement('p');
  decree.className = 'proc-decree';
  const sign = document.createElement('p');
  sign.className = 'proc-sign';
  const seal = document.createElement('span');
  seal.className = 'proc-seal';
  seal.setAttribute('aria-hidden', 'true');
  seal.textContent = '👑';
  const signText = document.createElement('span');
  sign.append(seal, signText);
  card.append(hear, king, body, decree, sign);
  out.insertAdjacentElement('afterend', card);

  document.addEventListener('cronexcuse:deploy', (e) => {
    const ok = !!(e.detail && e.detail.ok);
    if (ok) { card.hidden = true; return; }
    const total = (e.detail && e.detail.total) || 1;
    king.textContent = `A proclamation from ${pick(KINGS)}, sovereign of the Server Kingdom`;
    body.textContent = `${pick(OPENINGS)} ${oldify(out.textContent || '')}`;
    decree.textContent = `Wherefore We decree: ${pick(DECREES)}`;
    signText.textContent = `Sealed at ${pick(PLACES)} upon the ${ordinal(total)} deploy of Our reign.`;
    card.hidden = false;
    card.classList.remove('unfurl');
    void card.offsetWidth;
    card.classList.add('unfurl');
  });
})();
