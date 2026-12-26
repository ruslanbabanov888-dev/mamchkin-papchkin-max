import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const app = await readFile(new URL('family/app.js', root), 'utf8');
const html = await readFile(new URL('family/index.html', root), 'utf8');
const styles = await readFile(new URL('family/styles.css', root), 'utf8');
const game = await readFile(new URL('index.html', root), 'utf8');
const build = await readFile(new URL('scripts/prepare-web.mjs', root), 'utf8');
const sw = await readFile(new URL('sw.js', root), 'utf8');

new Function(app);

const required = [
  ['Квест дня', app],
  ['Книга взросления и открытия навыков', app],
  ['Сбор припасов для семейного домика', app],
  ['Летопись приключений', app],
  ['Семейная почта и благодарности', app],
  ['Настройка мира и персонажей семьи', app],
  ['Суперсемейная команда', app],
  ['family-world-card', app],
  ['Сегодняшнее приключение семьи', app],
  ['Книга взросления и открытий', app],
  ['Сбор припасов', app],
  ['data-home-tab="shopping"', app],
  ['../?play=1', app],
  ['./family/', game],
  ['Наш маленький мир', html]
];
for (const [needle, source] of required) {
  if (!source.includes(needle)) throw new Error('Family Helper check failed: missing ' + needle);
}
if (!styles.includes('.family-world-card')) throw new Error('Family Helper styles are missing');
if (game.includes('winter-music.js') || build.includes('winter-music.js') || sw.includes('winter-music.js')) {
  throw new Error('Seasonal winter music is still included');
}
console.log('Family Helper checks passed: syntax, navigation, labels, progression and no winter music.');
