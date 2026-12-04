// Motivational poster: office-wall wisdom for the modern on-call engineer. Rotates on a timer and after each deploy.
(() => {
  const ROTATE_MS = 12000;
  const POSTERS = [
    ['🤝', 'Teamwork', 'Because blame works better when shared.'],
    ['🏔️', 'Ambition', 'Reach for the stars. Prod is already on fire anyway.'],
    ['🚀', 'Velocity', 'We ship fast. We roll back faster.'],
    ['🧭', 'Leadership', 'Knowing exactly who to blame before the incident call starts.'],
    ['🌅', 'Optimism', 'The deploy failed, but the stack trace is beautiful.'],
    ['🐢', 'Patience', 'The pipeline is at 99%. It has been at 99% since Tuesday.'],
    ['🦅', 'Vision', 'Seeing the outage coming, and deploying anyway.'],
    ['🧗', 'Perseverance', 'If at first you don\u2019t succeed, force push.'],
    ['🔥', 'Passion', 'Our servers are literally burning for this mission.'],
    ['💡', 'Innovation', 'Finding brand new ways to break things that already worked.'],
    ['🎯', 'Accountability', 'It was DNS. It is always DNS. Nobody is accountable.'],
    ['🌊', 'Resilience', 'We are like water: we always find the lowest point. Usually Friday, 16:59.'],
    ['🧘', 'Serenity', 'Accept the alerts you cannot silence. Mute the rest.'],
    ['🏆', 'Excellence', 'Five nines. Not consecutive, but five of them.'],
    ['📈', 'Growth', 'Our error rate has never been higher. Neither has our potential.'],
    ['🗣️', 'Communication', 'A quick sync to align on why nobody read the runbook.'],
    ['🔁', 'Consistency', 'Same bug. Every sprint. You can count on us.'],
    ['🧩', 'Synergy', 'Two broken services, working together to break a third.'],
  ];

  const stats = document.querySelector('.stats');
  if (!stats) return;

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const box = el('section', 'poster');
  box.setAttribute('aria-label', 'Motivational poster');
  const frame = el('figure', 'poster-frame');
  frame.style.margin = '0';
  const art = el('div', 'poster-art');
  art.setAttribute('aria-hidden', 'true');
  const title = el('p', 'poster-title');
  const line = el('p', 'poster-line');
  frame.append(art, title, line);
  const controls = el('div', 'poster-controls');
  const next = el('button', 'poster-btn', '🖼️ Next poster');
  next.type = 'button';
  const pause = el('button', 'poster-btn');
  pause.type = 'button';
  controls.append(next, pause);
  box.append(frame, controls);
  stats.insertAdjacentElement('afterend', box);

  let idx = Math.floor(Math.random() * POSTERS.length);
  let paused = false, hovering = false, timer = 0;

  function show(animate) {
    const [emoji, t, l] = POSTERS[idx];
    art.textContent = emoji;
    title.textContent = t;
    line.textContent = l;
    if (animate) { frame.classList.remove('flip'); void frame.offsetWidth; frame.classList.add('flip'); }
  }
  function advance() {
    let n;
    do { n = Math.floor(Math.random() * POSTERS.length); } while (n === idx && POSTERS.length > 1);
    idx = n;
    show(true);
  }
  function schedule() {
    clearInterval(timer);
    if (!paused) timer = setInterval(() => { if (!hovering && !document.hidden) advance(); }, ROTATE_MS);
  }
  function label() {
    pause.textContent = paused ? '▶️ Resume' : '⏸️ Pause';
    pause.setAttribute('aria-pressed', paused ? 'true' : 'false');
    pause.setAttribute('aria-label', paused ? 'Resume rotating posters' : 'Pause rotating posters');
  }

  next.addEventListener('click', () => { advance(); schedule(); });
  pause.addEventListener('click', () => { paused = !paused; label(); schedule(); });
  box.addEventListener('mouseenter', () => { hovering = true; });
  box.addEventListener('mouseleave', () => { hovering = false; });
  box.addEventListener('focusin', () => { hovering = true; });
  box.addEventListener('focusout', () => { hovering = false; });
  document.addEventListener('cronexcuse:deploy', () => { if (!paused) { advance(); schedule(); } });

  show(false);
  label();
  schedule();
})();
