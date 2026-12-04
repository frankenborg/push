// Corporate Mode: rewrites the shown excuse into buzzword-heavy management language.
(() => {
  const KEY = 'cronexcuse.corporate';
  const out = document.getElementById('excuse');
  if (!out) return;
  let on = false;
  try { on = localStorage.getItem(KEY) === '1'; } catch { /* private mode */ }

  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  // Longer phrases first so they win over single words.
  const SWAPS = [
    [/it works on my machine/gi, 'the solution is fully validated in a local-first environment'],
    [/worked on my machine/gi, 'was fully validated in a local-first environment'],
    [/cron job/gi, 'automated cadence initiative'],
    [/the building/gi, 'our physical footprint'],
    [/on fire/gi, 'experiencing elevated thermal engagement'],
    [/self-aware/gi, 'empowered to self-direct'],
    [/took friday off/gi, 'pivoted to a four-day work week'],
    [/no more bugs/gi, 'zero open action items'],
    [/good news/gi, 'key takeaway'],
    [/outages?/gi, 'unplanned synergy event'],
    [/\bdatabase\b/gi, 'data asset'],
    [/\bDNS\b/g, 'our name-resolution vendor ecosystem'],
    [/\binterns?\b/gi, 'early-career talent'],
    [/\bbugs\b/gi, 'unscheduled features'],
    [/\bbug\b/gi, 'unscheduled feature'],
    [/\bdeleted\b/gi, 'sunsetted'],
    [/\bfailed\b/gi, 'delivered a learning opportunity'],
    [/\bfails\b/gi, 'delivers learning opportunities'],
    [/\bfailure\b/gi, 'learning opportunity'],
    [/\berrors\b/gi, 'non-optimal outcomes'],
    [/\berror\b/gi, 'non-optimal outcome'],
    [/\brollback\b/gi, 'strategic reversal'],
    [/\bprod\b/gi, 'the production value stream'],
    [/\bservers?\b/gi, 'infrastructure partner'],
    [/\bcloud\b/gi, 'cloud-native paradigm'],
    [/\bAPI\b/g, 'API-first offering'],
    [/\busers\b/gi, 'valued stakeholders'],
    [/\bmachine\b/gi, 'personal compute environment'],
    [/\bcoffee\b/gi, 'caffeine enablement program'],
    [/\btests\b/gi, 'quality gates'],
    [/\bcat\b/gi, 'feline contributor'],
    [/\bkeyboard\b/gi, 'input device'],
    [/\bfriday\b/gi, 'end-of-week delivery window'],
    [/\bpager\b/gi, 'real-time engagement device'],
    [/\bfire\b/gi, 'heat-related engagement'],
    [/\bproblem\b/gi, 'challenge'],
    [/\bbroke\b/gi, 'disrupted'],
    [/\bshipped\b/gi, 'delivered value'],
    [/\bdeployed\b/gi, 'operationalized'],
  ];

  const BAD_PRE = [
    'Per our latest stakeholder alignment:',
    'Circling back on today\u2019s deploy:',
    'In the spirit of radical transparency:',
    'Quick sync from leadership:',
    'Going forward, we want to be clear:',
  ];
  const BAD_POST = [
    'We are proactively leveraging an unplanned synergy event.',
    'Let\u2019s take this offline and circle back next quarter.',
    'This is not a failure; it is a learning opportunity.',
    'We remain laser-focused on moving the needle.',
    'Our north star metric is unchanged.',
    'A cross-functional tiger team will ideate on next steps.',
    'We are right-sizing our expectations accordingly.',
  ];
  const GOOD_PRE = [
    'Exciting news, team!',
    'Huge win for the org:',
    'Leadership is thrilled to share:',
    'Per our Q4 roadmap:',
  ];
  const GOOD_POST = [
    'Let\u2019s celebrate this win and immediately raise targets.',
    'Great alignment across all verticals.',
    'This deliverable is now fully synergized.',
    'Please update your OKRs to reflect this paradigm shift.',
    'Bonuses remain under review.',
  ];

  function keepCase(src, rep) {
    if (/^[A-Z]/.test(src) && !/^[A-Z]{2,}$/.test(src)) return rep.charAt(0).toUpperCase() + rep.slice(1);
    return rep;
  }

  function corporatize(text, ok) {
    const m = /\s*\(deploy #\d+\)\s*$/.exec(text);
    const tail = m ? ' ' + m[0].trim() : '';
    let t = (m ? text.slice(0, m.index) : text)
      .replace(/^[^A-Za-z“"']+/, '')
      .replace(/^(Outage|Cat on keyboard)\.?:?\s*/i, '')
      .replace(/\s+\/\s+/g, '; ')
      .trim();
    SWAPS.forEach(([re, rep]) => { t = t.replace(re, (w) => keepCase(w, rep)); });
    if (t) t = t.charAt(0).toUpperCase() + t.slice(1);
    if (t && !/[.!?…”"]$/.test(t)) t += '.';
    const pre = pick(ok ? GOOD_PRE : BAD_PRE);
    const post = pick(ok ? GOOD_POST : BAD_POST);
    return `💼 ${pre} ${t ? t + ' ' : ''}${post}${tail}`;
  }

  let orig = '', shown = '';

  function isResult() { return out.classList.contains('ok') || out.classList.contains('bad'); }

  function rewrite() {
    if (!isResult()) return;
    if (out.textContent === shown && shown) return; // already ours
    orig = out.textContent;
    shown = corporatize(orig, out.classList.contains('ok'));
    out.textContent = shown;
    out.classList.add('corp');
  }

  function restore() {
    if (shown && out.textContent === shown && orig) out.textContent = orig;
    out.classList.remove('corp');
    shown = '';
  }

  // Registered after the other features, so they still read the original excuse first.
  document.addEventListener('cronexcuse:deploy', () => {
    shown = '';
    out.classList.remove('corp');
    if (on) rewrite();
  });

  // Toggle button
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'corp-toggle';
  function label() {
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.textContent = on ? '💼 Corporate Mode: ON' : '💼 Corporate Mode';
    btn.setAttribute('aria-label', on ? 'Corporate Mode is on. Tap to hear plain excuses again.' : 'Turn on Corporate Mode: excuses in management speak');
  }
  btn.addEventListener('click', () => {
    on = !on;
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* private mode */ }
    label();
    if (on) rewrite(); else restore();
  });
  label();

  const stage = document.querySelector('.stage') || document.body;
  const after = stage.querySelector('.sound-toggle') || stage.querySelector('.pirate-toggle');
  if (after) after.insertAdjacentElement('afterend', btn);
  else stage.insertBefore(btn, stage.firstChild);
})();
