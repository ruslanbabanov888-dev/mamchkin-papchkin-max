import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const app = await readFile(new URL('family/app.js', root), 'utf8');
const html = await readFile(new URL('family/index.html', root), 'utf8');
const appHtml = await readFile(new URL('family/app.html', root), 'utf8');
const styles = await readFile(new URL('family/styles.css', root), 'utf8');
const game = await readFile(new URL('index.html', root), 'utf8');
const build = await readFile(new URL('scripts/prepare-web.mjs', root), 'utf8');
const sw = await readFile(new URL('sw.js', root), 'utf8');

new Function(app);
const nextTaskDateSource = app.match(/function nextTaskDate\([^\n]+/);
if (!nextTaskDateSource) throw new Error('Recurring task date helper is missing');
const nextTaskDate = new Function(nextTaskDateSource[0] + '\nreturn nextTaskDate;')();
const recurrenceDates = [
  ['daily rollover', nextTaskDate('2026-12-31', 'daily'), '2027-01-01'],
  ['weekly rollover', nextTaskDate('2026-12-28', 'weekly'), '2027-01-04'],
  ['monthly short month', nextTaskDate('2026-01-31', 'monthly'), '2026-02-28'],
  ['monthly year rollover', nextTaskDate('2026-12-31', 'monthly'), '2027-01-31']
];
for (const [label, actual, expected] of recurrenceDates) {
  if (actual !== expected) throw new Error('Recurring task date check failed: ' + label + ' (' + actual + ')');
}

const taskFilterSource = app.match(/function taskMatchesFilter\\(t\\)\\{[^\\n]+\\}/)?.[0];
if (!taskFilterSource) throw new Error('Task filter helper is missing');
const matchesTaskFilter = new Function('taskFilter', 'today', 'taskArchiveDate', taskFilterSource + '\\nreturn taskMatchesFilter;');
const taskFilterCases = [
  ['today includes same-day task', 'today', { date: '2026-12-31', status: 'open' }, true],
  ['today includes overdue open task', 'today', { date: '2026-12-30', status: 'open' }, true],
  ['today excludes completed overdue task', 'today', { date: '2026-12-30', status: 'done' }, false],
  ['upcoming includes future open task', 'upcoming', { date: '2027-01-01', status: 'open' }, true],
  ['upcoming excludes completed task', 'upcoming', { date: '2027-01-01', status: 'done' }, false],
  ['inbox includes undated open task', 'inbox', { date: '', status: 'open' }, true],
  ['inbox excludes dated task', 'inbox', { date: '2026-12-31', status: 'open' }, false],
  ['done includes completed task', 'done', { date: '2026-12-30', status: 'done' }, true]
];
for (const [label, filter, task, expected] of taskFilterCases) {
  const actual = matchesTaskFilter(filter, '2026-12-31', '2026-12-31')(task);
  if (actual !== expected) throw new Error('Task filter check failed: ' + label + ' (' + actual + ')');
}

const categorySource = app.match(/function shoppingCategoryFor\(title\)\{[\s\S]*?\n\}/)?.[0];
if (!categorySource) throw new Error('Shopping category helper is missing');
const shoppingCategoryFor = new Function(categorySource + '\nreturn shoppingCategoryFor;')();
const categoryCases = [
  ['Молоко', 'Молочные продукты'],
  ['Подгузники', 'Детское'],
  ['Яблоки', 'Овощи и фрукты'],
  ['Хлеб', 'Хлеб и выпечка'],
  ['Рис', 'Бакалея'],
  ['Неизвестный товар', 'Другое']
];
for (const [title, expected] of categoryCases) {
  const actual = shoppingCategoryFor(title);
  if (actual !== expected) throw new Error('Shopping category check failed: ' + title + ' → ' + actual);
}
const normalizeSource = app.match(/function normalizeShoppingItem\(item,index=0\)\{[\s\S]*?\n\}/)?.[0];
const loadSource = app.match(/function loadShoppingItems\(\)\{[\s\S]*?\n\}/)?.[0];
if (!normalizeSource || !loadSource) throw new Error('Shopping migration helpers are missing');
const normalizeShoppingItem = new Function('SHOPPING_CATEGORIES', 'shoppingCategoryFor', normalizeSource + '\nreturn normalizeShoppingItem;')(
  ['Овощи и фрукты', 'Молочные продукты', 'Мясо и рыба', 'Хлеб и выпечка', 'Бакалея', 'Напитки', 'Детское', 'Бытовое', 'Другое'],
  shoppingCategoryFor
);
const legacyData = JSON.stringify([{id:71,title:'Молоко',done:true},{id:72,title:'Банан',done:false}]);
const storageData = {'mp-family-shopping-v1': legacyData};
const mockStorage = {
  getItem(key) { return Object.prototype.hasOwnProperty.call(storageData, key) ? storageData[key] : null; },
  setItem(key, value) { storageData[key] = value; }
};
const loadShoppingItems = new Function('localStorage', 'SHOPPING_STORAGE_KEY', 'LEGACY_SHOPPING_STORAGE_KEY', 'normalizeShoppingItem', loadSource + '\nreturn loadShoppingItems;')(
  mockStorage, 'mp-family-shopping-v2', 'mp-family-shopping-v1', normalizeShoppingItem
);
const migratedShopping = loadShoppingItems();
if (migratedShopping.length !== 2 || migratedShopping[0].id !== 71 || !migratedShopping[0].done ||
    migratedShopping[0].category !== 'Молочные продукты' || !migratedShopping[0].purchasedAt ||
    !storageData['mp-family-shopping-v2'] || storageData['mp-family-shopping-v1'] !== legacyData) {
  throw new Error('Shopping v1 → v2 migration check failed');
}

const required = [
  ['Квест дня', app],
  ['Книга взросления и открытия навыков', app],
  ['Сбор припасов для семейного домика', app],
  ['Летопись приключений', app],
  ['Семейная почта и благодарности', app],
  ['Настройка мира и персонажей семьи', app],
  ['Суперсемейная команда', app],
  ['family-world-card', app],
  ['../?play=1', app],
  ['./family/', game],
  ['НАШ МАЛЕНЬКИЙ МИР', app],
  ['Что нужно сделать?', app],
  ['Входящие', app],
  ['Предстоящие', app],
  ['Выполненные', app],
  ['data-task-filter="inbox"', app],
  ['data-task-filter="today"', app],
  ['data-task-filter="upcoming"', app],
  ['data-task-filter="done"', app],
  ['function taskMatchesFilter', app],
  ['"Просрочено · "', app],
  ['name="recurrence"', app],
  ['function nextTaskDate', app],
  ['Для повторяющейся задачи укажите дату первого выполнения.', app],
  ['Каждый день', app],
  ['Каждую неделю', app],
  ['Каждый месяц', app],
  ['data-task-action="toggle"', app],
  ['page-home-button', app],
  ['Домой', app],
  ['Удалить просроченную задачу', app],
  ['mp-family-tasks-v1', app],
  ['name="priority"', app],
  ['name="category"', app],
  ['Подзадачи', app],
  ['data-subtask-toggle', app],
  ['subtask-form', app],
  ['subtasks:(t.subtasks||[])', app],
  ['handoff-form', app],
  ['./app.js', appHtml],
  ['./styles.css', appHtml],

  ['SHOPPING_STORAGE_KEY', app],
  ['mp-family-shopping-v2', app],
  ['mp-family-shopping-v1', app],
  ['function shoppingCategoryFor', app],
  ['function normalizeShoppingItem', app],
  ['SHOPPING_CATEGORIES', app],
  ['data-shop-filter="needed"', app],
  ['data-shop-filter="bought"', app],
  ['data-shop-filter="favorites"', app],
  ['data-shop-favorite', app],
  ['data-shop-category', app],
  ['data-shop-repeat', app],
  ['Недавно покупали', app],
  ['name="quantity"', app],
  ['function saveShoppingItems', app],
  ['shopping-quick-form', styles],
  ['shopping-category-heading', styles],
  ['shopping-favorite', styles],
  ['shopping-recent-row', styles],
];
for (const [needle, source] of required) {
  if (!source.includes(needle)) throw new Error('Family Helper check failed: missing ' + needle);
}
if (!styles.includes('.family-world-card')) throw new Error('Family Helper styles are missing');
for (const selector of ['.task-quick-form', '.task-view-tabs', '.task-check', '.task-meta.priority-high', '.task-meta.task-recurring', '.page-home-button', '.task-delete', '.task-subtasks', '.subtask-row', '.subtask-form']) {
  if (!styles.includes(selector)) throw new Error('Family task styles are missing: ' + selector);
}
if (!build.includes("resolve(root, 'family')")) throw new Error('Family Helper is not included in the MAX web build');
if (!app.includes('function normalizeTask')) throw new Error('Task migration for existing local data is missing');
if (app.includes('supabase.from("tasks")')) throw new Error('Local task prototype must not write to Supabase');
if (game.includes('winter-music.js') || build.includes('winter-music.js') || sw.includes('winter-music.js')) {
  throw new Error('Seasonal winter music is still included');
}
console.log('Family Helper checks passed: syntax, navigation, task filters, recurrence, subtasks, shopping v2 migration hooks, categories, favorites, recent purchases, quantity, progression and no winter music.');
