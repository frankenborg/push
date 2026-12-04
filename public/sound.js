// Theme song with beeps: a cheerful fanfare on success, a sad beep trombone on failure.
// Made with the Web Audio synthesizer; nothing is downloaded. Mute is remembered.
(() => {
  const KEY = 'cronexcuse.sound';
  const AC = window.AudioContext || window.webkitAudioContext;
  let muted = false;
  try { muted = localStorage.getItem(KEY) === 'off'; } catch { /* private mode */ }

  let ctx = null;
  function audio() {
    if (!AC) return null;
    if (!ctx) { try { ctx = new AC(); } catch { return null; } }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  // Unlock audio on the press itself (browsers need a user gesture).
  document.addEventListener('click', (e) => {
    if (muted) return;
    if (e.target instanceof Element && e.target.closest('#deploy')) audio();
  }, true);

  function beep(c, out, freq, start, dur, type, vibrato) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, start);
    if (vibrato) {
      const lfo = c.createOscillator();
      const depth = c.createGain();
      lfo.frequency.value = 6;
      depth.gain.setValueAtTime(0, start);
      depth.gain.linearRampToValueAtTime(freq * 0.03, start + 0.25);
      lfo.connect(depth).connect(o.frequency);
      lfo.start(start);
      lfo.stop(start + dur + 0.05);
    }
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(1, start + 0.015);
    g.gain.setValueAtTime(1, start + Math.max(0.02, dur - 0.06));
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g).connect(out);
    o.start(start);
    o.stop(start + dur + 0.05);
  }

  function play(ok) {
    if (muted) return;
    const c = audio();
    if (!c) return;
    const master = c.createGain();
    master.gain.value = ok ? 0.08 : 0.1;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = ok ? 4000 : 1400;
    master.connect(filter).connect(c.destination);
    const t = c.currentTime + 0.03;
    if (ok) {
      // Ta-da: C E G, then a happy high C
      [[523.25, 0, 0.11], [659.25, 0.12, 0.11], [783.99, 0.24, 0.11], [1046.5, 0.38, 0.32]]
        .forEach(([f, at, d]) => beep(c, master, f, t + at, d, 'square'));
    } else {
      // Wah wah wah waaaah
      [[392, 0, 0.34], [369.99, 0.4, 0.34], [349.23, 0.8, 0.34], [329.63, 1.2, 1.0]]
        .forEach(([f, at, d], i) => beep(c, master, f, t + at, d, 'sawtooth', i === 3));
    }
  }

  document.addEventListener('cronexcuse:deploy', (e) => play(!!(e.detail && e.detail.ok)));

  // Mute toggle
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'sound-toggle';
  function label() {
    btn.setAttribute('aria-pressed', muted ? 'false' : 'true');
    btn.textContent = muted ? '🔇 Sound off' : '🔊 Sound on';
    btn.setAttribute('aria-label', muted ? 'Sound is muted. Tap to turn the beep theme song on.' : 'Sound is on. Tap to mute the beep theme song.');
  }
  btn.addEventListener('click', () => {
    muted = !muted;
    try { localStorage.setItem(KEY, muted ? 'off' : 'on'); } catch { /* private mode */ }
    label();
    if (!muted) {
      const c = audio();
      if (c) { const m = c.createGain(); m.gain.value = 0.05; m.connect(c.destination); beep(c, m, 880, c.currentTime + 0.02, 0.08, 'square'); }
    }
  });
  label();

  const stage = document.querySelector('.stage') || document.body;
  const pirate = stage.querySelector('.pirate-toggle');
  if (pirate) pirate.insertAdjacentElement('afterend', btn);
  else stage.insertBefore(btn, stage.firstChild);
})();
