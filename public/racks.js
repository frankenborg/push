// Singing server racks: a tiny SVG row of racks. After a successful deploy, the lights dance in rhythm.
(() => {
  const stats = document.querySelector('.stats');
  if (!stats) return;
  const NS = 'http://www.w3.org/2000/svg';
  const RACKS = 5, UNITS = 4, LEDS = 3;
  const RW = 52, GAP = 12, UH = 16, TOP = 6;
  const W = RACKS * RW + (RACKS - 1) * GAP;
  const H = TOP * 2 + UNITS * (UH + 4) + 4;
  const SONGS = [
    '🎶 The racks are singing. Uptime has never sounded so good.',
    '🎵 Blinkenlights in perfect harmony.',
    '🎶 Rack 3 is doing the solo again.',
    '🎵 A cappella in the data centre. Beautiful.',
    '🎶 The fans are humming along. Literally.',
  ];
  const SULKS = [
    '🚨 The racks hit a wrong note.',
    '🚨 The choir has walked off stage.',
    '🚨 Rack 2 forgot the lyrics.',
  ];
  const IDLE = 'Five racks, humming quietly. Ship something good and they will sing.';
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const svgEl = (tag, attrs) => { const e = document.createElementNS(NS, tag); Object.entries(attrs || {}).forEach(([k, v]) => e.setAttribute(k, String(v))); return e; };

  const box = document.createElement('section');
  box.className = 'racks';
  box.setAttribute('aria-label', 'Server racks');
  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'racks-svg', 'aria-hidden': 'true', focusable: 'false' });
  for (let r = 0; r < RACKS; r++) {
    const x = r * (RW + GAP);
    const g = svgEl('g', { class: 'racks-rack' });
    g.style.setProperty('--b', (r % 2 ? 0.25 : 0) + 's');
    g.append(svgEl('rect', { x: x + 1, y: 1, width: RW - 2, height: H - 2, rx: 4, class: 'racks-frame' }));
    for (let u = 0; u < UNITS; u++) {
      const y = TOP + u * (UH + 4);
      g.append(svgEl('rect', { x: x + 5, y, width: RW - 10, height: UH, rx: 2, class: 'racks-unit' }));
      for (let v = 0; v < 3; v++) {
        const vx = x + RW - 22 + v * 5;
        g.append(svgEl('line', { x1: vx, y1: y + 4, x2: vx, y2: y + UH - 4, class: 'racks-vent' }));
      }
      for (let l = 0; l < LEDS; l++) {
        const led = svgEl('circle', { cx: x + 11 + l * 7, cy: y + UH / 2, r: 2.4, class: 'racks-led' + ((r + u + l) % 3 === 0 ? ' amber' : '') });
        led.style.setProperty('--dur', (1.6 + Math.random() * 2.4).toFixed(2) + 's');
        led.style.setProperty('--idle', (-Math.random() * 4).toFixed(2) + 's');
        // A diagonal wave that rolls across the row on the beat.
        led.style.setProperty('--w', (((r + u + l) % 4) * 0.125).toFixed(3) + 's');
        g.append(led);
      }
    }
    svg.append(g);
  }
  const cap = document.createElement('p');
  cap.className = 'racks-cap';
  cap.setAttribute('role', 'status');
  cap.textContent = IDLE;
  box.append(svg, cap);
  stats.parentNode.insertBefore(box, stats);

  let timer = 0;
  function play(cls, text, ms) {
    box.classList.remove('singing', 'sulking');
    void box.offsetWidth;
    box.classList.add(cls);
    cap.textContent = text;
    clearTimeout(timer);
    timer = setTimeout(() => { box.classList.remove(cls); cap.textContent = IDLE; }, ms);
  }

  document.addEventListener('cronexcuse:deploy', (e) => {
    const ok = !!(e.detail && e.detail.ok);
    if (ok) play('singing', pick(SONGS), 4600);
    else play('sulking', pick(SULKS), 1800);
  });
})();
