// The Goat: appears after each deploy and passes judgement. Its mood sinks with every failure.
(() => {
  const KEY = 'cronexcuse.goat';
  const LEVELS = [
    { min: 80, name: 'Serene', face: '🐐' },
    { min: 60, name: 'Content', face: '🐐' },
    { min: 40, name: 'Skeptical', face: '🐐' },
    { min: 20, name: 'Grumpy', face: '🐐' },
    { min: 1, name: 'Furious', face: '🐐' },
    { min: -Infinity, name: 'Has seen too many outages', face: '🐐' },
  ];
  const NOD = [
    ['*approving nod*', '*nods slowly. Respect.*', 'Baa. Acceptable.', '*chews thoughtfully, then nods*'],
    ['*small nod*', 'Baa. Fine. For now.', '*nods, still chewing*'],
    ['*reluctant nod*', 'Baa… I will allow it.', '*squints, then nods once*'],
    ['*the tiniest nod*', 'Baa. Luck, not skill.', '*nods without making eye contact*'],
    ['*does not nod. Raises one eyebrow.*', 'BAA. One success proves nothing.'],
    ['*stares into the void. The void nods.*', 'baa. too little. too late.'],
  ];
  const BLEAT = [
    ['Baa? That was unexpected.', '*gentle, disappointed bleat*', 'Baaa… happens to the best of us.'],
    ['Baaaa. Really?', '*disappointed bleat*', 'Baa. Did you run the tests?'],
    ['BAAAA. Again?', '*sighs in goat*', 'Baa. I am writing this down.'],
    ['BAAAAAA!', '*bleats at your commit history*', 'Baa. I am telling the CTO.'],
    ['BAAAAAAAAAAA!!!', '*headbutts your laptop*', 'BAA. I am revoking your prod access.'],
    ['…', '*bleats in a frequency only on-call engineers can hear*', '*has started updating its own CV*'],
  ];
  const EATEN = [
    '🐐 *munch munch* The goat ate your deploy result.',
    '🐐 The goat ate the logs. Root cause: goat.',
    '🐐 Result eaten. Post-mortem will be written in hay.',
    '🐐 *chomp* The goat has consumed the incident report.',
  ];

  let mood = 80;
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && typeof s.mood === 'number') mood = s.mood; } catch { /* fresh goat */ }
  const clamp = (n) => Math.max(0, Math.min(100, n));
  mood = clamp(mood);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ mood })); } catch { /* private mode */ } };
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const levelIndex = () => LEVELS.findIndex((l) => mood >= l.min);

  // Build the goat with DOM APIs
  const wrap = document.createElement('aside');
  wrap.className = 'goat';
  wrap.setAttribute('aria-label', 'The goat');
  const bubble = document.createElement('p');
  bubble.className = 'goat-bubble';
  bubble.setAttribute('role', 'status');
  const said = document.createElement('span');
  const moodTag = document.createElement('span');
  moodTag.className = 'goat-mood';
  bubble.append(said, moodTag);
  const body = document.createElement('button');
  body.type = 'button';
  body.className = 'goat-body';
  const face = document.createElement('span');
  face.className = 'goat-face';
  face.setAttribute('aria-hidden', 'true');
  const meter = document.createElement('span');
  meter.className = 'goat-meter';
  meter.setAttribute('aria-hidden', 'true');
  const fill = document.createElement('i');
  meter.append(fill);
  body.append(face, meter);
  wrap.append(bubble, body);
  document.body.append(wrap);

  function render() {
    const lvl = LEVELS[levelIndex()];
    face.textContent = lvl.face;
    moodTag.textContent = 'Goat mood: ' + lvl.name;
    fill.style.width = Math.max(4, mood) + '%';
    fill.style.backgroundPosition = (100 - mood) + '% 0';
    body.setAttribute('aria-label', `The goat. Mood: ${lvl.name}. Tap to ask how it feels.`);
    wrap.classList.toggle('furious', mood < 20);
  }

  function animate(cls) {
    wrap.classList.remove('nod', 'bleat', 'eat');
    void wrap.offsetWidth;
    wrap.classList.add(cls);
  }

  let hideTimer = 0;
  function show(text, cls) {
    said.textContent = text;
    render();
    wrap.classList.add('show');
    if (cls) animate(cls);
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => wrap.classList.remove('show'), 6000);
  }

  let round = 0;
  document.addEventListener('cronexcuse:deploy', (e) => {
    const ok = !!(e.detail && e.detail.ok);
    const my = ++round;
    mood = clamp(mood + (ok ? 6 : -10));
    save();
    const idx = levelIndex();
    // The grumpier the goat, the hungrier it gets.
    const eatChance = 0.08 + (100 - mood) / 400;
    if (Math.random() < eatChance) {
      show('*eyes your deploy result hungrily*', 'eat');
      const out = document.getElementById('excuse');
      if (!out) return;
      out.classList.add('chomping');
      setTimeout(() => {
        if (my !== round) return;
        out.className = 'excuse eaten';
        out.textContent = pick(EATEN);
        show(ok ? '*burp* Tasted like a success. Rare.' : '*burp* Tasted like an outage. Spicy.', 'eat');
      }, 550);
      return;
    }
    show(pick(ok ? NOD[idx] : BLEAT[idx]), ok ? 'nod' : 'bleat');
  });

  body.addEventListener('click', () => {
    const lines = ['Baa. I am at peace.', 'Baa. Things are okay.', 'Baa. I have doubts.', 'Baa. Stop deploying on Fridays.', 'BAA. Step away from the button.', '…'];
    show(lines[levelIndex()], mood >= 50 ? 'nod' : 'bleat');
  });

  render();
})();
