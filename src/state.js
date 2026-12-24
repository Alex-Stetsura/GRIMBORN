// GRIMBORN | state
const $=id=>document.getElementById(id);
const canvas=$("game");
const c=canvas.getContext("2d");
const dark=document.createElement("canvas");
const d=dark.getContext("2d");

let W,H;
// Logical view and input coordinates never change when visual density changes.
// Only main canvas is sharper; darkness and terrain caches retain logical size.
let artDensity=1,artLowSamples=0,artHighSamples=0;
function desiredArtDensity(){const q=window.gameSettings?.graphics;return q==="high"?2:q==="medium"?1.5:1;}
function applyArtDensity(next){
 const cap=Math.sqrt(700000/Math.max(1,W*H));artDensity=Math.max(1,Math.min(next,cap));
 const bw=Math.ceil(W*artDensity),bh=Math.ceil(H*artDensity);
 if(canvas.width!==bw||canvas.height!==bh){canvas.width=bw;canvas.height=bh;}
 c.setTransform?.(bw/W,0,0,bh/H,0,0);c.imageSmoothingEnabled=artDensity!==1;
 if(canvas.style)canvas.style.imageRendering=artDensity>1?"auto":"pixelated";
}
function resetArtDensity(){artLowSamples=artHighSamples=0;applyArtDensity(desiredArtDensity());}
function sampleArtDensity(fps){
 if(state!=="play"||window.CampaignCoop?.active)return;
 if(fps<42){artLowSamples++;artHighSamples=0;}
 else if(fps>=55){artHighSamples++;artLowSamples=0;}
 else {artLowSamples=artHighSamples=0;}
 if(artLowSamples>=2&&artDensity>1.01){applyArtDensity(artDensity>1.51?1.5:1);artLowSamples=0;}
 if(artHighSamples>=8&&artDensity+.05<desiredArtDensity()){applyArtDensity(Math.min(desiredArtDensity(),artDensity+.5));artHighSamples=0;}
}
function resize(){
 let s=Math.min(innerWidth,innerHeight)<600?2:3;
 W=Math.ceil(innerWidth/s);H=Math.ceil(innerHeight/s);
 dark.width=W;dark.height=H;resetArtDensity();
}
resize();
addEventListener("resize",resize);

const rnd=(a,b)=>a+Math.random()*(b-a);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));

function hash(x,y){
let n=Math.sin(x*127.1+y*311.7)*43758.5453;
return n-Math.floor(n);
}

let save={
gold:100000,damage:0,health:0,speed:0,
kills:0,best:0,awards:[],forest:true,ashlands:true
};

try{
Object.assign(save,
JSON.parse(localStorage.getItem("grimborn_test1_qa_save_v1")||"{}"));
}catch(e){}
save.ranger=Object.assign({
damage:0,rate:0,crit:0,revives:0,hp:0,regen:0,speed:0,armor:0,dodge:0,reflect:0
},save.ranger||{});
// Only the new class branches use this namespace; existing ranger ranks retain
// their original storage and formulas for backwards compatibility.
// A node defines [id, title, description per purchase, maximum rank, stat effect].
const permanentClassDefinitions={
 barbarian:{hero:0,symbol:"⚒",name:"Варвар",branches:{
  damage:{name:"ЯРОСТЬ",symbol:"⚔",summary:"Урон · Ритм ударов · Критические удары",nodes:[
   ["damage","РУБЯЩАЯ СИЛА","+12% к урону",8,(p,r)=>p.damage*=Math.pow(1.12,r)],
   ["rate","БОЕВОЙ РИТМ","−10% к интервалу основной атаки",8,(p,r)=>p.rate*=Math.pow(.9,r)],
   ["crit","НЕИСТОВСТВО","+5 п.п. критического шанса",8,(p,r)=>p.crit=Math.min(.65,p.crit+.05*r)],
   ["critPower","СОКРУШИТЕЛЬНЫЙ УДАР","+0.15× к критическому множителю",6,(p,r)=>p.critPower+=.15*r]
  ]},
  health:{name:"СТОЙКОСТЬ",symbol:"♥",summary:"Запас HP · Восстановление · Скорость",nodes:[
   ["hp","МОЩНОЕ ТЕЛО","+20 максимального HP",8,(p,r)=>{p.max+=20*r;p.hp+=20*r;}],
   ["regen","СТАЛЬНАЯ ВОЛЯ","+0.4 HP/с регенерации",7,(p,r)=>p.regen+=.4*r],
   ["speed","НАТИСК","+5% к скорости движения",8,(p,r)=>p.speed*=Math.pow(1.05,r)]
  ]},
  armor:{name:"ЖЕЛЕЗНАЯ КОЖА",symbol:"⛨",summary:"Броня · Защита после удара · Рывок",nodes:[
   ["armor","КОВАНЫЙ ДОСПЕХ","+6 п.п. поглощения урона",8,(p,r)=>p.armor=Math.min(.55,p.armor+.06*r)],
   ["inv","НЕСОКРУШИМЫЙ","+0.04 с неуязвимости после урона",6,(p,r)=>p.classInvTime=.04*r],
   ["dash","ВИХРЬ БОЯ","−0.15 с к перезарядке рывка",6,(p,r)=>p.classDashCD=3-.15*r]
  ]}
 }},
 necromancer:{hero:1,symbol:"✧",name:"Некромант",branches:{
  damage:{name:"ТЁМНАЯ МАГИЯ",symbol:"✧",summary:"Урон · Скорость каста · Дальность · Снаряды",nodes:[
   ["damage","ПЕЧАТЬ ПРАХА","+10% к урону",8,(p,r)=>p.damage*=Math.pow(1.1,r)],
   ["rate","ЗАПРЕТНЫЙ РИТУАЛ","−8% к интервалу основной атаки",8,(p,r)=>p.rate*=Math.pow(.92,r)],
   ["range","ВЗОР БЕЗДНЫ","+6 к дальности выбора цели",5,(p,r)=>p.range+=6*r],
   ["projectile","МЕТКА БЕЗДНЫ","+8% к базовой скорости снарядов",6,(p,r)=>p.projectileSpeed*=Math.pow(1.08,r)]
  ]},
  knowledge:{name:"ЗНАНИЕ ДУШ",symbol:"☽",summary:"Опыт · Сбор эссенции · Критический шанс",nodes:[
   ["xp","ПОГЛОЩЕНИЕ ДУШ","+6% получаемого опыта",6,(p,r)=>p.xpBonus+=.06*r],
   ["magnet","ЭХО УМЕРШИХ","+12 к радиусу сбора опыта",6,(p,r)=>p.magnet+=12*r],
   ["crit","ПРОКЛЯТАЯ ТОЧНОСТЬ","+5 п.п. критического шанса",6,(p,r)=>p.crit=Math.min(.65,p.crit+.05*r)]
  ]},
  armor:{name:"ПОКРОВ ТЕНЕЙ",symbol:"⛨",summary:"Запас HP · Восстановление · Броня",nodes:[
   ["hp","ТЕЛО ИЗ ПЕПЛА","+12 максимального HP",8,(p,r)=>{p.max+=12*r;p.hp+=12*r;}],
   ["regen","ДАР НЕБЫТИЯ","+0.35 HP/с регенерации",7,(p,r)=>p.regen+=.35*r],
   ["armor","ПЛАЩ ТЕНЕЙ","+4 п.п. поглощения урона",6,(p,r)=>p.armor=Math.min(.55,p.armor+.04*r)]
  ]}
 }},
 morbius:{hero:3,symbol:"☠",name:"Морбиус",branches:{
  damage:{name:"НОЧНАЯ ОХОТА",symbol:"⚔",summary:"Урон · Скорость атаки · Критический урон",nodes:[
   ["damage","КЛЫКИ НОЧИ","+10% к урону",8,(p,r)=>p.damage*=Math.pow(1.1,r)],
   ["rate","ХИЩНИК","−8% к интервалу основной атаки",8,(p,r)=>p.rate*=Math.pow(.92,r)],
   ["critPower","КРОВАВАЯ РАСПРАВА","+0.12× к критическому множителю",6,(p,r)=>p.critPower+=.12*r]
  ]},
  blood:{name:"КРОВАВЫЙ ОБЕТ",symbol:"♥",summary:"Вампиризм · Запас HP · Регенерация · Скорость",nodes:[
   ["leech","ЖАЖДА КРОВИ","+1 п.п. вампиризма; +0.2 HP к лимиту за удар (+0.12 HP/с к лимиту на Страннике)",6,(p,r)=>{p.leech+=.01*r;p.classLeechHitLimit=3+.2*r;p.classLeechRecovery=.12*r;}],
   ["hp","БЕССМЕРТНАЯ ПЛОТЬ","+14 максимального HP",8,(p,r)=>{p.max+=14*r;p.hp+=14*r;}],
   ["regen","КРОВАВОЕ СЕРДЦЕ","+0.3 HP/с регенерации",7,(p,r)=>p.regen+=.3*r],
   ["speed","СТРЕМИТЕЛЬНАЯ ТЕНЬ","+6% к скорости движения",8,(p,r)=>p.speed*=Math.pow(1.06,r)]
  ]},
  armor:{name:"ТЁМНЫЙ ПОКРОВ",symbol:"⛨",summary:"Броня · Защита после удара · Рывок",nodes:[
   ["armor","КОЖА ВАМПИРА","+5 п.п. поглощения урона",6,(p,r)=>p.armor=Math.min(.55,p.armor+.05*r)],
   ["inv","РАСТВОРЕНИЕ ВО МРАКЕ","+0.04 с неуязвимости после урона",6,(p,r)=>p.classInvTime=.04*r],
   ["dash","КРЫЛЬЯ НОЧИ","−0.15 с к перезарядке рывка",6,(p,r)=>p.classDashCD=3-.15*r]
  ]}
 }},
 berserker:{hero:4,symbol:"⚔",name:"Берсерк",branches:{
  damage:{name:"БЕШЕНСТВО",symbol:"⚔",summary:"Урон · Ритм · Ярость",nodes:[
   ["damage","ДВОЙНАЯ СЕКИРА","+10% урона",8,(p,r)=>p.damage*=1.1**r],
   ["rate","БУЙСТВО","−8% интервала",8,(p,r)=>p.rate*=.92**r],
   ["frenzy","КРОВАВЫЙ ГНЕВ","+5 п.п. предельной ярости",5,(p,r)=>p.frenzyBonus=.05*r]]},
  health:{name:"ВЫНОСЛИВОСТЬ",symbol:"♥",summary:"HP · Регенерация · Скорость",nodes:[
   ["hp","ЖИВУЧЕСТЬ","+14 HP",8,(p,r)=>{p.max+=14*r;p.hp+=14*r;}],
   ["regen","ВТОРОЕ ДЫХАНИЕ","+0.3 HP/с",7,(p,r)=>p.regen+=.3*r],
   ["speed","ПОГОНЯ","+5% скорости",8,(p,r)=>p.speed*=1.05**r]]},
  armor:{name:"НЕУКРОТИМОСТЬ",symbol:"⛨",summary:"Броня · Рывок · Крит",nodes:[
   ["armor","РУНЫ КРОВИ","+4 п.п. брони",6,(p,r)=>p.armor=Math.min(.55,p.armor+.04*r)],
   ["dash","НАТИСК","−0.15 с рывка",6,(p,r)=>p.classDashCD=3-.15*r],
   ["crit","ЯРОСТНЫЕ УДАРЫ","+4 п.п. крита",6,(p,r)=>p.crit=Math.min(.65,p.crit+.04*r)]]}
 }},
 cursedKnight:{hero:5,symbol:"⛨",name:"Проклятый рыцарь",branches:{
  damage:{name:"КЛИНОК МОГИЛ",symbol:"⚔",summary:"Урон · Скорость атаки · Дальность",nodes:[
   ["damage","ЧЁРНАЯ СТАЛЬ","+10% урона",8,(p,r)=>p.damage*=1.1**r],
   ["rate","ТЯЖЁЛЫЙ ВЗМАХ","−8% интервала",8,(p,r)=>p.rate*=.92**r],
   ["range","ДЛИННЫЙ КЛИНОК","+4 дальности",5,(p,r)=>p.range+=4*r]]},
  health:{name:"БЕССМЕРТНЫЙ ОБЕТ",symbol:"♥",summary:"HP · Регенерация · Движение",nodes:[
   ["hp","МОГИЛЬНАЯ ПЛОТЬ","+18 HP",8,(p,r)=>{p.max+=18*r;p.hp+=18*r;}],
   ["regen","ВОЗРОЖДЕНИЕ","+0.3 HP/с",7,(p,r)=>p.regen+=.3*r],
   ["speed","СТАЛЬНЫЕ ШАГИ","+4% скорости",8,(p,r)=>p.speed*=1.04**r]]},
  armor:{name:"ЩИТ ПРОКЛЯТЫХ",symbol:"⛨",summary:"Броня · Защита · Рывок",nodes:[
   ["armor","ЛАТЫ МОГИЛ","+5 п.п. брони",6,(p,r)=>p.armor=Math.min(.55,p.armor+.05*r)],
   ["inv","НЕПРЕКЛОННОСТЬ","+0.04 с неуязвимости",6,(p,r)=>p.classInvTime=.04*r],
   ["dash","ЩИТОВОЙ УДАР","−0.15 с рывка",6,(p,r)=>p.classDashCD=3-.15*r]]}
 }},
 witch:{hero:6,symbol:"☽",name:"Ведьма",branches:{
  damage:{name:"ВЕДЬМИН РИТУАЛ",symbol:"✧",summary:"Урон · Скорость каста · Взрыв",nodes:[
   ["damage","ПРОКЛЯТИЕ","+10% урона",8,(p,r)=>p.damage*=1.1**r],
   ["rate","ШЁПОТ","−8% интервала",8,(p,r)=>p.rate*=.92**r],
   ["splash","ВЕДЬМИН КРУГ","+3 радиуса взрыва",5,(p,r)=>p.hexRadius=30+3*r]]},
  health:{name:"АЛХИМИЯ",symbol:"♥",summary:"HP · Регенерация · Скорость",nodes:[
   ["hp","ЭЛИКСИР","+12 HP",8,(p,r)=>{p.max+=12*r;p.hp+=12*r;}],
   ["regen","ЗЕЛЬЕ ЖИЗНИ","+0.35 HP/с",7,(p,r)=>p.regen+=.35*r],
   ["speed","ВЕТЕР НОЧИ","+5% скорости",8,(p,r)=>p.speed*=1.05**r]]},
  armor:{name:"ПЕЧАТЬ ЛУНЫ",symbol:"⛨",summary:"Броня · Опыт · Дальность",nodes:[
   ["armor","ОБЕРЕГ","+4 п.п. брони",6,(p,r)=>p.armor=Math.min(.55,p.armor+.04*r)],
   ["xp","ТАЙНОЕ ЗНАНИЕ","+5% опыта",6,(p,r)=>p.xpBonus+=.05*r],
   ["range","ВЗОР ЛУНЫ","+6 дальности",5,(p,r)=>p.range+=6*r]]}
 }}
};
// Friends: independent permanent ranks, using the existing node
// pricing and caps. Each tree changes only its own player's run stats.
Object.assign(permanentClassDefinitions,{
 ashas:{hero:7,name:"Заклинатель",symbol:"✧",branches:{
  damage:{name:"ДВОЙНАЯ МАГИЯ",symbol:"✧",summary:"Урон · Ритм каста · Скорость снарядов",nodes:[["damage","СИЛА ДВУХ РУК","+10% урона",8,(p,r)=>p.damage*=1.1**r],["rate","ДВОЙНОЙ РИТМ","−8% интервала атаки",8,(p,r)=>p.rate*=.92**r],["projectile","ПОТОК МАНЫ","+7% скорости снарядов",6,(p,r)=>p.projectileSpeed*=1.07**r]]},
  health:{name:"МАНТИЯ",symbol:"♥",summary:"HP · Реген · Движение",nodes:[["hp","ЖИЗНЕННАЯ МАНТИЯ","+14 HP",8,(p,r)=>{p.max+=14*r;p.hp+=14*r;}],["regen","ТИХАЯ МАНА","+0.3 HP/с",7,(p,r)=>p.regen+=.3*r],["speed","ВОЗДУШНЫЙ ШАГ","+5% скорости",8,(p,r)=>p.speed*=1.05**r]]},
  armor:{name:"ОБЕРЕГ",symbol:"⛨",summary:"Броня · Крит · Дальность",nodes:[["armor","ПЛЕТЕНИЕ","+4 п.п. брони",6,(p,r)=>p.armor=Math.min(.55,p.armor+.04*r)],["crit","ТОЧНЫЙ КАСТ","+5 п.п. крит. шанса",6,(p,r)=>p.crit=Math.min(.65,p.crit+.05*r)],["range","ДАЛЬНИЙ ВЗОР","+6 дальности",5,(p,r)=>p.range+=6*r]]}}},
 leinad:{hero:8,name:"Арахнид",symbol:"✣",branches:{
  damage:{name:"КОГТИ",symbol:"⚔",summary:"Урон · Ритм · Крит",nodes:[["damage","ОСТРЫЕ КОГТИ","+10% урона",8,(p,r)=>p.damage*=1.1**r],["rate","БЫСТРЫЙ РАЗМАХ","−8% интервала атаки",8,(p,r)=>p.rate*=.92**r],["crit","УКУС","+5 п.п. крит. шанса",6,(p,r)=>p.crit=Math.min(.65,p.crit+.05*r)]]},
  health:{name:"ЗВЕРИНАЯ ЛОВКОСТЬ",symbol:"♥",summary:"HP · Реген · Скорость",nodes:[["hp","КРЕПКИЙ ПАНЦИРЬ","+16 HP",8,(p,r)=>{p.max+=16*r;p.hp+=16*r;}],["regen","ЛИНЬКА","+0.3 HP/с",7,(p,r)=>p.regen+=.3*r],["speed","ЧЕТЫРЕ ЛАПЫ","+5% скорости",8,(p,r)=>p.speed*=1.05**r]]},
  armor:{name:"ПАНЦИРЬ",symbol:"⛨",summary:"Броня · Рывок · Дальность",nodes:[["armor","ХИТИН","+4 п.п. брони",6,(p,r)=>p.armor=Math.min(.55,p.armor+.04*r)],["dash","ПРЫЖОК","−0.12 с рывка",6,(p,r)=>p.classDashCD=3-.12*r],["range","ДЛИННЫЕ КОГТИ","+4 дальности",5,(p,r)=>p.range+=4*r]]}}},
 chapaevsk:{hero:9,name:"Глашатай",symbol:"♪",branches:{
  damage:{name:"ГОЛОС",symbol:"♪",summary:"Урон · Ритм · Крит",nodes:[["damage","МОЩНЫЙ КРИК","+10% урона",8,(p,r)=>p.damage*=1.1**r],["rate","ДЫХАНИЕ","−8% интервала атаки",8,(p,r)=>p.rate*=.92**r],["crit","РЕЗОНАНС","+5 п.п. крит. шанса",6,(p,r)=>p.crit=Math.min(.65,p.crit+.05*r)]]},
  health:{name:"ВЫНОСЛИВОСТЬ",symbol:"♥",summary:"HP · Реген · Скорость",nodes:[["hp","КРЕПКИЕ ЛЁГКИЕ","+16 HP",8,(p,r)=>{p.max+=16*r;p.hp+=16*r;}],["regen","ВОССТАНОВЛЕНИЕ","+0.3 HP/с",7,(p,r)=>p.regen+=.3*r],["speed","БЫСТРЫЙ ШАГ","+5% скорости",8,(p,r)=>p.speed*=1.05**r]]},
  armor:{name:"ОТЗВУК",symbol:"⛨",summary:"Броня · Рывок · Радиус",nodes:[["armor","ЗВУКОВОЙ ПОКРОВ","+4 п.п. брони",6,(p,r)=>p.armor=Math.min(.55,p.armor+.04*r)],["dash","ПЕРЕХОД","−0.12 с рывка",6,(p,r)=>p.classDashCD=3-.12*r],["range","ДАЛЬНЕЕ ЭХО","+4 радиуса",5,(p,r)=>p.range+=4*r]]}}}
});
const classRankRecord=value=>value&&typeof value==="object"&&!Array.isArray(value)?value:{};
const normalizedClassRank=(value,max)=>{
 const n=typeof value==="number"||typeof value==="string"?Number(value):0;
 return Number.isFinite(n)?clamp(Math.floor(n),0,max):0;
};
save.classRanks={...classRankRecord(save.classRanks)};
for(const [id,def] of Object.entries(permanentClassDefinitions)){
 const ranks=save.classRanks[id]={...classRankRecord(save.classRanks[id])};
 for(const branch of Object.values(def.branches))for(const [nodeId,,,max] of branch.nodes)
  ranks[nodeId]=normalizedClassRank(ranks[nodeId],max);
}
function getClassProgression(id){
 return Object.hasOwn(permanentClassDefinitions,id)?permanentClassDefinitions[id]:null;
}
function classProgressionUnlocked(def){return !!def&&heroUnlocked(def.hero);}
function classUpgradePrice(rank){return 50+rank*35;}
function applyClassRanks(player){
 const id=Object.keys(permanentClassDefinitions).find(key=>permanentClassDefinitions[key].hero===hero);
 const def=id&&getClassProgression(id);
 if(!classProgressionUnlocked(def))return;
 for(const branch of Object.values(def.branches))for(const [nodeId,,,max,apply] of branch.nodes){
  const rank=normalizedClassRank(save.classRanks[id][nodeId],max);
  if(rank>0)apply(player,rank);
 }
}

save.ruinsClears=Number(save.ruinsClears)||0;
save.forest=true;save.ashlands=true; // TEST1 QA only: all eight maps available
save.mapChart=!!save.mapChart;save.bestiary=!!save.bestiary;
save.purse=Math.max(0,Math.min(3,Number(save.purse)||0));
save.soulStone=!!save.soulStone;save.midas=!!save.midas;save.clock=!!save.clock;save.morbius=!!save.morbius;
save.bestiaryKills=Object.assign({},save.bestiaryKills||{});
save.pendingSoul=save.pendingSoul&&typeof save.pendingSoul==="object"?save.pendingSoul:null;
save.morbiusHero=!!save.morbiusHero;

function store(){
if(window.CampaignCoop?.active)return;
try{
localStorage.setItem("grimborn_test1_qa_save_v1",JSON.stringify(save));
}catch(e){}
}

const heroes=[
["Варвар",175,25,72,.60,"#a45b35"],
["Некромант",110,33,78,.50,"#884db2"],
["Охотница",125,20,91,.31,"#42845e"],
["Морбиус",132,24,80,.48,"#9d3e62"],
["Берсерк",145,22,82,.43,"#d56b35"],
["Проклятый рыцарь",190,25,70,.63,"#588b72"],
["Ведьма",105,26,82,.50,"#9264bf"],
["Заклинатель",105,26,79,.60,"#518fc2"],
["Арахнид",140,19,92,.45,"#688d59"],
["Глашатай",145,23,76,.80,"#aa855c"]
];
function heroUnlocked(id){return Number.isInteger(id)&&id>=0&&id<heroes.length&&(id<3||id>=7&&id<=9||(id===3?!!save.morbiusHero:save.challengeHeroes?.[id]===true));}
function isMeleeHero(id){return id===0||id===4||id===5||id===8||id===9;}
const lockedHeroes=["Морбиус","Берсерк","Проклятый рыцарь","Ведьма","Паладин","Дуэлянт","Шаман","Кровопийца","Стрелок","Монах","Повелительница теней","Изгнанник"];
const morbiusPoint={x:-17000,y:0};
const morbiusArenaRadius=170;
let morbiusFight=false,morbiusEncounterDone=false;

const diff=[
["Странник",.75,.75,.8],
["Воин",.82,.88,1.2],
["Кошмар",.88,.94,2]
];

const awards=[
"Первое убийство",
"Охотник — 100 убийств",
"Палач — 1000 убийств",
"Уровень 10",
"Тайна Древних",
"Победа — Странник",
"Победа — Воин",
"Победа — Кошмар",
"Богач — 1000 золота",
"Выжить 10 минут"
];

let hero=0,level=0,map=0;
let state="menu";
let p={x:0,y:0,inv:0};
let enemies=[],shots=[],enemyShots=[],gems=[],fx=[],lights=[],poisonPools=[];
let keys={},stick=null,mx=0,my=0;
let time=0,anim=0,gold=0,kills=0;
let spawnCD=0,nextBoss=180,boss=null,bossSpawnCount=0,altar;
let altarRollMinute=0,portal=null,portalMode=false;
let toastTimer;
let screenShake=0;
let soulCache=null;
