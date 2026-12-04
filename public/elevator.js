// Elevator music: while a deploy is running, show "Now playing: Smooth Jazz Deploy Vol. 3"
// with a fake progress bar that crawls along and jumps to 100% when the result arrives.
(() => {
  const btn = document.getElementById('deploy');
  const out = document.getElementById('excuse');
  if (!btn || !out) return;

  const TRACKS = [
    'Track 1: Girl From Ipanema (Staging Mix)',
    'Track 2: Kubernetes in B♭ Minor',
    'Track 3: Take Five (Minutes of Downtime)',
    'Track 4: Fly Me to the Cloud',
    'Track 5: Rollback Bossa Nova',
    'Track 6: Smooth Operator (On Call)',
    'Track 7: Sax Solo While the Pipeline Runs',
    'Track 8: Careless Whisper (git push --force)',
    'Track 9: Waiting for the Health Check',
    'Track 10: Blue in Green (Mostly Red)',
  ];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const box = el('section', 'elev');
  box.hidden = true;
  box.setAttribute('aria-label', 'Elevator music');
  const icon = el('span', 'elev-icon', '🎷');
  icon.setAttribute('aria-hidden', 'true');
  const text = el('div', 'elev-text');
  const head = el('p', 'elev-head', '♪ Elevator music');
  const title = el('p', 'elev-title', 'Now playing: Smooth Jazz Deploy Vol. 3');
  const track = el('p', 'elev-track');
  const row = el('div', 'elev-row');
  const time = el('span', 'elev-time', '0:00');
  const bar = el('div', 'elev-bar');
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-label', 'Deploy progress (approximate, very approximate)');
  bar.setAttribute('aria-valuemin', '0');
  bar.setAttribute('aria-valuemax', '100');
  const fill = el('i');
  bar.append(fill);
  const total = el('span', 'elev-total', '4:20');
  row.append(time, bar, total);
  text.append(head, title, track, row);
  box.append(icon, text);
  out.parentNode.insertBefore(box, out);

  let running = false, raf = 0, start = 0, lastPct = -1, hideTimer = 0, safety = 0;

  function setPct(p) {
    fill.style.width = p.toFixed(1) + '%';
    const n = Math.round(p);
    if (n !== lastPct) { lastPct = n; bar.setAttribute('aria-valuenow', String(n)); }
  }

  function frame() {
    if (!running) return;
    const s = (performance.now() - start) / 1000;
    // Fake progress: quick at first, then crawls forever towards 95%.
    setPct(95 * (1 - Math.exp(-s / 1.4)));
    const fake = Math.floor(s * 7); // the song runs suspiciously fast
    time.textContent = `${Math.floor(fake / 60)}:${String(fake % 60).padStart(2, '0')}`;
    raf = requestAnimationFrame(frame);
  }

  function begin() {
    if (running) return;
    running = true;
    clearTimeout(hideTimer);
    clearTimeout(safety);
    box.classList.remove('done');
    track.textContent = pick(TRACKS);
    time.textContent = '0:00';
    lastPct = -1;
    setPct(0);
    box.hidden = false;
    void box.offsetWidth;
    box.classList.add('show');
    start = performance.now();
    raf = requestAnimationFrame(frame);
    safety = setTimeout(finish, 20000);
  }

  function finish() {
    if (!running) return;
    running = false;
    cancelAnimationFrame(raf);
    clearTimeout(safety);
    box.classList.add('done');
    setPct(100);
    hideTimer = setTimeout(() => {
      box.classList.remove('show');
      hideTimer = setTimeout(() => { if (!running) box.hidden = true; }, 260);
    }, 600);
  }

  // game.js marks the excuse as "wait" when a deploy starts.
  new MutationObserver(() => {
    if (out.classList.contains('wait') && btn.disabled) begin();
  }).observe(out, { attributes: true, attributeFilter: ['class'] });

  document.addEventListener('cronexcuse:deploy', finish);
})();
