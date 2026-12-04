// April Fools: on April 1st everything goes Comic Sans and the excuses SHOUT.
// Preview on any day with ?april=1 in the URL.
(() => {
  const now = new Date();
  let force = false;
  try { force = new URLSearchParams(location.search).get('april') === '1'; } catch { /* old browser */ }
  if (force || (now.getMonth() === 3 && now.getDate() === 1)) {
    document.documentElement.classList.add('april-fools');
  }
})();
