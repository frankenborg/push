// Post-mortem generator: after a failed deploy, write a very formal, very ridiculous incident report.
(() => {
  const stats = document.querySelector('.stats');
  const out = document.getElementById('excuse');
  if (!stats || !out) return;

  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const shuffle = (list) => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const SEVERITY = ['SEV-1 (catastrophic)', 'SEV-0 (existential)', 'SEV-2 (spicy)', 'SEV-∞ (we ran out of numbers)', 'SEV-🔥 (on fire, literally)'];
  const STATUS = ['Resolved (allegedly)', 'Ongoing, but we stopped looking', 'Mitigated by closing the laptop', 'Resolved by itself, nobody knows how'];
  const IMPACT = [
    'All users, plus two who were just browsing. One user was in the middle of something important.',
    'Production was unavailable for 47 minutes, or one standup.',
    'The status page also went down, so technically nobody knew.',
    'Revenue impact: estimated at "a lot". Morale impact: higher.',
    'The CEO noticed. This is the main impact.',
  ];
  const TIMELINE = [
    'Deploy button pressed with great confidence.',
    'First alert fires. Assumed to be a false alarm.',
    'Second alert fires. Also assumed to be a false alarm.',
    'On-call engineer acknowledges page from the shower.',
    'Someone types "is prod down?" in the team chat. Twelve 👀 reactions.',
    'Dashboard turns a colour nobody had seen before.',
    'Rollback attempted. Rollback also deployed to prod. Rollback also fails.',
    'Incident channel created. Renamed three times.',
    'DNS blamed. Investigation shows DNS was fine. DNS blamed anyway.',
    'The goat is consulted. The goat bleats.',
    'Kevin joins the call. Kevin leaves the call.',
    'Someone suggests "turning it off and on again". It is tried. It is off now.',
    'Coffee machine also fails. Incident upgraded.',
    'Intern found holding the power cable. Intern denies everything.',
    'Root cause identified. Root cause then un-identified.',
    'Service recovers on its own. Team takes credit.',
  ];
  const CAUSES = [
    'A single semicolon, placed with malicious intent, in a file nobody has opened since 2017.',
    'A cron job scheduled for "0 3 * * *" interpreted the asterisks as a cry for help.',
    'The cloud was, upon inspection, just someone else\u2019s computer. That someone turned it off to save energy.',
    'Mercury entered retrograde at the exact millisecond of the deploy. We have the logs.',
    'A cosmic ray flipped one bit. Unfortunately, it was the bit labelled "production: true".',
    'The config file was valid YAML, and also a valid haiku. The parser chose the haiku.',
    'The cat walked over the keyboard and typed "rm" with perfect technique.',
    'A dependency of a dependency of a dependency was replaced with a picture of a horse.',
    'Timezones. Specifically, the server believed it was Friday in a timezone that does not exist.',
    'The database was "just resting its eyes". It had not slept in 400 days.',
    'Someone said "what could possibly go wrong" out loud, near the servers.',
  ];
  const ACTIONS = [
    'Ban Fridays. Owner: Calendar team. Due: never (it is always nearly Friday).',
    'Replace all servers with a single, more reliable server. Owner: Finance.',
    'Add a second DEPLOY button that asks "are you sure?" in a disappointed tone.',
    'Hire a goat as Head of Reliability. Pay in hay. Owner: HR.',
    'Wrap the entire codebase in one try/catch. Catch: pray.',
    'Write unit tests. Status: carried over from the last 14 post-mortems.',
    'Rename "production" to "staging" so outages are no longer outages.',
    'Install a smoke detector in the CI pipeline.',
    'Schedule a meeting to discuss why there are so many meetings about incidents.',
    'Laminate the runbook so tears do not smudge it.',
    'Move DNS to a cave where it can think about what it did.',
    'Give the intern a smaller keyboard.',
    'Place a rubber duck on every desk. Ducks to be reviewed quarterly.',
    'Purchase 12 more monitors to watch the same red graph from more angles.',
    'Stop pressing the big red button. (Rejected: the button is the product.)',
  ];
  const AUTHORS = ['The Incident Commander (self-appointed)', 'Whoever was on call (sorry)', 'The Blameless Culture Committee, which blames you',
    'A very tired SRE', 'The goat, dictated'];
  const STAMPS = ['Blameless*', 'Confidential', 'Do not read', 'Approved by legal'];

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const box = el('section', 'pm');
  box.hidden = true;
  box.setAttribute('aria-label', 'Post-mortem generator');
  const head = el('p', 'pm-head', '📝 Incident post-mortem');
  const btn = el('button', 'pm-btn', '📝 Write post-mortem');
  btn.type = 'button';
  const doc = el('article', 'pm-doc');
  doc.hidden = true;
  doc.setAttribute('aria-live', 'polite');
  box.append(head, btn, doc);
  stats.parentNode.insertBefore(box, stats);

  let incident = null;
  const pad = (n) => String(n).padStart(2, '0');
  const hhmm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

  function write() {
    if (!incident) return;
    doc.textContent = '';
    const id = `INC-${incident.total}-${Math.floor(1000 + Math.random() * 9000)}`;
    doc.append(el('span', 'pm-stamp', pick(STAMPS)));
    doc.append(el('p', 'pm-title', `Incident Report ${id}`));
    doc.append(el('p', 'pm-meta', `Severity: ${pick(SEVERITY)} · Status: ${pick(STATUS)} · Deploy #${incident.total}`));

    doc.append(el('h3', '', 'Summary'));
    const summary = incident.excuse ? `At ${hhmm(incident.at)} a routine deploy to production did not go routinely. Initial report: "${incident.excuse}"` :
      `At ${hhmm(incident.at)} a routine deploy to production did not go routinely.`;
    doc.append(el('p', '', summary));

    doc.append(el('h3', '', 'Impact'));
    doc.append(el('p', '', pick(IMPACT)));

    doc.append(el('h3', '', 'Timeline'));
    const tl = el('ul');
    const steps = [TIMELINE[0], ...shuffle(TIMELINE.slice(1, -1)).slice(0, 4), TIMELINE[TIMELINE.length - 1]];
    let t = incident.at.getTime();
    steps.forEach((s, i) => {
      if (i) t += (1 + Math.floor(Math.random() * 14)) * 60000;
      const li = el('li');
      li.append(el('span', 'pm-time', hhmm(new Date(t))), ' ' + s);
      tl.append(li);
    });
    doc.append(tl);

    doc.append(el('h3', '', 'Root cause'));
    doc.append(el('p', '', pick(CAUSES)));

    doc.append(el('h3', '', 'Action items'));
    const ai = el('ol');
    shuffle(ACTIONS).slice(0, 4).forEach((a) => ai.append(el('li', '', a)));
    doc.append(ai);

    doc.append(el('p', 'pm-sign', `Signed, ${pick(AUTHORS)}. *This post-mortem is blameless. It was you.`));
    doc.hidden = false;
    doc.classList.remove('fresh');
    void doc.offsetWidth;
    doc.classList.add('fresh');
    btn.textContent = '📝 Rewrite post-mortem';
  }

  btn.addEventListener('click', write);

  document.addEventListener('cronexcuse:deploy', (e) => {
    const ok = !!(e.detail && e.detail.ok);
    if (ok) { box.hidden = true; incident = null; return; }
    const total = (e.detail && e.detail.total) || 1;
    const excuse = (out.textContent || '').replace(/\s*\(deploy #\d+\)\s*$/, '').replace(/^[^A-Za-z“"']+/, '').trim();
    incident = { total, at: new Date(), excuse };
    doc.hidden = true;
    doc.textContent = '';
    btn.textContent = '📝 Write post-mortem';
    box.hidden = false;
  });
})();
