// Customer complaints inbox: every failed deploy brings furious mail from (fictional) customers.
(() => {
  const KEY = 'cronexcuse.inbox';
  const MAX = 40;
  const stage = document.querySelector('.stage');
  if (!stage) return;

  const COMPLAINTS = [
    ['Gérard, smart fridge owner', 'My fridge now only speaks French', 'Since your update my smart fridge refuses to speak anything but French. It calls my cheese "insuffisant". I did not consent to this.'],
    ['Brenda from Accounts', 'WHERE IS MY SPREADSHEET', 'I had 14 years of spreadsheets in your app. Now there is one cell. It says "lol". Please call me back IMMEDIATELY.'],
    ['A Very Concerned Grandma', 'The computer is shouting', 'Dear sir, my grandson set up your service and now the screen is red and it says ERROR 500. Is that a lot of errors? I have made tea.'],
    ['Dave (Premium Platinum Customer)', 'I PAY FOR THIS', 'I am on the Platinum plan. Platinum! My dashboard is loading for 45 minutes. My cat has given up waiting. So have I.'],
    ['Smart Toaster Owner', 'Toaster joined a botnet', 'My toaster now toasts only at 3 a.m. and sends packets to somewhere. My bread is fine. My internet is not.'],
    ['Kyle, startup founder', 'This is costing me synergy', 'My startup demo was today. Your outage turned my pitch deck into a 404. Investors thought it was performance art. One invested.'],
    ['Mrs. Pemberton', 'My doorbell now plays jazz', 'After your "small update" my smart doorbell plays smooth jazz at every passing pigeon. The neighbours have formed a committee.'],
    ['Anonymous Gamer', 'lag', 'lag lag lag lag lag. i was about to win. i was SO close. fix ur servers or i will write a very long forum post.'],
    ['Smart Thermostat Victim', 'My house is 35°C', 'The thermostat says it is "rolling back to summer". It is December. My plants are thriving. I am not.'],
    ['Professor Hilda Vance', 'Unacceptable, frankly', 'I have written 300 words of my complaint and your contact form deleted them. This is the shortened version. You know what you did.'],
    ['Robot Vacuum Owner', 'Vacuum is on strike', 'My robot vacuum refuses to clean and keeps displaying "DEPLOY FAILED". It has been sitting in the hallway, sulking, since noon.'],
    ['Tim, just Tim', 'Login says I do not exist', 'Your login page says my account does not exist. I have existed since 1987. I have documents. I am having an existential crisis.'],
    ['Wedding Planner Lucy', 'The wedding livestream', 'The bride walked down the aisle and your stream showed a spinning wheel. The groom cried. Not the good kind.'],
    ['Smart Lightbulb Household', 'Our lights do Morse code', 'All our lights now blink in Morse code. My son decoded it. It says "IT WAS DNS". We are frightened.'],
    ['Bernard (retired)', 'I want to speak to the manager of the internet', 'Your service is down AGAIN. I would like the name of whoever is in charge of the internet. I will be writing a letter.'],
    ['Coffee Shop Owner', 'Card machine is haunted', 'Our card reader now charges everyone €0.01 and says "thank you, kind stranger". We are losing money but gaining fans.'],
    ['Smart Car Owner', 'Car only drives in reverse', 'After your update my car insists on reversing everywhere. I went to work backwards. My boss said it was "on brand".'],
    ['The Book Club', 'Our reading list is gone', 'All 47 books in our reading list have been replaced by "Untitled Document (3)". We tried to read it. It is blank. We liked it.'],
    ['Smart Speaker Owner', 'Speaker answers only in haiku', 'I asked my speaker for the weather. It said: "cloudy skies today / the server is also down / bring an umbrella".'],
    ['Linda, PTA treasurer', 'Bake sale catastrophe', 'Your payment page crashed during the school bake sale. We had to accept payment in cupcakes. The economy has collapsed.'],
    ['Furious Fitness Fan', 'My step count reset to zero', 'I walked 30,000 steps today. Your app says 0. My watch says 0. My legs say otherwise. Fix it, I am tired.'],
    ['Smart Washing Machine Owner', 'Washer is spinning forever', 'My washing machine has been on the spin cycle for 9 hours. My socks have achieved orbit. Please advise.'],
    ['Someone\u2019s Uncle', 'Is the cloud raining?', 'My nephew says my photos are "in the cloud" and the cloud is "down". Is it raining photos somewhere? Can I go get them?'],
    ['Margaret, very calm', 'I am not angry', 'I am not angry. I am simply disappointed. Also my smart oven has locked itself and is preheating to 400° for no reason. Now I am angry.'],
  ];
  const ANGER = ['😠', '😠😠', '😡😡', '🤬🤬🤬', '🔥🤬🔥'];

  let mail = [];
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (v && Array.isArray(v.mail)) {
      mail = v.mail.filter((m) => m && typeof m.i === 'number' && COMPLAINTS[m.i] && typeof m.t === 'number')
        .map((m) => ({ i: m.i, t: m.t, a: Math.max(0, Math.min(ANGER.length - 1, Math.floor(Number(m.a) || 0))), read: !!m.read }))
        .slice(0, MAX);
    }
  } catch { /* empty inbox */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ mail })); } catch { /* private mode */ } };

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const box = el('section', 'inbox');
  box.setAttribute('aria-label', 'Customer complaints inbox');
  const head = el('p', 'inbox-head');
  const badge = el('span', 'inbox-badge');
  head.append(el('span', '', '📥 Customer complaints'), badge);
  const sub = el('p', 'inbox-sub');
  sub.setAttribute('role', 'status');
  const actions = el('div', 'inbox-actions');
  const readAll = el('button', 'inbox-btn', '✅ Mark all read');
  readAll.type = 'button';
  const clear = el('button', 'inbox-btn', '🗑️ Empty inbox');
  clear.type = 'button';
  actions.append(readAll, clear);
  const list = el('ul', 'inbox-list');
  box.append(head, sub, actions, list);
  stage.append(box);

  const open = new Set();

  function ago(t) {
    const s = Math.max(0, Math.round((Date.now() - t) / 1000));
    if (s < 60) return 'just now';
    const m = Math.round(s / 60);
    if (m < 60) return `${m} min ago`;
    const h = Math.round(m / 60);
    if (h < 24) return `${h} h ago`;
    return `${Math.round(h / 24)} d ago`;
  }

  function render() {
    const unread = mail.filter((m) => !m.read).length;
    badge.hidden = unread === 0;
    badge.textContent = String(unread);
    badge.setAttribute('aria-label', `${unread} unread`);
    sub.textContent = mail.length
      ? `${mail.length} ${mail.length === 1 ? 'complaint' : 'complaints'}, ${unread} unread. Customer satisfaction: ${unread > 5 ? 'molten' : unread ? 'simmering' : 'merely annoyed'}.`
      : 'Inbox zero. Enjoy it. It will not last.';
    readAll.disabled = unread === 0;
    clear.disabled = mail.length === 0;
    list.textContent = '';
    if (!mail.length) {
      list.append(el('li', 'inbox-empty', 'No complaints yet. Fail a deploy and the customers will find you.'));
      return;
    }
    mail.forEach((m) => {
      const [from, subject, body] = COMPLAINTS[m.i];
      const id = `${m.t}-${m.i}`;
      const li = el('li', 'inbox-mail' + (m.read ? '' : ' unread'));
      const item = el('button', 'inbox-item');
      item.type = 'button';
      const isOpen = open.has(id);
      item.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      const top = el('span', 'inbox-top');
      top.append(el('span', 'inbox-from', from), el('span', 'inbox-time', ago(m.t)));
      const anger = el('span', 'inbox-anger', ANGER[m.a]);
      anger.setAttribute('aria-label', `Anger level ${m.a + 1} of ${ANGER.length}`);
      item.append(top, el('span', 'inbox-subject', 'Re: ' + subject), anger);
      const text = el('p', 'inbox-body', body);
      text.hidden = !isOpen;
      item.addEventListener('click', () => {
        if (open.has(id)) open.delete(id); else open.add(id);
        m.read = true;
        save();
        render();
      });
      li.append(item, text);
      list.append(li);
    });
  }

  let last = -1;
  function arrive(streak) {
    let i;
    do { i = Math.floor(Math.random() * COMPLAINTS.length); } while (i === last && COMPLAINTS.length > 1);
    last = i;
    const a = Math.min(ANGER.length - 1, Math.floor(Math.random() * 2) + Math.floor(streak / 3));
    mail.unshift({ i, t: Date.now(), a, read: false });
  }

  let streak = 0;
  document.addEventListener('cronexcuse:deploy', (e) => {
    const ok = !!(e.detail && e.detail.ok);
    if (ok) { streak = 0; return; }
    streak++;
    arrive(streak);
    if (Math.random() < 0.3) arrive(streak);
    mail = mail.slice(0, MAX);
    save();
    render();
    box.classList.remove('ping');
    void box.offsetWidth;
    box.classList.add('ping');
  });

  readAll.addEventListener('click', () => { mail.forEach((m) => { m.read = true; }); save(); render(); });
  clear.addEventListener('click', () => { mail = []; open.clear(); save(); render(); });

  render();
  setInterval(() => { if (mail.length) render(); }, 60000);
})();
