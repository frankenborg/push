// Typewriter: each excuse is typed out letter by letter, then a cursor blinks at the end.
// The element keeps its full text the whole time, so other features and screen readers read it normally.
(() => {
  const out = document.getElementById('excuse');
  if (!out) return;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const seg = typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
  const split = (t) => (seg ? Array.from(seg.segment(t), (s) => s.segment) : Array.from(t));
  const isResult = () => ['ok', 'bad', 'eaten'].some((c) => out.classList.contains(c));
  let timer = 0;

  function stop() {
    clearTimeout(timer);
    out.classList.remove('tw-typing');
    out.removeAttribute('data-tw');
  }

  function start() {
    stop();
    out.classList.remove('tw-done');
    const text = out.textContent || '';
    if (!isResult() || !text.trim()) return;
    if (calm.matches) { out.classList.add('tw-done'); return; }
    const parts = split(text);
    const step = Math.max(12, Math.min(38, 1800 / parts.length));
    out.style.setProperty('--tw-c', getComputedStyle(out).color);
    out.setAttribute('data-tw', '');
    out.classList.add('tw-typing');
    let i = 0;
    const tick = () => {
      i++;
      out.setAttribute('data-tw', parts.slice(0, i).join(''));
      if (i >= parts.length) {
        out.classList.remove('tw-typing');
        out.removeAttribute('data-tw');
        out.classList.add('tw-done');
        return;
      }
      const ch = parts[i - 1];
      timer = setTimeout(tick, /[.!?,;:…]/.test(ch) ? step * 4 : step);
    };
    timer = setTimeout(tick, step);
  }

  new MutationObserver(start).observe(out, { childList: true, characterData: true, subtree: true });
})();
