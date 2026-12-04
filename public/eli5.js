// ELI5: a button under the excuse that rewrites it for a five-year-old.
(() => {
  const out = document.getElementById('excuse');
  if (!out) return;

  const RULES = [
    [/god mode|divine/i, ['A magic wizard waved a wand and everything worked. Wizards are cheating, but shh. 🪄']],
    [/goat|munch|chomp|eaten/i, ['A goat ate the homework. Really! Goats eat everything. 🐐']],
    [/\bcat\b|feline|purr|kkkk/i, ['A kitty sat on the computer. Now the computer only wants to nap. 🐱', 'The kitty walked on the buttons and pressed all of them. Bad kitty. Cute kitty.']],
    [/ghost|haunt|boo\b/i, ['A friendly ghost is playing hide and seek with the computer. The ghost is winning. 👻']],
    [/\bDNS\b|name-resolution|record/i, ['The computer forgot everybody\u2019s names, so nobody could find their friends. 📛', 'The phone book got lost, so the computers couldn\u2019t call each other.']],
    [/database|data asset/i, ['The big toy box fell asleep and won\u2019t open until it has had its nap. 🧸']],
    [/cron|automated cadence|midnight|noon/i, ['The alarm clock robot rang at the wrong time and then went outside to play. ⏰']],
    [/intern|early-career/i, ['The new helper tidied up all the toys, and now nobody knows where anything is. 🧹']],
    [/my machine|my box|local-first/i, ['It worked in your bedroom, but not in the big playroom. Rooms are funny like that. 🏠']],
    [/deleted|sunsetted|is gone/i, ['Somebody put all the toys in the bin. Oops. 🗑️']],
    [/fire|burning|thermal|heat/i, ['The computer got too hot, like soup you have to blow on before eating. 🍲']],
    [/mercury|retrograde|moon|stars/i, ['The stars in the sky said no today. Stars can be grumpy too. ⭐']],
    [/rollback|backup|strategic reversal/i, ['We tried to put the toys back where they were, but we forgot where that was. 🧩']],
    [/tests?\b|quality gates/i, ['Nobody checked if the new toy worked before giving it to everybody. 🎁']],
    [/pager|on-call|three|3 a\.m/i, ['A beeper woke up a grown-up in the middle of the night, and they were VERY grumpy. 📟']],
    [/cloud|region/i, ['The computer lives in a cloud, and the cloud floated away. ☁️']],
    [/\bAPI\b|server|cluster|infrastructure/i, ['The computers stopped talking to each other, like friends after a fight about crayons. 🖍️']],
    [/friday|end-of-week|weekend/i, ['It was almost the weekend, and the computer wanted to go home too. 🎒']],
    [/stack trace|yaml|bug|error|leak/i, ['There was a tiny bug in the computer. Not a real bug. A pretend one. It was still very naughty. 🐛']],
    [/coffee|caffeine/i, ['The grown-ups ran out of their special brown drink and forgot how to computer. ☕']],
  ];
  const BAD = [
    'The computer got sleepy and dropped all its toys. 😴',
    'The computer fell over and needs a hug and a plaster. 🩹',
    'Somebody pushed the big red button and the computer said "no thank you". 🙅',
    'The computer had a tantrum and won\u2019t come out of its room. 😤',
    'All the little computer people tripped over each other at once. 🤸',
  ];
  const GOOD = [
    'Yay! The computer did its job and everybody clapped. 🎉',
    'The computer was a good computer today. It gets a gold star. ⭐',
    'Everything worked! Nobody knows why. Let\u2019s have a snack. 🍪',
  ];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  function eli5(text, ok) {
    const m = /\s*\(deploy #\d+\)\s*$/.exec(text);
    const body = m ? text.slice(0, m.index) : text;
    const rule = RULES.find(([re]) => re.test(body));
    const line = rule ? pick(rule[1]) : pick(ok ? GOOD : BAD);
    return '🧸 Like you\u2019re five: ' + line;
  }

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'eli5-btn';
  let orig = '', shown = '';

  function isResult() {
    return out.classList.contains('ok') || out.classList.contains('bad') || out.classList.contains('eaten');
  }
  function label() {
    const on = !!shown && out.textContent === shown;
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.textContent = on ? '🧑‍💼 Explain like a grown-up' : '🧸 Explain like I\u2019m five';
    btn.disabled = !isResult();
    btn.setAttribute('aria-label', btn.disabled ? 'Explain like I\u2019m five: deploy first to get an excuse' :
      on ? 'Show the original excuse again' : 'Explain this excuse like I\u2019m five');
  }

  btn.addEventListener('click', () => {
    if (!isResult()) return;
    if (shown && out.textContent === shown) {
      out.textContent = orig;
      out.classList.remove('eli5', 'pop');
      shown = '';
    } else {
      orig = out.textContent;
      const ok = out.classList.contains('ok');
      shown = eli5(orig, ok);
      out.textContent = shown;
      out.classList.remove('pop');
      void out.offsetWidth;
      out.classList.add('eli5', 'pop');
    }
    label();
  });

  document.addEventListener('cronexcuse:deploy', () => {
    shown = '';
    orig = '';
    out.classList.remove('eli5', 'pop');
    label();
  });

  new MutationObserver(label).observe(out, { attributes: true, attributeFilter: ['class'], childList: true, characterData: true, subtree: true });

  out.insertAdjacentElement('afterend', btn);
  label();
})();
