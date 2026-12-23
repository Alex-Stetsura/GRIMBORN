// GRIMBORN | ui
function toast(text){
$("toast").textContent=text;
$("toast").classList.remove("hidden");
clearTimeout(toastTimer);
toastTimer=setTimeout(()=>{
$("toast").classList.add("hidden");
},2400);
}

function award(i){
if(save.awards.includes(i))return;
save.awards.push(i);
store();
toast("🏆 "+awards[i]);
}

function panel(html){
const panelEl=$("panel");
panelEl.classList.toggle("title-mode",html.includes("class=\"title-screen\""));
panelEl.innerHTML=html;
panelEl.scrollTop=0;
$("menu").classList.remove("hidden");
}

function clock(t){
return String(Math.floor(t/60)).padStart(2,"0")
+":"+String(Math.floor(t%60)).padStart(2,"0");
}

function main(){
state="menu";
enemies=[];clearProjectiles();gems=[];clearEffects();
boss=null;bossSpawnCount=0;altar=null;
p={x:0,y:0,inv:0};

const heroInfo=[
 ["Владыка секиры","Ближний бой · широкие размашистые удары","Сокрушает группы врагов тяжёлыми взмахами."],
 ["Повелитель праха","Тёмная магия · высокий урон","Хрупок, но карает врагов запретными силами."],
 ["Следопыт","Скорость · ловкость","Быстро меняет позицию и избегает окружения."],
 ["Морбиус","Вампир · стремительные атаки и похищение жизни","Питается кровью врагов и обращает их силу против них."]
];
panel(`
<div class="title-screen">
 <div class="title-kicker">Хроники проклятых земель</div>
 <div class="title-emblem"><span>†</span></div>
 <h1>GRIMBORN</h1>
 <div class="title-subtitle">Выживание начинается здесь</div>
 <div class="title-rule"></div>
 <div class="title-meta">
  <span>◈ ${save.gold} золота</span>
  <span>✦ ${save.awards.length}/10 трофеев</span>
 </div>
 <div class="title-section">Избранный воин</div>
 <div class="hero-current"><span class="hero-current-symbol">${["⚒","✧","➶","☠"][hero]}</span><div><b>${heroes[hero][0]}</b><small>${heroInfo[hero][1]}</small></div><button onclick="heroSelect()">СМЕНИТЬ ГЕРОЯ</button></div>
 <div class="title-traits"><strong>${heroInfo[hero][0]}:</strong> ${heroInfo[hero][2]} <span style="color:#817b76">·</span> HP ${heroes[hero][1]} <span style="color:#817b76">·</span> Урон ${heroes[hero][2]}</div>
 <div class="title-section">Уровень угрозы</div>
 <div class="title-difficulties">
 ${diff.map((v,i)=>`
 <button class="title-diff ${level===i?"selected":""}" onclick="level=${i};main()">
  <b>${v[0]}</b>
  <small>${["Милосердный путь","Суровое испытание","На грани гибели"][i]}</small>
 </button>`).join("")}
 </div>
 <div class="title-section">Земли за завесой</div>
 <div class="title-maps">
 <button class="title-map ${map===0?"selected":""}" onclick="map=0;main()">
  <b>Лес проклятых</b><small>Доступная область</small>
 </button>
 <button class="title-map ${map===1?"selected":""}" ${save.forest?"":"disabled"} onclick="map=1;main()">
  <b>${save.forest?"Забытые руины":"Закрытая область"}</b><small>${save.forest?"Земля древнего зла":"Одержите победу над боссом"}</small>
 </button>
 <button class="title-map ${map===2?"selected":""}" ${save.ashlands?"":"disabled"} onclick="map=2;main()">
  <b>${save.ashlands?"Пепельные пустоши":"Закрытая область"}</b><small>${save.ashlands?"Новая земля за завесой":"Требуется 1400 золота"}</small>
 </button>
 </div>
 ${!save.ashlands?'<button class="full" onclick="unlockAshlands()" '+(save.gold>=1400?'':'disabled')+'>ОТКРЫТЬ ПЕПЕЛЬНЫЕ ПУСТОШИ · 1400 ЗОЛОТА</button>':''}
 <button class="title-start" onclick="start()">ВОЙТИ ВО ТЬМУ　➤</button>
 <div class="title-secondary">
  <button onclick="characterProgression()">✦ Прокачка персонажей</button>
  <button onclick="shop()">⚒ Магазин</button>
  <button onclick="worldMap()">🗺 Карта</button>
  <button onclick="book()">♜ Достижения</button>
  <button onclick="bestiary()">☠ Бестиарий</button>
  <button onclick="openSettings()">⚙ Настройки</button>
 </div>
 <div class="title-bottom">РЕКОРД · ${clock(save.best)}　 /　 УБИЙСТВ · ${save.kills}<br>ВЕРСИЯ 0.3.2 · ПУТЬ НЕВОЗВРАТЕН</div>
</div>
`);
}
function unlockAshlands(){
 if(save.ashlands)return;
 if(save.gold<1400){toast("Нужно 1400 золота");return;}
 save.gold-=1400;save.ashlands=true;store();toast("✦ ПЕПЕЛЬНЫЕ ПУСТОШИ ОТКРЫТЫ");main();
}
function heroSelect(){
 state="heroes";
 const descriptions=["Ближний бой · широкие размашистые удары","Тёмная магия · высокий урон","Скорость · ловкость"];
 const symbols=["⚒","✧","➶"];
 let cards=heroes.slice(0,3).map((v,i)=>({name:v[0],desc:descriptions[i],symbol:symbols[i],index:i,open:true}));
 lockedHeroes.forEach((name,i)=>{const hidden=name==="Морбиус";cards.push({name,desc:hidden?(save.morbiusHero?"Вампир · похищение жизни":"Скрытый вампир · найдите на карте и победите"):"Герой пока недоступен",symbol:hidden?"☠":"🔒",index:i+3,open:hidden&&save.morbiusHero});});
 panel('<div class="hero-select-screen"><div class="title-kicker">Избранники проклятых земель</div><h2>ГЕРОИ</h2><p>Три воина готовы вступить в бой. Морбиус скрывается за тайной первой метки на карте.</p><div class="hero-grid">'+cards.map(v=>'<button class="hero-card '+(v.open?(hero===v.index?'selected':''):'locked')+'" '+(v.open?'onclick="hero='+v.index+';heroSelect()"':'disabled')+'><span class="hero-card-symbol">'+v.symbol+'</span><b>'+v.name+'</b><small>'+v.desc+'</small><em>'+(v.open?(hero===v.index?'ВЫБРАН':'ДОСТУПЕН'):'ЗАБЛОКИРОВАН')+'</em></button>').join('')+'</div><button class="title-start" onclick="main()">НАЗАД В ГЛАВНОЕ МЕНЮ</button></div>');
}
function shop(){
 const items=[
  {id:"mapChart",name:"Карта Леса проклятых",desc:"Схема первой локации и отметки для будущих секретов.",price:180,owned:save.mapChart},
  {id:"bestiary",name:"Бестиарий",desc:"Статистика убийств по каждому типу врагов и боссов.",price:220,owned:save.bestiary},
  {id:"purse",name:"Кошель",desc:"Снижает потери золота при смерти. До 3 уровней.",price:150+save.purse*100,owned:save.purse>=3,level:save.purse},
  {id:"soulStone",name:"Камень души",desc:"Сохраняет потерянное золото: вернись к месту гибели и подбери его.",price:320,owned:save.soulStone||!!save.pendingSoul},
  {id:"midas",name:"Мидас",desc:"Увеличивает весь заработок золота в 1,4 раза.",price:420,owned:save.midas},
  {id:"clock",name:"Часы",desc:"Ускоряют игровой процесс и ход игрового времени в 2 раза.",price:520,owned:save.clock},
  {id:"morbius",name:"Свиток Морбиуса",desc:"Ультимативная способность с зарядом раз в 2 минуты.",price:650,owned:save.morbius}
 ];
 panel(`<div class="title-kicker">Торговец у проклятого алтаря</div><h2>МАГАЗИН</h2><p class="gold">🪙 ${save.gold} золота</p>
 ${items.map(v=>{const owned=v.owned;return `<button class="full" ${owned||save.gold<v.price?"disabled":""} onclick="purchaseItem('${v.id}')">${v.name}${v.level!==undefined?" · "+v.level+"/3":""}<small>${owned?(v.id==="soulStone"&&save.pendingSoul?"Камень уже хранит потерянное золото":"Уже приобретено"):v.desc+" · "+v.price+" золота"}</small></button>`;}).join("")}
 <div class="section-label">Постоянные улучшения</div>
 ${[["damage","Урон +5%"],["health","Здоровье +10"],["speed","Скорость +3%"]].map(([id,name])=>{const price=60+save[id]*50;return `<button class="full" ${save.gold<price||save[id]>=10?"disabled":""} onclick="buy('${id}')">${name} · ${save[id]}/10 <small>${save[id]>=10?"Максимум":price+" золота"}</small></button>`;}).join("")}
 <button class="full" onclick="main()">НАЗАД</button>`);
}
function purchaseItem(id){
 const prices={mapChart:180,bestiary:220,purse:150+save.purse*100,soulStone:320,midas:420,clock:520,morbius:650};
 const price=prices[id];if(!price||save.gold<price)return;
 if((id==="mapChart"&&save.mapChart)||(id==="bestiary"&&save.bestiary)||(id==="purse"&&save.purse>=3)||(id==="soulStone"&&(save.soulStone||save.pendingSoul))||(["midas","clock","morbius"].includes(id)&&save[id]))return;
 save.gold-=price;if(id==="purse")save.purse++;else save[id]=true;
 store();toast("ПРИОБРЕТЕНО: "+id.toUpperCase());shop();
}
function worldMap(returnToGame=false){
 if(!save.mapChart){toast("Сначала купи карту в магазине");return;}
 panel(`<div class="title-kicker">Разведка · Первая локация</div><h2>ЛЕС ПРОКЛЯТЫХ</h2>
 <p>Первая метка — След крови. До тайников и пасхалок предстоит долгий путь: около 3–4 минут непрерывного движения в одну сторону.</p>
 <div style="position:relative;height:270px;border:1px solid #766347;background:radial-gradient(ellipse at 50% 48%,#394438,#1b2b29 55%,#111b20);overflow:hidden;margin:12px 0">
 <div style="position:absolute;inset:12px;border:1px dashed #9c9b6b66"></div>
 <div style="position:absolute;left:12%;top:18%;color:#d9c38b">✦ Старый тракт</div>
 <div style="position:absolute;left:43%;top:42%;color:#f0d18a;font-size:22px">⌖</div>
 <div style="position:absolute;left:48%;top:51%;color:#e5c88c;font-size:10px">Алтарь</div>
 <div style="position:absolute;left:18%;top:62%;font-size:23px;color:#c5a6d9">?</div><div style="position:absolute;left:21%;top:70%;font-size:8px;color:#d9b4e7">СЛЕД КРОВИ</div>
 <div style="position:absolute;right:18%;top:25%;font-size:23px;color:#c5a6d9">?</div>
 <div style="position:absolute;right:24%;bottom:16%;font-size:23px;color:#c5a6d9">?</div>
 <div style="position:absolute;left:8%;bottom:8%;font-size:9px;color:#a9b4a0">НЕИЗВЕДАННАЯ ЗЕМЛЯ</div></div>
 <p class="gold">След крови · подойди к знаку в Лесу проклятых, чтобы раскрыть тайну.</p>${returnToGame?'<button class="full start" onclick="resume()">ВЕРНУТЬСЯ В ИГРУ</button>':'<button class="full" onclick="main()">НАЗАД</button>'}`);
}
function openWorldMap(){
 if(state!=="play")return;
 soundtrack.pause();state="pause";release();worldMap(true);
}
function bestiary(){
 if(!save.bestiary){panel(`<h2>БЕСТИАРИЙ ЗАКРЫТ</h2><p>Купи Бестиарий в магазине, чтобы вести летопись поверженных существ.</p><button class="full" onclick="shop()">В МАГАЗИН</button><button class="full" onclick="main()">НАЗАД</button>`);return;}
 const names=["Скелет","Призрак","Кровавый демон","Падший рыцарь","Лесной мученик","Пепельный рейдер","Хранитель оберега"];
 const total=names.reduce((n,_,i)=>n+(Number(save.bestiaryKills[i])||0),0);
 panel(`<div class="title-kicker">Полевые записи охотника</div><h2>БЕСТИАРИЙ</h2><p class="gold">Всего повержено: ${total}</p>
 ${names.map((name,i)=>`<div style="display:flex;justify-content:space-between;gap:12px;text-align:left;padding:10px;border:1px solid #383542;background:#0d0f18;margin:5px 0"><span>${name}</span><b class="gold">${Number(save.bestiaryKills[i])||0}</b></div>`).join("")}
 <button class="full" onclick="main()">НАЗАД</button>`);
}

function buy(id){
let price=60+save[id]*50;
if(save.gold>=price&&save[id]<10){
save.gold-=price;
save[id]++;
store();
shop();
}
}

function book(){
panel(`
<h2>ДОСТИЖЕНИЯ</h2>
${awards.map((a,i)=>`
<p style="text-align:left">
${save.awards.includes(i)?"🏆":"🔒"} ${a}
</p>`).join("")}
<button class="full" onclick="main()">НАЗАД</button>
`);
}

function characterProgression(){
state="progression";
panel(`<div class="hero-select-screen"><div class="title-kicker">Постоянное развитие</div><h2>ПРОКАЧКА ПЕРСОНАЖЕЙ</h2><p>Улучшения покупаются за золото и сохраняются между забегами.</p><div class="hero-grid"><button class="hero-card selected" onclick="rangerPermanentMenu()"><span class="hero-card-symbol">➶</span><b>Следопыт</b><small>Урон · Здоровье · Броня</small><em>ОТКРЫТ</em></button></div><p class="gold">🪙 ${save.gold} золота</p><button class="title-start" onclick="main()">НАЗАД В ГЛАВНОЕ МЕНЮ</button></div>`);
}
function rangerPermanentMenu(){
state="progression";
const r=save.ranger;
const branches=[["damage","УРОН","Сила атаки · Скорость стрельбы · Критический шанс"],["health","ЗДОРОВЬЕ","Воскрешение · Запас HP · Регенерация · Скорость"],["armor","БРОНЯ","Поглощение · Уклонение · Отражение"]];
panel(`<div class="hero-select-screen"><div class="title-kicker">Постоянное развитие · Следопыт</div><h2>ВЕТКИ ПРОКАЧКИ</h2><p class="gold">🪙 ${save.gold} золота</p><div class="hero-grid">${branches.map(v=>`<button class="hero-card" onclick="rangerPermanentBranch('${v[0]}')"><span class="hero-card-symbol">${v[0]==="damage"?"⚔":v[0]==="health"?"♥":"⛨"}</span><b>${v[1]}</b><small>${v[2]}</small><em>ОТКРЫТЬ</em></button>`).join("")}</div><button class="title-start" onclick="characterProgression()">НАЗАД</button></div>`);
}
function rangerPermanentBranch(k){
state="progression";
const defs={
damage:[["damage","МЕТКИЙ ВЫСТРЕЛ","+12% урона",8],["rate","БЫСТРАЯ ТЕТИВА","+10% скорости стрельбы",8],["crit","СМЕРТЕЛЬНАЯ ТОЧНОСТЬ","+7% критического шанса",8]],
health:[["revives","ВТОРОЕ ДЫХАНИЕ","+1 воскрешение (максимум 3)",3],["hp","КРЕПКОЕ ТЕЛО","+20 максимального HP",8],["regen","ЖИВИТЕЛЬНАЯ СИЛА","+0.6 HP/с",7],["speed","ЛЁГКИЙ ШАГ","+8% скорости движения",8]],
armor:[["armor","ЗАКАЛЁННАЯ КОЖА","+6% поглощения урона",8],["dodge","ШАГ В СТОРОНУ","+5% уклонения",7],["reflect","ОТВЕТНЫЙ УДАР","+5% отражения атаки",6]]
};
const names={damage:"ВЕТКА УРОНА",health:"ВЕТКА ЗДОРОВЬЯ",armor:"ВЕТКА БРОНИ"};
panel(`<div class="hero-select-screen"><div class="title-kicker">Следопыт · ${names[k]}</div><h2>${names[k]}</h2><p class="gold">🪙 ${save.gold} золота</p>${defs[k].map(([id,name,desc,max])=>{const rank=save.ranger[id]||0,price=50+rank*35,done=rank>=max;return `<button class="full" ${done||save.gold<price?"disabled":""} onclick="buyRangerUpgrade('${id}',${max},'${k}')"><b>${name}</b><small>${desc} · Уровень ${rank}/${max}</small><small>${done?"МАКСИМУМ":price+" золота"}</small></button>`;}).join("")}<button class="title-start" onclick="rangerPermanentMenu()">НАЗАД К ВЕТКАМ</button></div>`);
}
function buyRangerUpgrade(id,max,k){
const rank=save.ranger[id]||0,price=50+rank*35;
if(rank>=max||save.gold<price)return;
save.gold-=price;save.ranger[id]=rank+1;store();rangerPermanentBranch(k);
}
function upgrade(){
state="upgrade";
release();

let options=[
["Сила","+20% урона",()=>p.damage*=1.2],
["Живучесть","+25 HP",()=>{p.max+=25;p.hp+=25;}],
["Пламя","+1 огненная сфера",()=>p.fire++,p.fire<5],
["Молния","+1 цель разряда",()=>p.bolt++,p.bolt<6],
["Клинки","+1 вращающийся клинок",()=>p.blades++,p.blades<7],
["Мультивыстрел","+1 снаряд",()=>p.multi++,p.multi<6],
["Магнит","+25 радиуса сбора",()=>p.magnet+=25],
["Регенерация","+0.5 HP/сек",()=>p.regen+=.5,p.regen<4],
["Броня","−7% входящего урона",()=>p.armor+=.07,p.armor<.49],
["Вампиризм","+1% лечения от урона",()=>p.leech+=.01,p.leech<.05],
["Точность","+8% критического шанса",()=>p.crit+=.08,p.crit<.72],
["Ярость","Атака быстрее на 14%",()=>p.rate*=.86,p.rate>.12],
["Жадность","+20% получаемого опыта",()=>p.xpBonus+=.2,p.xpBonus<1.01],
["Ускоренные снаряды","+15% скорости снарядов",()=>p.projectileSpeed*=1.15,p.projectileSpeed<500],
["Охотничий инстинкт","+25 к дальности автоатаки",()=>p.range+=25,p.range<390],
["Смертельный удар","+0.25× критического урона",()=>p.critPower+=.25,p.critPower<4],
["Метательное копьё","+1 копьё, пробивающее до 4 врагов",()=>p.spear++,p.spear<5],
["Выплеск яда","+1 уровень ядовитого выброса",()=>p.poison++,p.poison<5],
["Ледяная глыба","+1 уровень замораживающей атаки",()=>p.ice++,p.ice<5],
["Порыв воздуха","+1 уровень отталкивающей волны",()=>p.gust++,p.gust<5],
["Маленький дракон","+1 уровень серого драконьего плевка",()=>p.dragon++,p.dragon<5],
["Закалка","+20 к максимуму здоровья и лечение",()=>{p.max+=20;p.hp=Math.min(p.max,p.hp+20);},p.max<300],
["Лёгкая поступь","+8% скорости движения",()=>p.speed*=1.08,p.speed<150],
["Тяжёлые удары","+12% базового урона",()=>p.damage*=1.12],
["Притяжение","+35 радиуса сбора опыта",()=>p.magnet+=35,p.magnet<300]
].filter(o=>o[3]!==false);

if(p.fire>=5&&p.critPower>=2.5&&!p.evoFire)
options.push(["Эволюция: Адское пламя","Огненные сферы взрываются сильнее и наносят больше урона",()=>p.evoFire=true]);
if(p.bolt>=6&&p.range>=265&&!p.evoBolt)
options.push(["Эволюция: Грозовой разряд","Молния поражает больше целей и прыгает дальше",()=>p.evoBolt=true]);
if(p.blades>=7&&p.armor>=.14&&!p.evoBlades)
options.push(["Эволюция: Клинки жнеца","Клинки расширяют орбиту и наносят больше урона",()=>p.evoBlades=true]);
if(p.multi>=6&&p.projectileSpeed>=224&&!p.evoMulti)
options.push(["Эволюция: Тайная очередь","Снаряды наносят больше урона и пробивают дополнительную цель",()=>p.evoMulti=true]);

for(const [id,def] of weaponDefinitions){
 if(def.upgrade && p[id]<(def.maxLevel??5))options.push([def.upgrade.name,def.upgrade.description,()=>p[id]++]);
}

let choices=[];

// Если условия эволюции выполнены, одна эволюция гарантированно
// появляется среди трёх вариантов улучшения.
let evolutions=options.filter(o=>o[0].startsWith("Эволюция:"));

if(evolutions.length){
let evolution=evolutions[Math.floor(Math.random()*evolutions.length)];
choices.push(evolution);
options=options.filter(o=>o!==evolution);
}

while(choices.length<3&&options.length){
let index=Math.floor(Math.random()*options.length);
choices.push(options.splice(index,1)[0]);
}

window.selectSkill=i=>{
if(state!=="upgrade")return;
choices[i][2]();
resume();
};

panel(`
<h2>УРОВЕНЬ ${p.lv}</h2>
<p>Выбери благословение</p>

${choices.map((o,i)=>`
<button class="full" onclick="selectSkill(${i})">
${o[0]}
<small>${o[1]}</small>
</button>`).join("")}
`);
}

function victory(){
soundtrack.setMode("ambient");
state="victory";
release();

panel(`
<h2>БОСС ПОВЕРЖЕН!</h2>
<p>🏆 ${diff[level][0]}</p>
<p>Открыта карта «Проклятые руины»</p>
<p class="gold">Добыча: ${Math.floor(gold)}</p>
<button class="full start" onclick="resume()">
∞ ПРОДОЛЖИТЬ
</button>
<button class="full" onclick="finish(true)">
Забрать добычу
</button>
`);
}

function finish(win){
if(state==="over")return;
soundtrack.pause();

state="over";
release();

const lossRate=Math.max(.05,.30-save.purse*.08);
let earned=Math.floor(gold*(win?1:1-lossRate));
const lost=Math.max(0,Math.floor(gold)-earned);
if(!win&&lost>0&&save.soulStone&&!save.pendingSoul){save.pendingSoul={x:p.x,y:p.y,map,gold:lost};save.soulStone=false;}
if(win&&map===1&&level===2){save.ruinsClears=(Number(save.ruinsClears)||0)+1;}
save.gold+=earned;
save.best=Math.max(save.best,Math.floor(time));

if(save.gold>=1000)award(8);

store();

panel(`
<h2>${win?"ПОБЕДА":"ТЫ ПАЛ"}</h2>
<p>
Воскрешения: ${hero===2?p.rangerReviveUsed+"/"+p.rangerRevives:"—"}<br>
Время: ${clock(time)}<br>
Убийств: ${kills}<br>
Уровень: ${p.lv}
</p>
<p class="gold">+${earned} золота</p>
${win&&map===1&&level===2?`<p>Победа в Забытых руинах засчитана.</p>`:""}
${win?"":`<p style="color:#e77373">Потеряно ${lost} золота · кошель уменьшает потери</p>`}
${!win&&save.pendingSoul?`<p class="gold">Камень души сохранил ${save.pendingSoul.gold} золота. Начни забег, чтобы вернуться к месту гибели и забрать его.</p>`:""}
<button class="full start" onclick="start()">
ЕЩЁ РАЗ
</button>
<button class="full" onclick="main()">В МЕНЮ</button>
`);
}

function pause(){
if(state!=="play")return;
soundtrack.pause();
state="pause";
release();
pauseTab("game");
}

function pauseTab(tab){
if(state!=="pause")return;
const tabs=`
<div class="pause-tabs">
<button class="${tab==="game"?"selected":""}" onclick="pauseTab('game')">ИГРА</button>
<button class="${tab==="build"?"selected":""}" onclick="pauseTab('build')">ОРУЖИЕ И ПАССИВКИ</button>
</div>`;
let content="";
if(tab==="build"){
const weapons=[
["Огненные сферы",p.fire,p.evoFire,"Автоматические огненные снаряды"],
["Молния",p.bolt,p.evoBolt,"Цепной разряд по врагам"],
["Вращающиеся клинки",p.blades,p.evoBlades,"Защита вокруг героя"],
["Мультивыстрел",p.multi,p.evoMulti,"Количество обычных снарядов"],
["Метательное копьё",p.spear,false,"Пробивает несколько целей"],
["Выплеск яда",p.poison,false,"Ядовитая область с периодическим уроном"],
["Ледяная глыба",p.ice,false,"Замораживает поражённых врагов"],
["Порыв воздуха",p.gust,false,"Отбрасывает врагов от героя"],
["Маленький дракон",p.dragon,false,"Спутник плюётся серыми сгустками"]
];
const passives=[
["Урон",Math.round(p.damage)],
["Скорость атаки",(1/p.rate).toFixed(2)+"×"],
["Скорость движения",Math.round(p.speed)],
["Максимальное здоровье",Math.round(p.max)],
["Регенерация",p.regen.toFixed(1)+" HP/с"],
["Броня",Math.round(p.armor*100)+"%"],
["Вампиризм",Math.round(p.leech*100)+"%"],
["Критический шанс",Math.round(p.crit*100)+"%"],["Воскрешения",p.rangerRevives||0],["Уклонение",Math.round((p.rangerDodge||0)*100)+"%"],["Отражение",Math.round((p.rangerReflect||0)*100)+"%"],
["Критический урон",p.critPower.toFixed(2)+"×"],
["Радиус сбора",Math.round(p.magnet)],
["Дальность атаки",Math.round(p.range)],
["Бонус опыта",Math.round(p.xpBonus*100)+"%"]
];
content=`
<h2>ТВОЙ АРСЕНАЛ</h2>
<div class="pause-build-section">ОРУЖИЕ</div>
<div class="pause-build-grid">${weapons.map(w=>`
<div class="pause-build-card"><b>${w[0]}</b><strong>${w[1]} ур.</strong><small>${w[2]?"ЭВОЛЮЦИЯ ОТКРЫТА":w[3]}</small></div>`).join("")}</div>
<div class="pause-build-section">ПАССИВНЫЕ ХАРАКТЕРИСТИКИ</div>
<div class="pause-passives">${passives.map(v=>`
<div><span>${v[0]}</span><b>${v[1]}</b></div>`).join("")}</div>`;
}else{
content=`<h2>ПАУЗА</h2><p>${clock(time)} · Уровень ${p.lv}</p>
<button class="full start" onclick="resume()">ПРОДОЛЖИТЬ</button>
<button class="full" onclick="finish(false)">Покинуть забег (−30%)</button>`;
}
panel(tabs+content);
}

function resume(){
soundtrack.resume();
state="play";
$("menu").classList.add("hidden");
}
