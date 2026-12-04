// Banana for scale: a banana next to the Uptime stat. Its size depends on the uptime percentage.
(() => {
  const dd = document.getElementById('s-up');
  if (!dd || !dd.parentElement) return;
  const cell = dd.parentElement;
  cell.classList.add('banana-cell');

  const wrap = document.createElement('div');
  wrap.className = 'banana-wrap';
  dd.parentNode.insertBefore(wrap, dd);
  wrap.append(dd);
  const banana = document.createElement('span');
  banana.className = 'banana';
  banana.setAttribute('role', 'img');
  banana.textContent = '🍌';
  wrap.append(banana);
  const cap = document.createElement('p');
  cap.className = 'banana-cap';
  cap.setAttribute('aria-hidden', 'true');
  cap.textContent = 'banana for scale';
  cell.append(cap);

  function uptime() {
    try {
      const s = JSON.parse(localStorage.getItem('cronexcuse.stats') || '{}');
      if (s && typeof s.total === 'number' && s.total > 0 && typeof s.ok === 'number') {
        return Math.max(0, Math.min(100, Math.round((s.ok / s.total) * 100)));
      }
    } catch { /* no stats yet */ }
    return 100;
  }

  function render() {
    const p = uptime();
    const px = Math.round(8 + p * 0.32); // 8px at 0%, 40px at 100%
    banana.style.setProperty('--banana', px + 'px');
    const mood = p >= 90 ? 'a mighty banana' : p >= 50 ? 'a respectable banana' : p >= 20 ? 'a sad little banana' : 'a banana crumb';
    banana.setAttribute('aria-label', `Banana for scale: ${mood}, sized for ${p}% uptime`);
    banana.title = `Banana for scale (${p}% uptime)`;
  }

  document.addEventListener('cronexcuse:deploy', render);
  document.addEventListener('cronexcuse:rollback', render);
  render();
})();
