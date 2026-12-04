// Lava lamp background: a fixed layer of soft blobs behind the page.
// Placed outside <body> so the failure shake (a transform on body) does not move it.
(() => {
  if (document.querySelector('.lava')) return;
  const layer = document.createElement('div');
  layer.className = 'lava';
  layer.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 6; i++) {
    const b = document.createElement('span');
    b.className = 'lava-blob';
    layer.append(b);
  }
  document.documentElement.insertBefore(layer, document.body);
})();
