/* New Year Memories — independent local-only seasonal deck */
(()=>{
 const KEY='mp2_new_year_memories_v1';
 const cards=[["Дом в ожидании чуда","Украсьте вместе уголок дома и сохраните фотографию или описание."],["Чего мы ждём","Каждый назовите одно событие или маленькое чудо, которого ждёте в новом году."],["Наш год впереди","Обсудите, каким хотите видеть следующий год, что изменить, попробовать и осуществить вместе."],["Что мы оставляем в старом году","Каждый назовите то, от чего хотите отказаться: плохую привычку, ненужную обиду, постоянную спешку. Запишите, что хотите взять с собой вместо этого."],["Письмо Деду Морозу","Напишите общее семейное письмо с одним самым важным желанием."],["Вкус праздника","Сохраните рецепт или историю блюда, без которого не бывает вашего Нового года."],["Самый уютный момент","Запишите самый уютный момент праздника."],["Наша праздничная фотография","Сделайте общее фото или нарисуйте семейный портрет."],["Сюрприз, который запомнился","Вспомните самый неожиданный или трогательный подарок."],["Наша новогодняя ночь","Опишите, как прошла ночь, кто был рядом и что хочется запомнить."],["Спасибо тебе","Скажите, за что особенно благодарны друг другу в уходящем году."],["Что мы хотим пережить вместе","Каждый назовите событие или приключение, которое мечтаете разделить: путешествие, поездку или обычный счастливый день."],["Пожелание от сердца","Напишите друг другу личные пожелания о чувствах, мечтах и счастливых моментах."],["Момент, когда ты был рядом","Вспомните ситуацию, когда поддержка близкого человека была особенно важна."],["Наш маленький секрет счастья","Придумайте одно небольшое дело, которое будете делать вместе в новом году."],["Кадр уходящего года","Выберите любимую фотографию года и расскажите, что осталось за кадром."],["Как мы изменились","Запишите, что нового произошло в семье за год."],["Наше зимнее приключение","Сохраните историю или фото зимней прогулки."],["История одного дня","Выберите день уходящего года, который хочется пережить снова."],["Маленькая вещь с большой историей","Сфотографируйте памятный предмет и расскажите его историю."],["Традиция, которую создаём","Придумайте собственную новогоднюю семейную традицию."],["Наш семейный ритуал","Выберите небольшое совместное занятие, которое хотите повторять регулярно."],["Двенадцать маленьких радостей","Придумайте 12 приятных семейных занятий, по одному на каждый месяц нового года."],["Украшение с историей","Выберите или сделайте ёлочную игрушку, которая будет символизировать вашу семейную историю."],["Письмо себе в следующий год","Напишите о мечтах, надеждах и планах. Перечитайте письмо в следующем декабре."],["Послание нашему ребёнку","Расскажите, каким видите его сейчас, что любите в нём и что хотите, чтобы он однажды узнал о семье."],["Наша семья через год","Каждый загадайте одно желание для всей семьи. Сохраните ответы до следующего Нового года."]];
 const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');return v&&typeof v==='object'?v:{}}catch(_){return {}}};
 const write=v=>{try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){console.warn('New Year deck state was not saved',e)}};
 const count=v=>{const c={fresh:0,deferred:0,done:0,cancelled:0};for(let i=1;i<=27;i++){const s=Number(v.status?.[i])||0;if(s===2)c.done++;else if(s===1)c.deferred++;else if(s===3)c.cancelled++;else c.fresh++}return c};
 const label=s=>s===2?'В семейном альбоме':s===1?'Отложено':s===3?'Отменено':'Новая карточка';
 const noteFor=(v,i)=>String(v.notes?.[i]||'');
 const icon=s=>s===2?'✓':s===1?'◷':s===3?'×':'›';
 const esc=s=>typeof E==='function'?E(s):String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function head(v){
  const c=count(v),done=c.done;
  return '<div class="ny-deck-head"><div class="ny-kicker">МАМЧКИН &amp; ПАПЧКИН · СЕЗОННОЕ ДОПОЛНЕНИЕ</div><h2>Новогодние воспоминания</h2><p>27 карточек — 27 поводов сохранить самое тёплое.</p><div class="ny-deck-progress"><i style="width:'+Math.round(done/27*100)+'%"></i></div><b>'+done+' / 27</b><p>карточек уже в семейном альбоме</p></div><div class="ny-deck-counts"><button onclick="MPNewYearFilter(\'all\')"><b>27</b><small>Все карточки</small></button><button onclick="MPNewYearFilter(\'done\')"><b>'+c.done+'</b><small>В альбоме</small></button><button onclick="MPNewYearFilter(\'deferred\')"><b>'+c.deferred+'</b><small>Отложенные</small></button><button onclick="MPNewYearFilter(\'cancelled\')"><b>'+c.cancelled+'</b><small>Отменённые</small></button></div><div class="ny-explainer">Это не испытания: здесь нет проигрыша и начисления очков. Выполненные карточки сохраняются в семейном альбоме, остальные можно отложить или отменить. Статусы хранятся только на этом устройстве.</div>';
 }
 function view(){
  const v=read(),c=count(v),filter=v.filter||'all',open=Number(v.open)||0;
  let out='<button class="b s sm" onclick="dm=null;go()">← На главную</button>'+head(v);
  if(open){
   const item=cards[open-1],st=Number(v.status?.[open])||0;
   out+='<article class="ny-open-card"><div class="ny-open-meta">КАРТОЧКА '+String(open).padStart(2,'0')+' / 27 · '+label(st).toUpperCase()+'</div><h2>'+esc(item[0])+'</h2><p>'+esc(item[1])+'</p><label class="ny-note-label" for="ny-note-'+open+'">Моя семейная запись</label><textarea id="ny-note-'+open+'" class="ny-note" placeholder="Добавьте воспоминание, ответ или историю…" onchange="MPNewYearNote('+open+',this.value)">'+esc(noteFor(v,open))+'</textarea>'+mpMediaHtml('newyear',open)+'<div class="ny-status-line">'+label(st)+'</div><div class="ny-open-actions">'+(st!==2?'<button onclick="MPNewYearSet('+open+',2)">✓ Сохранить в семейный альбом</button>':'<button onclick="MPNewYearSet('+open+',1)">Вернуть в отложенные</button>')+(st!==1?'<button class="ny-secondary" onclick="MPNewYearSet('+open+',1)">Отложить</button>':'')+(st!==3?'<button class="ny-secondary" onclick="MPNewYearSet('+open+',3)">Отменить карточку</button>':'<button class="ny-secondary" onclick="MPNewYearSet('+open+',0)">Вернуть в новые</button>')+'<button class="ny-secondary" onclick="MPNewYearClose()">← К списку карточек</button></div></article>';
   return out;
  }
  out+='<div class="ny-card-list">';
  const visible=cards.map((item,i)=>({item,i,s:Number(v.status?.[i+1])||0})).filter(x=>filter==='all'||(filter==='done'?x.s===2:filter==='deferred'?x.s===1:x.s===3));
  out+=visible.length?visible.map(x=>'<button class="ny-card-row" onclick="MPNewYearCard('+ (x.i+1)+')"><span class="ny-card-no">'+String(x.i+1).padStart(2,'0')+'</span><span class="ny-card-copy"><b>'+esc(x.item[0])+'</b><small>'+label(x.s)+'</small></span><span class="ny-card-state">'+icon(x.s)+'</span></button>').join(''):'<p class="mu">В этом разделе пока нет карточек.</p>';
  out+='</div>';
  if(filter!=='all')out+='<button class="b s" onclick="MPNewYearFilter(\'all\')">Показать все 27 карточек</button>';
  out+='<p class="mu" style="text-align:center">Выберите карточку, чтобы прочитать её и определить, что с ней сделать.</p>';
  return out;
 }
 window.MPNewYearView=view;
 window.MPNewYearOpen=async()=>{
  if(!(await window.MPPremiumAccount?.requireAccess?.()))return;
  const v=read();v.open=0;v.filter='all';write(v);dm='newyear';tab='decks';go();
 };
 window.MPNewYearCard=i=>{const v=read();if(i<1||i>27)return;v.open=i;write(v);go()};
 window.MPNewYearClose=()=>{const v=read();v.open=0;write(v);go()};
 window.MPNewYearFilter=k=>{const v=read();v.open=0;v.filter=k;write(v);go()};
 window.MPNewYearSet=(i,s)=>{if(i<1||i>27||![0,1,2,3].includes(s))return;const v=read();v.status=v.status||{};v.status[i]=s;v.open=0;v.filter='all';write(v);try{if(typeof MM==='object'&&MM){MM.ny=MM.ny||{};MM.ny[i]=s;localStorage.setItem('mp2_mem',JSON.stringify(MM))}}catch(e){console.warn('New Year archive sync skipped',e)}go()};
 window.MPNewYearNote=(i,value)=>{if(i<1||i>27)return;const v=read();v.notes=v.notes||{};v.notes[i]=String(value||'').slice(0,5000);write(v)};
 window.MPNewYearCards=cards;
 // Add a direct entry point from the existing Family Archive to the seasonal album.
 if(typeof mv==='function'){const oldMv=mv;mv=function(){let html=oldMv();if(!memCard&&!memPile){const v=read(),n=count(v).done;html+='<section class="ny-archive-shortcut"><h3>Новогодние воспоминания</h3><p>'+n+' из 27 карточек сохранено в сезонный альбом.</p><button class="b s" onclick="MPNewYearOpenAlbum()">Открыть новогодний альбом</button></section>';}return html;};}
 window.MPNewYearOpenAlbum=()=>{const v=read();v.open=0;v.filter='done';write(v);dm='newyear';tab='decks';go()};
 // Rerender after this script is loaded; the main page's initial render runs earlier.
 if(typeof go==='function')go();
})();