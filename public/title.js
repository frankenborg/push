// Daily absurd slogan: the browser tab title changes every day.
// Same slogan for everyone on the same date. Preview a specific one with ?slogan=N.
(() => {
  const BRAND = 'CRON.EXCUSE';
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const SLOGANS = [
    'Disrupting Uptime Since {yesterday}',
    'Blockchain for Your Outages',
    'Uber, but for Rollbacks',
    'Move Fast and Break Prod',
    'Synergizing Downtime at Scale',
    'Your Pager, Reimagined',
    'Serverless, and Also Working-less',
    'AI-Powered Excuses, Human-Powered Panic',
    'Zero Downtime* (*Terms Apply)',
    'Making DNS Everyone\u2019s Problem',
    'The Cloud, but Lower',
    'Shipping Bugs at the Speed of Thought',
    'Agile Outages for Modern Teams',
    'Five Nines (Not Consecutive)',
    'Democratizing the 3 a.m. Incident Call',
    'Series Z Funded, Pre-Revenue, Post-Uptime',
    'We Put the "Ops" in "Oops"',
    'Netflix for Stack Traces',
    'Hyper-Scaling Since {day} Lunch',
    'Pivoting to Prod, Again',
    'Cron Jobs as a Lifestyle',
    'Web 4.0: Now With Fewer Servers',
    'Crowdsourcing Root Causes Since {yesterday}',
    'Revolutionizing the Friday Deploy',
    'Bespoke Artisanal 500 Errors',
    'Tinder for Merge Conflicts',
    'Carbon-Neutral Outages, Hand-Crafted',
    'Our Kubernetes Has Kubernetes',
    'Thought Leaders in Rollback Strategy',
    'Unicorn Status, Horse Infrastructure',
    'It Works on Our Machine\u2122',
    'Redefining "Production Ready" Since {day}',
  ];

  let force = null;
  try {
    const v = new URLSearchParams(location.search).get('slogan');
    if (v !== null && /^\d+$/.test(v)) force = Number(v) % SLOGANS.length;
  } catch { /* old browser */ }

  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

  let lastKey = '';
  function update() {
    const now = new Date();
    const key = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
    if (key === lastKey && force === null) return;
    lastKey = key;
    const i = force !== null ? force : hash('slogan|' + key) % SLOGANS.length;
    const text = SLOGANS[i]
      .replace(/\{day\}/g, DAYS[now.getDay()])
      .replace(/\{yesterday\}/g, DAYS[(now.getDay() + 6) % 7]);
    document.title = `${BRAND} \u00b7 ${text}`;
    if (force !== null) force = null;
  }

  update();
  setInterval(update, 60000);
})();
