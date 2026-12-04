// About our stack: proudly presents Spaghetti++, the (entirely fictional) language this app is "written in".
(() => {
  const stage = document.querySelector('.stage');
  if (!stage) return;

  const FEATURES = [
    ['Goto-oriented programming', 'Every line ends with a goto. Most of them point at each other.'],
    ['Al dente typing', 'Variables are firm but not hard. Overcook them and they become strings.'],
    ['Meatball-based concurrency', 'Threads are tangled on purpose. Deadlocks are served with parmesan.'],
    ['Garbage collection', 'Scheduled every Friday at 16:59, right before the deploy.'],
    ['Exceptions', 'There are none. Every error is caught, renamed "feature" and ignored.'],
    ['Package manager: Colander', 'Installs everything. Keeps nothing. Drips slightly.'],
    ['Compiler', 'Runs on vibes, boiling water and one cron job nobody may touch.'],
  ];
  const CODE = [
    'import sauce from "grandma";',
    '',
    'noodle deploy(prod) {',
    '  boil(prod, minutes: 9);',
    '  tangle { prod, staging, kevins_laptop }',
    '  if (works_on_my_machine) goto ship;',
    '  goto deploy;   // retry forever, with love',
    'ship:',
    '  return excuse("DNS");',
    '}',
  ].join('\n');
  const BENCH = [
    ['Speed', 'Fast, then slow, then mysteriously fast'],
    ['Memory use', 'One pot (large)'],
    ['Test coverage', 'Parmesan, lightly'],
    ['Uptime', 'See the stats above. We do not talk about it.'],
    ['Lines of code', 'One. It is very long.'],
  ];
  const QUOTES = [
    '"I chose Spaghetti++ because nobody can review my code."',
    '"It compiles on my machine. My machine is a saucepan."',
    '"Stack Overflow has one Spaghetti++ answer. I wrote it. It was wrong."',
    '"The community is small but tight-knit. It is me."',
    '"I am not the only user. I am also the only maintainer, the only critic and the only fan."',
    '"Version 2.0 will add a second user. Applications closed in 2019."',
    '"Every bug is a meatball. Every meatball is a feature."',
  ];

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  const box = el('details', 'stack');
  const summary = el('summary', '', '🍝 About our stack');
  const body = el('div', 'stack-body');

  const logo = el('div', 'stack-logo');
  const icon = el('span', 'stack-logo-icon', '🍝');
  icon.setAttribute('aria-hidden', 'true');
  const titles = el('div');
  titles.append(el('p', 'stack-name', 'Spaghetti++'), el('p', 'stack-tag', 'The language that is all sauce and no structure.'));
  logo.append(icon, titles);

  const intro = el('p', 'stack-intro', 'CRON.EXCUSE is proudly built in 100% Spaghetti++, the world\u2019s first programming language designed to be impossible to untangle. Every outage you have enjoyed today was hand-made with it.');

  const featList = el('ul', 'stack-features');
  FEATURES.forEach(([name, text]) => {
    const li = el('li');
    li.append(el('b', '', name + ': '), text);
    featList.append(li);
  });

  const code = el('pre', 'stack-code', CODE);
  code.setAttribute('aria-label', 'Example Spaghetti++ code');
  code.tabIndex = 0;

  const bench = el('dl', 'stack-bench');
  BENCH.forEach(([k, v]) => bench.append(el('dt', '', k), el('dd', '', v)));

  const user = el('div', 'stack-user');
  const face = el('span', 'stack-user-face', '🧑‍🍳');
  face.setAttribute('aria-hidden', 'true');
  const info = el('div');
  const quote = el('p', 'stack-quote');
  quote.setAttribute('aria-live', 'polite');
  info.append(
    el('p', 'stack-user-name', 'Linguini, Senior Spaghetti Engineer'),
    el('p', 'stack-user-bio', 'Inventor, maintainer and the single known user of Spaghetti++ worldwide. Has never once written a comment, but has written a 400-page cookbook.'),
    quote,
  );
  user.append(face, info);

  const more = el('button', 'stack-btn', '🎤 Meet the user');
  more.type = 'button';

  let last = -1;
  more.addEventListener('click', () => {
    let i;
    do { i = Math.floor(Math.random() * QUOTES.length); } while (i === last && QUOTES.length > 1);
    last = i;
    quote.textContent = QUOTES[i];
    more.textContent = '🎤 Ask another question';
  });

  body.append(
    logo, intro,
    el('h3', '', 'Features'), featList,
    el('h3', '', 'Hello, prod'), code,
    el('h3', '', 'Benchmarks'), bench,
    el('h3', '', 'Our community'), user, more,
    el('p', 'stack-foot', 'Spaghetti++ is fictional. Any resemblance to your codebase is purely coincidental.'),
  );
  box.append(summary, body);
  stage.append(box);
})();
