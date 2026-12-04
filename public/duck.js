// Rubber duck debugger: tap the duck, explain your problem, receive quack-based wisdom.
(() => {
  const LISTEN = [
    '*tilts head and listens intently*',
    '*listening… blinks once, judgementally*',
    '*nods along like it understands Kubernetes*',
    '*leans in. Says nothing. Waits.*',
    '*floats patiently while you explain*',
  ];
  const ADVICE = [
    'Quack. Have you tried turning it off and on again?',
    'Quack quack. Read the error message. The whole thing. Yes, even that part.',
    'QUACK. It is DNS. Quack.',
    'Quack. You said "it should work". Ducks never say "should".',
    'Quack? Did you save the file?',
    'Quack quack quack. Add a console.log. Then add twelve more.',
    'Quack. Explain it again, slower. Oh, you found it? Quack.',
    'Quaaack. Check the cache. Then clear the cache. Then question the cache.',
    'Quack. That off-by-one error is off by one.',
    'Quack. Check if the cron job is running at 3 a.m. or 3 p.m.',
    'Quack quack. Not a bug. Undocumented feature. Ship it.',
    'Quack. Have you tried not deploying on a Friday?',
    'QUACK! Missing semicolon. Or extra semicolon. Quack.',
    'Quack. git blame says it was you. The duck does not judge. Much.',
    'Quack. Is the YAML indented with tabs? Quack in horror.',
    'Quack. Rename the variable to something honest, like "thingThatBreaks".',
    'Quack quack. Go for a walk. The bug will reveal itself near a pond.',
    'Quack. Works on your machine? Then ship your machine.',
    '…quack. Sorry, I was asleep. Can you repeat the whole problem?',
    'Quack. Timezones. It is always timezones, when it is not DNS.',
  ];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  // Build the duck with DOM APIs
  const wrap = document.createElement('aside');
  wrap.className = 'duck';
  wrap.setAttribute('aria-label', 'Rubber duck debugger');
  const bubble = document.createElement('p');
  bubble.className = 'duck-bubble';
  bubble.setAttribute('role', 'status');
  const said = document.createElement('span');
  const tag = document.createElement('span');
  tag.className = 'duck-tag';
  bubble.append(said, tag);
  const body = document.createElement('button');
  body.type = 'button';
  body.className = 'duck-body';
  body.setAttribute('aria-label', 'Rubber duck. Tap to explain your problem and get advice.');
  const face = document.createElement('span');
  face.className = 'duck-face';
  face.setAttribute('aria-hidden', 'true');
  face.textContent = '🦆';
  body.append(face);
  wrap.append(bubble, body);
  document.body.append(wrap);

  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let listenTimer = 0, hideTimer = 0, state = 'idle';

  function say(text, label) {
    said.textContent = text;
    tag.textContent = label;
    wrap.classList.add('show');
  }

  function hide() {
    clearTimeout(listenTimer);
    clearTimeout(hideTimer);
    wrap.classList.remove('show', 'listening', 'quacking');
    state = 'idle';
  }

  body.addEventListener('click', () => {
    if (state === 'answered') { hide(); return; }
    if (state === 'listening') return;
    state = 'listening';
    clearTimeout(hideTimer);
    wrap.classList.remove('quacking');
    wrap.classList.add('listening');
    say(pick(LISTEN), 'Duck is listening');
    listenTimer = setTimeout(() => {
      wrap.classList.remove('listening');
      void wrap.offsetWidth;
      wrap.classList.add('quacking');
      say(pick(ADVICE), 'Duck advice');
      state = 'answered';
      hideTimer = setTimeout(hide, 8000);
    }, calm.matches ? 600 : 1800);
  });

  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && state !== 'idle') hide(); });
})();
