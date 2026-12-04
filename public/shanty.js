// Sea shanty generator: after every five failed deploys in a row,
// the crew of the good ship Production sings a short verse about it.
(() => {
  const KEY = 'cronexcuse.shanty';
  const EVERY = 5;
  const stats = document.querySelector('.stats');
  if (!stats) return;

  // Rhyming couplets about the crew. {n} = streak as a word.
  const CREW = [
    ['Oh, the good ship Production set out on the tide,', 'with a merge straight to main and no tests by her side.'],
    ['The captain was proud and the pager was loud,', 'so she bellowed out "Ship it!" and pushed to the cloud.'],
    ['We sailed out at five on a Friday so grey,', 'with a cron job for compass to show us the way.'],
    ['The cabin boy merged with no review at all,', 'and the masts of Production began for to fall.'],
    ['Our bosun was Kevin, he knew not a thing,', 'so he named the main database "temp_final_thing".'],
    ['The lookout cried "Iceberg!" (it read "Out of RAM"),', 'so we jettisoned logs and the cache and the jam.'],
    ['The parrot kept squawking "It works on my deck!"', 'as the good ship Production became a fine wreck.'],
    ['The cook served cold coffee, the crew drank it neat,', 'then they force-pushed to main with their hands and their feet.'],
    ['The first mate wrote YAML by candle and moon,', 'with a tab where a space was. We sank before noon.'],
    ['The navigator swore that the DNS was right,', 'so we sailed into nowhere for {n} days and a night.'],
  ];
  const CHORUS = [
    ['So heave away, hearties, roll back if you can,', 'there\u2019s no rollback plan, lads, there never was a plan!'],
    ['Way hey, and down she goes, {n} times in a row,', 'and the status page swears it\u2019s all green down below.'],
    ['Yo ho, blow the pager down, down to the deep,', 'for the on-call engineer will get no sleep!'],
    ['So it\u2019s {n} for the outage and none for the crew,', 'and the post-mortem\u2019s due by a quarter past two.'],
    ['Haul away, me hearties, haul away the logs,', '"It was DNS again!" cry the old sea dogs.'],
    ['Drink up your grog, lads, the dashboard is red,', 'we\u2019ll redeploy at dawn, or we\u2019ll all go to bed.'],
  ];
  const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
    'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  const word = (n) => (n >= 0 && n < WORDS.length ? WORDS[n] : String(n));
  const pick = (list, not) => {
    let i;
    do { i = Math.floor(Math.random() * list.length); } while (list.length > 1 && i === not);
    return i;
  };

  let streak = 0;
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (v && typeof v.streak === 'number' && v.streak >= 0) streak = Math.floor(v.streak);
  } catch { /* calm seas */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ streak })); } catch { /* private mode */ } };

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const box = el('section', 'shanty');
  box.hidden = true;
  box.setAttribute('aria-label', 'Sea shanty');
  const top = el('div', 'shanty-top');
  const ship = el('span', 'shanty-ship', '⛵');
  ship.setAttribute('aria-hidden', 'true');
  const titles = el('div');
  const head = el('p', 'shanty-head', '⚓ Shanty of the good ship Production');
  const title = el('p', 'shanty-title');
  titles.append(head, title);
  top.append(ship, titles);
  const verse = el('div', 'shanty-verse');
  verse.setAttribute('role', 'status');
  const actions = el('div', 'shanty-actions');
  const again = el('button', 'shanty-btn main', '🎶 Another verse');
  again.type = 'button';
  const close = el('button', 'shanty-btn', 'Belay that');
  close.type = 'button';
  close.setAttribute('aria-label', 'Hide the sea shanty');
  actions.append(again, close);
  box.append(top, verse, actions);
  stats.parentNode.insertBefore(box, stats);

  let lastCrew = -1, lastChorus = -1, sungFor = 0;

  function sing(n) {
    const w = word(n);
    const cap = w.charAt(0).toUpperCase() + w.slice(1);
    const fill = (s) => s.replace(/\{n\}/g, w);
    lastCrew = pick(CREW, lastCrew);
    lastChorus = pick(CHORUS, lastChorus);
    title.textContent = `${cap} wrecks in a row. The crew strikes up a song.`;
    verse.textContent = '';
    CREW[lastCrew].forEach((line) => verse.append(el('p', '', fill(line))));
    CHORUS[lastChorus].forEach((line, i) => verse.append(el('p', i === 0 ? 'chorus gap' : 'chorus', fill(line))));
    sungFor = n;
    box.hidden = false;
    box.classList.remove('sing');
    void box.offsetWidth;
    box.classList.add('sing');
  }

  again.addEventListener('click', () => sing(sungFor || EVERY));
  close.addEventListener('click', () => { box.hidden = true; });

  document.addEventListener('cronexcuse:deploy', (e) => {
    const ok = !!(e.detail && e.detail.ok);
    if (ok) {
      streak = 0;
      box.hidden = true;
    } else {
      streak++;
      if (streak % EVERY === 0) sing(streak);
    }
    save();
  });
})();
