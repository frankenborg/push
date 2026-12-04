// Voice deploy: tap the mic, say "deploy", and the big red button presses itself.
// Only shown where the browser supports speech recognition. The mic permission is asked only on tap.
(() => {
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const btn = document.getElementById('deploy');
  const out = document.getElementById('excuse');
  if (!Rec || !btn || !out) return;

  const WORD = /\bdeploy/i;
  const COOLDOWN = 1500;

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'voice-toggle';
  const status = document.createElement('p');
  status.className = 'voice-status';
  status.setAttribute('role', 'status');
  status.hidden = true;

  let rec = null, wanted = false, running = false, handled = new Set(), lastFire = 0, restartTimer = 0;

  function setStatus(text, isErr) {
    status.textContent = text || '';
    status.hidden = !text;
    status.classList.toggle('err', !!isErr);
  }

  function label() {
    toggle.setAttribute('aria-pressed', wanted ? 'true' : 'false');
    toggle.classList.toggle('live', wanted);
    toggle.textContent = wanted ? '🎙️ Listening… say "deploy"' : '🎙️ Voice deploy';
    toggle.setAttribute('aria-label', wanted
      ? 'Voice deploy is listening. Say deploy to press the button. Tap to stop listening.'
      : 'Turn on voice deploy: say deploy to press the button. Asks for microphone access.');
  }

  function fire(heard) {
    const now = Date.now();
    if (now - lastFire < COOLDOWN) return;
    if (btn.disabled) { setStatus('🎙️ Heard "deploy", but a deploy is already running. Patience.'); return; }
    lastFire = now;
    setStatus(`🎙️ Heard: "${heard.trim().slice(0, 60)}". Deploying!`);
    btn.classList.add('pressed');
    setTimeout(() => btn.classList.remove('pressed'), 200);
    btn.click();
  }

  function build() {
    const r = new Rec();
    r.continuous = true;
    r.interimResults = true;
    r.lang = document.documentElement.lang || 'en';
    r.onstart = () => { running = true; };
    r.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (handled.has(i)) continue;
        const text = e.results[i][0] ? e.results[i][0].transcript : '';
        if (WORD.test(text)) { handled.add(i); fire(text); }
      }
    };
    r.onerror = (e) => {
      const err = e && e.error;
      if (err === 'not-allowed' || err === 'service-not-allowed') {
        wanted = false;
        label();
        setStatus('🎙️ No microphone access. Allow it in your browser settings to deploy by voice.', true);
      } else if (err === 'audio-capture') {
        wanted = false;
        label();
        setStatus('🎙️ No microphone found. Shouting at the screen will not help either.', true);
      } else if (err === 'network') {
        wanted = false;
        label();
        setStatus('🎙️ Speech recognition is unavailable right now. It is probably DNS.', true);
      }
      // 'no-speech' and 'aborted': onend restarts if still wanted.
    };
    r.onend = () => {
      running = false;
      if (!wanted || document.hidden) return;
      clearTimeout(restartTimer);
      restartTimer = setTimeout(start, 300);
    };
    return r;
  }

  function start() {
    if (!wanted || running) return;
    handled = new Set();
    try {
      if (!rec) rec = build();
      rec.start();
    } catch {
      // Already started or not allowed to start: try a fresh recognizer once.
      try { rec = build(); rec.start(); } catch {
        wanted = false;
        label();
        setStatus('🎙️ Could not start listening. Try tapping again.', true);
      }
    }
  }

  function stop() {
    clearTimeout(restartTimer);
    if (rec && running) { try { rec.stop(); } catch { /* already stopped */ } }
  }

  toggle.addEventListener('click', () => {
    wanted = !wanted;
    label();
    if (wanted) {
      setStatus('🎙️ Say "deploy" whenever you are ready to regret it.');
      start();
    } else {
      stop();
      setStatus('');
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else if (wanted) start();
  });

  label();
  const stage = document.querySelector('.stage') || document.body;
  const after = stage.querySelector('.board-toggle') || stage.querySelector('.corp-toggle') || stage.querySelector('.cd-toggle');
  if (after) after.insertAdjacentElement('afterend', toggle);
  else stage.insertBefore(toggle, stage.firstChild);
  out.parentNode.insertBefore(status, out);
})();
