const modules=[
["home","Главная","⌂","Сводка семьи и ближайшие дела","overview"],
["calendar","Календарь","▦","События, расписание и напоминания","daily"],
["tasks","Задачи","✓","Общие дела и распределение ответственности","daily"],
["relay","Семейная эстафета","⇄","Передача задач и смена ответственного","daily"],
["console","Семейный пульт","◫","Общая панель семейной организации","daily"],
["radar","Семейный радар","◎","Обзор текущих дел и потребностей","daily"],
["children","Профили детей","♡","Профили и важная информация о детях","care"],
["diary","Дневник ребёнка","▤","События, заметки и семейная история","care"],
["shopping","Покупки и запасы","▧","Списки покупок и домашние запасы","care"],
["food","Питание","♧","Планирование меню и питания семьи","care"],
["knowledge","База знаний","⌕","Полезные материалы для родителей","care"],
["notes","Заметки","✎","Личные и общие семейные записи","care"],
["chat","Семейное общение","☏","Закрытые чаты участников семьи","connect"],
["scenarios","Семейные сценарии","◇","Место для будущих семейных сценариев","connect"],
["game","Мамчкин & Папчкин","♙","Переход к отдельной семейной игре","connect"]
];
const descriptions={
calendar:["Семейное расписание","Общий календарь событий, встреч и важных дат.","События семьи","Напоминания","Повторяющиеся события","Просмотр по дням и неделям"],
tasks:["Семейные задачи","Создавайте дела, назначайте ответственных и отслеживайте выполнение.","Новые задачи","Ответственный и срок","Статусы выполнения","История изменений"],
relay:["Семейная эстафета","Передавайте задачу другому участнику, чтобы семейные дела не зависели от одного человека.","Передать задачу","Принять эстафету","История передач","Уведомления участникам"],
console:["Семейный пульт","Единая панель с важными семейными делами и быстрыми действиями.","Сводка дня","Важные напоминания","Быстрые действия","Обзор активности"],
radar:["Семейный радар","Наглядный обзор того, что требует внимания семьи.","Задачи без исполнителя","Ближайшие события","Семейные потребности","Общие статусы"],
children:["Профили детей","Отдельные профили с настройками доступа и важной семейной информацией.","Основная информация","Возраст и даты","Индивидуальные заметки","Настройки доступа"],
diary:["Дневник ребёнка","Семейная история событий и наблюдений. В прототипе используются только примеры.","Записи по датам","Текстовые заметки","Категории событий","Локальное хранение медиа по умолчанию"],
shopping:["Покупки и запасы","Ведите общий список покупок и следите за домашними запасами.","Список покупок","Категории товаров","Ответственный за покупку","Домашние запасы"],
food:["Питание семьи","Планируйте семейное меню и составляйте список продуктов.","План меню","Семейные предпочтения","Список ингредиентов","Планирование на неделю"],
knowledge:["База знаний","Структурированные материалы и памятки для родителей.","Категории материалов","Поиск по базе","Сохранённое","Ссылки на источники"],
notes:["Семейные заметки","Сохраняйте идеи и важные записи для участников семьи.","Личные заметки","Общие записи","Категории","Поиск и фильтры"],
chat:["Закрытые семейные чаты","Общение доступно только участникам конкретного семейного пространства.","Список семейных чатов","Участники и роли","Уведомления","Настройки приватности"],
scenarios:["Семейные сценарии","Раздел зарезервирован для будущих сценариев. Автоматизации на первом этапе не включены.","Архитектурная заготовка","Будущие семейные сценарии","Без автоматических действий","Без активных функций"],
game:["Мамчкин & Папчкин","Игра остаётся отдельным продуктом и не смешивается с данными Семейного помощника.","Отдельный игровой продукт","Собственные правила и данные","Переход будет подключён отдельно","Изменения игры не входят в этот модуль"]
};
const icons={home:"⌂",calendar:"▦",tasks:"✓",relay:"⇄",console:"◫",radar:"◎",children:"♡",diary:"▤",shopping:"▧",food:"♧",knowledge:"⌕",notes:"✎",chat:"☏",scenarios:"◇",game:"♙"};
const nav=document.getElementById("side-nav"),bottom=document.getElementById("bottom-nav"),page=document.getElementById("page");
let current="home";
function link(m){return '<a href="#'+m[0]+'" data-id="'+m[0]+'" class="'+(current===m[0]?'active':'')+'"><span class="nav-icon">'+m[2]+'</span><span>'+m[1]+'</span></a>'}
function renderNav(){const groups=[["ОБЗОР","overview"],["ПОВСЕДНЕВНЫЕ ДЕЛА","daily"],["СЕМЬЯ И ЗАБОТА","care"],["ОБЩЕНИЕ","connect"]];nav.innerHTML=groups.map(([label,key])=>'<div class="nav-section">'+label+'</div>'+modules.filter(m=>m[4]===key).map(link).join("")).join("");bottom.innerHTML=[modules[0],modules[1],modules[2],modules[12],["profile","Профиль","◉","","other"]].map(link).join("");document.querySelectorAll("[data-id]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();openModule(a.dataset.id)}))}
function heading(title,sub,eyebrow="СЕМЕЙНОЕ ПРОСТРАНСТВО"){return '<div class="page-heading"><div><div class="eyebrow">'+eyebrow+'</div><h1>'+title+'</h1><p class="subheading">'+sub+'</p></div><div class="date-pill">Понедельник · 22 декабря</div></div>'}
function home(){return heading("Добро пожаловать домой","Всё важное для семьи — в одном спокойном и понятном пространстве.")+'<div class="welcome"><div><div class="eyebrow">МЫ — ОДНА КОМАНДА</div><h2>Вместе справимся ❤️</h2><p>Маленькие шаги каждый день — большая поддержка для всей семьи.</p></div><div class="welcome-art">⌂</div></div><div class="grid stats"><div class="stat"><div class="stat-top"><span>Задачи сегодня</span><span class="stat-icon">✓</span></div><strong>3</strong><small>1 задача уже выполнена</small></div><div class="stat"><div class="stat-top"><span>События</span><span class="stat-icon">▦</span></div><strong>2</strong><small>Ближайшее — сегодня</small></div><div class="stat"><div class="stat-top"><span>Участники</span><span class="stat-icon">♡</span></div><strong>2</strong><small>В демо-семье</small></div></div><div class="grid content-grid"><section class="panel"><div class="panel-head"><h3>Ближайшие дела</h3><a class="text-link" href="#tasks" data-id="tasks">Все задачи →</a></div><div class="task"><span class="task-dot">▧</span><div class="task-main"><b>Проверить список покупок</b><small>Сегодня · 16:00 · Родитель</small></div><span class="status">В работе</span></div><div class="task"><span class="task-dot">♡</span><div class="task-main"><b>Добавить запись в дневник</b><small>Сегодня · 19:00 · Родитель</small></div><span class="status wait">Запланировано</span></div><div class="task"><span class="task-dot">▦</span><div class="task-main"><b>Семейное планирование</b><small>Завтра · 10:00 · Вместе</small></div><span class="status wait">Предстоит</span></div></section><section class="panel"><div class="panel-head"><h3>Быстрый доступ</h3></div><div class="grid quick-grid">'+[modules[1],modules[2],modules[6],modules[12]].map(m=>'<a class="quick" href="#'+m[0]+'" data-id="'+m[0]+'"><span class="quick-icon">'+m[2]+'</span><b>'+m[1]+'</b></a>').join("")+'</div></section></div><div class="section-label">ВСЕ ВОЗМОЖНОСТИ</div><div class="grid module-grid">'+modules.slice(1).map(card).join("")+'</div>'}
function card(m){return '<a class="module-card" href="#'+m[0]+'" data-id="'+m[0]+'"><span class="quick-icon">'+m[2]+'</span><b>'+m[1]+'</b><p>'+m[3]+'</p></a>'}
function modulePage(id){const m=modules.find(x=>x[0]===id);if(!m)return heading("Раздел не найден","Выберите раздел в меню.");const d=descriptions[id]||[m[1],m[3],"Основные возможности","Настройки","История","Доступ участников"];return heading(d[0],d[1],m[1].toUpperCase())+'<div class="module-intro"><div class="quick-icon">'+m[2]+'</div><h3>'+d[0]+'</h3><p>'+d[1]+'</p><div class="feature-list">'+d.slice(2).map(x=>'<div class="feature">'+x+'</div>').join("")+'</div></div><div class="empty-note">'+(id==="scenarios"?"Этот раздел пока является только архитектурной заготовкой. Функции и автоматизации появятся на отдельном этапе.":id==="game"?"Игровой модуль будет открываться отдельно. Его данные и текущая работа не затрагиваются.":"Это визуальный прототип. Здесь пока нет реальных семейных данных, входа и синхронизации. Следующим шагом разработаем содержимое и действия этого раздела.")+'</div>'}
function openModule(id){current=id;document.getElementById("crumb").textContent=modules.find(m=>m[0]===id)?.[1]||"Профиль";page.innerHTML=id==="home"?home():modulePage(id);renderNav();document.querySelectorAll("[data-id]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();openModule(a.dataset.id)}));document.querySelector(".sidebar").classList.remove("open");window.scrollTo(0,0)}
document.getElementById("mobile-menu").addEventListener("click",()=>document.querySelector(".sidebar").classList.toggle("open"));
window.addEventListener("hashchange",()=>openModule(location.hash.slice(1)||"home"));
renderNav();openModule(location.hash.slice(1)||"home");