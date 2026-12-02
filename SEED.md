# CRON.EXCUSE — seed genome

A one-button developer game around a giant **DEPLOY TO PROD** button. Every press launches a deploy that ends in glorious
success or (much more often) catastrophic failure with an absurd excuse. It is a joke app that the crowd keeps making funnier.

## Spirit
- Developer humour: outages, on-call pain, "it works on my machine", DNS, cron jobs, interns, Fridays.
- Punchy, fast and silly. Pressing the button must always feel good.
- Never mean-spirited towards real people or companies.

## How the code is organised
- `public/index.html` — markup and the main button.
- `public/style.css` — look and feel (dark, coral/peach gradient accents).
- `public/game.js` — game logic. The outcome lists `GOOD` and `BAD` live here; add new outcomes there.
- `public/franken.css` — the Franken footer (keep it).
- State (stats, unlocks) lives in `localStorage` under keys starting with `cronexcuse.`.
- New bigger features go in their own file in `public/` and are included from `index.html`.

## House rules
- The big red button stays the centre of the app.
- Keep the Franken footer.
- Mobile first: everything must work with a thumb.
