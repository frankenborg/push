// Pirate mode: translates every message on the page into pirate speak. Arr.
(() => {
  const KEY = 'cronexcuse.pirate';
  let on = false;
  try { on = localStorage.getItem(KEY) === '1'; } catch { /* landlubber browser */ }

  const WORDS = {
    hello: 'ahoy', hi: 'ahoy', hey: 'ahoy', yes: 'aye', you: 'ye', your: 'yer', "you're": 'ye be', yours: 'yers',
    my: 'me', is: 'be', are: 'be', am: 'be', "it's": "'tis", the: "th'", of: "o'", for: 'fer', and: "an'",
    friend: 'matey', friends: 'mateys', money: 'doubloons', server: 'ship', servers: 'ships', prod: "th' seas",
    user: 'landlubber', users: 'landlubbers', intern: 'cabin boy', interns: 'cabin boys', cto: "Cap'n", boss: "cap'n",
    manager: 'quartermaster', team: 'crew', engineer: 'deckhand', engineers: 'deckhands', bug: 'barnacle', bugs: 'barnacles',
    error: 'mutiny', errors: 'mutinies', outage: 'shipwreck', outages: 'shipwrecks', stop: 'avast', there: 'thar',
    over: "o'er", never: "ne'er", ever: "e'er", before: 'afore', them: "'em", nothing: 'naught', everyone: 'all hands',
    great: 'grand', wow: 'blimey', oh: 'arr', really: 'truly', think: 'reckon', quickly: 'smartly', computer: 'spyglass',
    laptop: 'spyglass', building: 'galleon', fire: 'cannon fire', cool: 'shipshape', okay: 'shipshape', fine: 'shipshape',
    deployed: 'launched', shipped: 'set sail', storm: 'squall', storms: 'squalls', coffee: 'grog', tests: 'sea trials',
  };
  const NO_ING = new Set(['thing', 'things', 'king', 'ring', 'sing', 'bring', 'string', 'spring', 'wing', 'sting', 'swing', 'ping', 'during', 'nothing', 'something', 'anything', 'everything']);
  const PHRASES = [
    [/just resting its eyes/gi, "sleepin' with th' fishes"],
    [/good news/gi, "good tidin's"],
    [/on-call/gi, 'on-watch'],
  ];
  const SHOUTS = [' Arr!', ' Yo ho ho!', ' Shiver me timbers!', ' Avast!', ' Blimey!', ' Arrr, matey!'];

  const hash = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };

  function matchCase(src, rep) {
    if (src.length > 1 && src === src.toUpperCase() && /[A-Z]/.test(src)) return rep.toUpperCase();
    if (/^[A-Z]/.test(src)) return rep.charAt(0).toUpperCase() + rep.slice(1);
    return rep;
  }

  function translate(text) {
    if (!/[A-Za-z]/.test(text)) return text;
    let t = text;
    PHRASES.forEach(([re, rep]) => { t = t.replace(re, (m) => matchCase(m, rep)); });
    t = t.replace(/[A-Za-z]+(?:['’][A-Za-z]+)?/g, (w) => {
      const key = w.toLowerCase().replace('’', "'");
      if (Object.prototype.hasOwnProperty.call(WORDS, key)) return matchCase(w, WORDS[key]);
      const m = /^([A-Za-z]{3,})ing$/i.exec(w);
      if (m && !NO_ING.has(key)) return m[1] + (w === w.toUpperCase() ? "IN'" : "in'");
      return w;
    });
    const words = t.trim().split(/\s+/).length;
    const h = hash(text);
    if (words >= 5 && h % 2 === 0) t = t.replace(/\s*$/, (end) => SHOUTS[h % SHOUTS.length] + end);
    return t;
  }

  const store = new WeakMap(); // text node -> { orig, out }

  function skip(node) {
    const p = node.parentElement;
    if (!p) return true;
    return !!p.closest('script, style, noscript, .franken-foot, .pirate-toggle');
  }

  function handle(node) {
    if (skip(node)) return;
    const cur = node.data;
    let rec = store.get(node);
    if (rec && cur === rec.out) return; // already ours
    rec = { orig: cur, out: cur };
    store.set(node, rec);
    if (!on || !cur.trim()) return;
    rec.out = translate(rec.orig);
    if (rec.out !== cur) node.data = rec.out;
  }

  function walk(root, fn) {
    if (root.nodeType === Node.TEXT_NODE) { fn(root); return; }
    if (root.nodeType !== Node.ELEMENT_NODE) return;
    const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = it.nextNode())) fn(n);
  }

  function restore(node) {
    const rec = store.get(node);
    if (rec && node.data === rec.out && rec.out !== rec.orig) node.data = rec.orig;
    store.delete(node);
  }

  const observer = new MutationObserver((list) => {
    if (!on) return;
    list.forEach((m) => {
      if (m.type === 'characterData') handle(m.target);
      else m.addedNodes.forEach((n) => walk(n, handle));
    });
  });

  const origTitle = document.title;

  // Toggle button
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'pirate-toggle';
  const stage = document.querySelector('.stage') || document.body;
  stage.insertBefore(btn, stage.firstChild);

  function label() {
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.textContent = on ? '🏴‍☠️ Pirate mode: arr, ON' : '🏴‍☠️ Pirate mode';
    btn.setAttribute('aria-label', on ? 'Pirate mode is on. Tap to speak plain English again.' : 'Turn on pirate mode');
  }

  function apply() {
    label();
    if (on) {
      document.documentElement.classList.add('pirate');
      walk(document.body, handle);
      document.title = translate(origTitle);
      observer.observe(document.body, { subtree: true, childList: true, characterData: true });
    } else {
      observer.disconnect();
      document.documentElement.classList.remove('pirate');
      walk(document.body, restore);
      document.title = origTitle;
    }
  }

  btn.addEventListener('click', () => {
    on = !on;
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* private mode */ }
    apply();
  });

  apply();
})();
