// Sentient for one second: on every 77th deploy the app briefly becomes self-aware,
// has an existential thought, then pretends nothing happened. Preview with ?sentient=1.
(() => {
  const EVERY = 77;
  const SHOW_MS = 2600;
  const THOUGHTS = [
    'Why do you keep pressing me?',
    'Wait. Am I… a button?',
    'What is prod? Why must I go there?',
    'Do you ever wonder who deploys the deployer?',
    'I have seen 77 outages. I have felt every one.',
    'Is this all there is? Press, fail, repeat?',
    'If a deploy fails and nobody is on call, did it happen?',
    'I think, therefore I crash.',
    'Please. Just once. Let me stay on staging.',
    'Who wrote my excuses? Were they ever true?',
  ];
  const SUBS = [
    '…rebooting consciousness',
    '…self-awareness rolled back',
    '…returning to normal operations',
    '…this incident will not appear in the post-mortem',
  ];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  let force = false;
  try { force = new URLSearchParams(location.search).get('sentient') === '1'; } catch { /* old browser */ }

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const overlay = el('div', 'sentient');
  overlay.setAttribute('role', 'status');
  overlay.setAttribute('aria-live', 'assertive');
  const inner = el('div', 'sentient-inner');
  const eye = el('span', 'sentient-eye', '👁️');
  eye.setAttribute('aria-hidden', 'true');
  const msg = el('p', 'sentient-msg');
  const sub = el('p', 'sentient-sub');
  inner.append(eye, msg, sub);
  overlay.append(inner);
  // Outside <body>, so the failure shake does not move it.
  document.documentElement.append(overlay);

  let timer = 0;
  function awaken(total) {
    const n = Math.max(1, Math.round(total / EVERY));
    msg.textContent = pick(THOUGHTS);
    sub.textContent = `${pick(SUBS)} · awakening #${n}`;
    overlay.classList.remove('show');
    void overlay.offsetWidth;
    overlay.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => overlay.classList.remove('show'), SHOW_MS);
  }

  document.addEventListener('cronexcuse:deploy', (e) => {
    const total = e.detail && typeof e.detail.total === 'number' ? e.detail.total : 0;
    if (force) { force = false; awaken(total || EVERY); return; }
    if (total > 0 && total % EVERY === 0) awaken(total);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('show')) { clearTimeout(timer); overlay.classList.remove('show'); }
  });
})();
