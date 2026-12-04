// Dinosaur facts: out of nowhere, after every 7th deploy. The developers insist this is important.
(() => {
  const EVERY = 7;
  const FACTS = [
    ['🦕', 'Stegosaurus lived around 150 million years ago. Tyrannosaurus rex lived around 67 million years ago. T. rex lived closer in time to us than to Stegosaurus.'],
    ['🐦', 'Birds are dinosaurs. The pigeon outside your office window is a living theropod.'],
    ['🦖', 'Tyrannosaurus rex had tiny arms, but they were strong: each one could probably lift a few hundred kilograms.'],
    ['🦃', 'Real Velociraptors were roughly the size of a turkey and covered in feathers. The movies took some liberties.'],
    ['📜', 'The word "dinosaur" was coined by Richard Owen in 1842. It means "terrible lizard".'],
    ['🪽', 'Pterosaurs (the flying ones) and plesiosaurs (the swimming ones) were not dinosaurs. They were cousins.'],
    ['🐊', 'Spinosaurus was longer than T. rex and probably spent much of its life hunting fish in rivers.'],
    ['🪨', 'Some dinosaurs swallowed stones, called gastroliths, to help grind up food in their stomachs.'],
    ['🦷', 'Duck-billed dinosaurs (hadrosaurs) had hundreds of teeth packed into rows, constantly replaced as they wore down.'],
    ['⏳', 'Non-avian dinosaurs were around for about 165 million years. Humans have managed roughly 300,000 so far.'],
    ['🐔', 'Protein studies suggest chickens are among the closest living relatives of T. rex.'],
    ['🎺', 'Parasaurolophus had a long hollow head crest that may have worked like a trombone to make deep calls.'],
    ['🦋', 'Microraptor had feathered wings on both its arms and its legs: four wings in total.'],
    ['🔨', 'Ankylosaurus had a bony club at the end of its tail, heavy enough to break a predator\u2019s bones.'],
    ['🦏', 'Triceratops and T. rex lived at the same time and place. They definitely met. It was rarely friendly.'],
    ['🥚', 'Dinosaurs laid eggs, and some, like Maiasaura ("good mother lizard"), likely cared for their young in nests.'],
    ['🦴', 'Argentinosaurus may have been over 30 metres long, making it one of the largest land animals ever.'],
    ['☄️', 'About 66 million years ago an asteroid roughly 10 km wide hit what is now Mexico. That was the big outage.'],
    ['🧠', 'Stegosaurus had a famously small brain for its huge body. It still shipped for millions of years.'],
    ['🌍', 'Dinosaur fossils have been found on every continent, including Antarctica.'],
  ];
  const WHY = [
    'Why is this here? Critical infrastructure. Do not remove.',
    'Required by compliance. Nobody knows which compliance.',
    'The developers insist this is important.',
    'Removing this fact breaks prod. We tested it once.',
    'This fact is load-bearing.',
    'Ticket DINO-7: "please keep the dinosaur facts". Status: won\u2019t fix, forever.',
    'Approved in code review by a velociraptor.',
  ];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  const stats = document.querySelector('.stats');
  if (!stats) return;

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const box = el('section', 'dino');
  box.hidden = true;
  box.setAttribute('aria-label', 'Dinosaur fact');
  const row = el('div', 'dino-row');
  const icon = el('span', 'dino-icon');
  icon.setAttribute('aria-hidden', 'true');
  const text = el('div', 'dino-text');
  const head = el('p', 'dino-head');
  const fact = el('p', 'dino-fact');
  fact.setAttribute('role', 'status');
  const why = el('p', 'dino-why');
  text.append(head, fact, why);
  row.append(icon, text);
  const close = el('button', 'dino-close', 'Noted 🦖');
  close.type = 'button';
  close.setAttribute('aria-label', 'Dismiss dinosaur fact');
  box.append(row, close);
  stats.parentNode.insertBefore(box, stats);

  let last = -1;
  close.addEventListener('click', () => { box.hidden = true; });

  document.addEventListener('cronexcuse:deploy', (e) => {
    const total = e.detail && typeof e.detail.total === 'number' ? e.detail.total : 0;
    if (total <= 0 || total % EVERY !== 0) return;
    let i;
    do { i = Math.floor(Math.random() * FACTS.length); } while (i === last && FACTS.length > 1);
    last = i;
    const [emoji, line] = FACTS[i];
    icon.textContent = emoji;
    head.textContent = `🦕 Dinosaur fact #${total / EVERY}`;
    fact.textContent = line;
    why.textContent = pick(WHY);
    box.hidden = false;
    box.classList.remove('stomp');
    void box.offsetWidth;
    box.classList.add('stomp');
  });
})();
