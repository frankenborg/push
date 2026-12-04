// Tiny economy: successful deploys earn Uptime Coins (saved locally). Spend them on silly upgrades.
// Upgrades that help the odds set data-shop on the deploy button (a multiplier); game.js reads it.
(() => {
  const KEY = 'cronexcuse.shop';
  const btn = document.getElementById('deploy');
  const stats = document.querySelector('.stats');
  if (!btn || !stats) return;

  const ITEMS = [
    { id: 'golden', icon: '✨', name: 'Golden button', price: 15,
      desc: 'Shiny! Every success pays +1 extra coin. Looks expensive, is expensive.' },
    { id: 'coffee', icon: '☕', name: 'Extra coffee', price: 10,
      desc: 'A second mug. +5% deploy success. Hands now vibrate at 60 Hz.' },
    { id: 'intern', icon: '🧑‍🎓', name: 'A better intern', price: 20,
      desc: 'Reads the docs. Sometimes. +10% deploy success.' },
    { id: 'duck', icon: '🦆', name: 'Lucky rubber duck', price: 25,
      desc: 'Quacks for luck: 15% chance of a 5-coin jackpot on success, and 1 pity coin per outage.' },
  ];

  let state = { coins: 0, earned: 0, owned: {} };
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && typeof s === 'object') {
      if (typeof s.coins === 'number' && Number.isFinite(s.coins) && s.coins >= 0) state.coins = Math.floor(s.coins);
      if (typeof s.earned === 'number' && Number.isFinite(s.earned) && s.earned >= 0) state.earned = Math.floor(s.earned);
      if (s.owned && typeof s.owned === 'object') ITEMS.forEach((it) => { if (s.owned[it.id]) state.owned[it.id] = true; });
    }
  } catch { /* broke, but free */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ } };
  const has = (id) => !!state.owned[id];

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const box = el('section', 'shop');
  box.setAttribute('aria-label', 'Uptime Coin shop');
  const head = el('p', 'shop-head', '🪙 Uptime Coin shop');
  const wallet = el('p', 'shop-wallet');
  const coinsEl = el('b', 'shop-coins');
  const earnedEl = el('span', 'shop-earned');
  wallet.append('Wallet: ', coinsEl, ' ', earnedEl);
  const msg = el('p', 'shop-msg');
  msg.setAttribute('role', 'status');
  const list = el('ul', 'shop-list');
  const refs = {};
  ITEMS.forEach((it) => {
    const li = el('li', 'shop-item');
    const icon = el('span', 'shop-icon', it.icon);
    icon.setAttribute('aria-hidden', 'true');
    const text = el('div', 'shop-text');
    text.append(el('p', 'shop-name', it.name), el('p', 'shop-desc', it.desc));
    const buy = el('button', 'shop-buy');
    buy.type = 'button';
    buy.addEventListener('click', () => purchase(it));
    li.append(icon, text, buy);
    list.append(li);
    refs[it.id] = { li, buy };
  });
  box.append(head, wallet, msg, list);
  stats.insertAdjacentElement('afterend', box);

  function say(text) { msg.textContent = text; }

  function applyEffects() {
    let k = 1;
    if (has('coffee')) k *= 1.05;
    if (has('intern')) k *= 1.1;
    if (k !== 1) btn.dataset.shop = k.toFixed(3);
    else delete btn.dataset.shop;
    btn.classList.toggle('gilded', has('golden'));
  }

  function render() {
    coinsEl.textContent = `${state.coins} 🪙`;
    earnedEl.textContent = `(lifetime: ${state.earned})`;
    ITEMS.forEach((it) => {
      const r = refs[it.id];
      const owned = has(it.id);
      r.li.classList.toggle('owned', owned);
      if (owned) {
        r.buy.disabled = true;
        r.buy.textContent = 'Owned ✓';
        r.buy.setAttribute('aria-label', `${it.name}: owned`);
      } else {
        const afford = state.coins >= it.price;
        r.buy.disabled = !afford;
        r.buy.textContent = `${it.price} 🪙`;
        r.buy.setAttribute('aria-label', afford ? `Buy ${it.name} for ${it.price} coins` : `${it.name}: costs ${it.price} coins, you have ${state.coins}`);
      }
    });
    applyEffects();
  }

  function purchase(it) {
    if (has(it.id) || state.coins < it.price) return;
    state.coins -= it.price;
    state.owned[it.id] = true;
    save();
    render();
    const lines = {
      golden: '✨ The button is now golden. Finance has questions.',
      coffee: '☕ Extra coffee acquired. You can hear colours now.',
      intern: '🧑‍🎓 New intern hired. They wrote a test. A real one!',
      duck: '🦆 The lucky duck takes its place. It knows things.',
    };
    say(lines[it.id] || `Bought ${it.name}!`);
    box.classList.remove('ching');
    void box.offsetWidth;
    box.classList.add('ching');
  }

  document.addEventListener('cronexcuse:deploy', (e) => {
    const ok = !!(e.detail && e.detail.ok);
    let gain = 0, note = '';
    if (ok) {
      gain = 1 + (has('golden') ? 1 : 0);
      if (has('duck') && Math.random() < 0.15) { gain += 5; note = ' 🦆 Quack! Jackpot!'; }
    } else if (has('duck')) {
      gain = 1;
      note = ' 🦆 The duck slips you a pity coin.';
    }
    if (!gain) { say('Outage. No coins. The economy is in recession. 📉'); return; }
    state.coins += gain;
    state.earned += gain;
    save();
    render();
    say(`+${gain} Uptime ${gain === 1 ? 'Coin' : 'Coins'}!${note}`);
    box.classList.remove('ching');
    void box.offsetWidth;
    box.classList.add('ching');
  });

  say(state.earned ? 'Spend wisely. Or not. It is fake money.' : 'Successful deploys earn Uptime Coins. Go break… er, ship something.');
  render();
})();
