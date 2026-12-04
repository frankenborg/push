// Soup of the day: completely unrelated to deploying. Changes daily. Nobody knows why.
(() => {
  const SOUPS = [
    ['🍅', 'Tomato Bisque', 'served at room temperature, like most hotfixes'],
    ['🥣', 'Cream of Mushroom', 'grown in the dark, fed with logs'],
    ['🍜', 'Spaghetti Code Ramen', 'nobody knows where one noodle ends and another begins'],
    ['🥕', 'Carrot & Coriander', 'half the team says coriander tastes like soap. The other half is wrong'],
    ['🧅', 'French Onion', 'it has layers, much like the abstraction it replaced'],
    ['🐔', 'Chicken Noodle', 'recommended for on-call engineers recovering from last night'],
    ['🥔', 'Leek & Potato', 'leaks fixed in a later release'],
    ['🌶️', 'Hot & Sour', 'mostly sour, like the post-mortem'],
    ['🫘', 'Minestrone', 'contains every vegetable in the fridge. Also a monolith'],
    ['🎃', 'Pumpkin Spice', 'seasonal, deprecated in December'],
    ['🦞', 'Lobster Bisque', 'billed per bowl, per minute, per region'],
    ['🥬', 'Gazpacho', 'cold on purpose. Please stop filing tickets about it'],
    ['🍲', 'Alphabet Soup', 'today it spells D-N-S. It always spells D-N-S'],
    ['🫛', 'Split Pea', 'split into microservices, each one slightly green'],
    ['🧄', 'Garlic Broth', 'wards off vampires and product managers'],
    ['🥘', 'Goulash', 'the goat had some. The goat regrets nothing'],
    ['🍵', 'Miso', 'mostly whitespace, but strongly typed'],
    ['🌽', 'Corn Chowder', 'chunky, like that 4,000-line pull request'],
    ['🥦', 'Broccoli Cheddar', 'tests passed. Taste was never tested'],
    ['🫕', 'Stone Soup', 'started with nothing; everyone added a dependency'],
    ['🍄', 'Wild Mushroom', 'foraged in the legacy codebase. Eat at own risk'],
    ['🐟', 'Bouillabaisse', 'nobody can pronounce it, everybody pretends to'],
    ['🥥', 'Tom Kha', 'runs only on the chef’s machine'],
    ['🫙', 'Yesterday’s Soup', 'cached. Might be stale. Probably fine'],
    ['❓', 'Mystery Soup', 'undefined is not a function, but it is delicious'],
  ];

  const now = new Date();
  const day = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  let h = 2166136261;
  for (let i = 0; i < day.length; i++) { h ^= day.charCodeAt(i); h = Math.imul(h, 16777619); }
  const [emoji, name, note] = SOUPS[Math.abs(h) % SOUPS.length];

  const box = document.createElement('aside');
  box.className = 'soup';
  box.setAttribute('aria-label', 'Soup of the day');
  const icon = document.createElement('span');
  icon.className = 'soup-icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = emoji;
  const text = document.createElement('div');
  text.className = 'soup-text';
  const head = document.createElement('p');
  head.className = 'soup-head';
  head.textContent = 'Soup of the day';
  const title = document.createElement('p');
  title.className = 'soup-name';
  title.textContent = name;
  const desc = document.createElement('p');
  desc.className = 'soup-note';
  desc.textContent = note + '.';
  const why = document.createElement('p');
  why.className = 'soup-why';
  why.textContent = 'Why is there soup? Nobody knows.';
  text.append(head, title, desc, why);
  box.append(icon, text);

  const foot = document.querySelector('.franken-foot');
  if (foot) foot.parentNode.insertBefore(box, foot);
  else document.body.append(box);
})();
