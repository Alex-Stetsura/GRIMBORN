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
const ART_PIXEL_CAP=700000;
function desiredArtDensity(){
 const q=window.gameSettings?.graphics;
 if(q==="high"&&window.gameSettings?.renderResolution==="sharp"){
  // DPR is a presentation limit, never a world/camera or pointer scale.
  // Optional sharp view raises backing density to at most 145% of CSS
  // on a high-DPR screen, while the existing Auto remains unchanged.
  const dpr=Math.max(1,Number(window.devicePixelRatio)||1),cssScale=Math.min(innerWidth/W,innerHeight/H);
  return Math.max(2,cssScale*Math.min(dpr,1.45));
 }
 return q==="high"?2:q==="medium"?1.5:1;
}
function applyArtDensity(next){
 const before=artDensity,cap=Math.sqrt(ART_PIXEL_CAP/Math.max(1,W*H));
 artDensity=Math.min(Math.max(1,next),cap);
 if((before>1.01)!==(artDensity>1.01))window.clearTerrainCache?.();
 let bw=Math.max(1,Math.ceil(W*artDensity)),bh=Math.max(1,Math.ceil(H*artDensity));
 // Rounding up both axes can exceed a square-root cap. Round down only
 // in that boundary case; even very large logical displays respect it.
 if(bw*bh>ART_PIXEL_CAP){bw=Math.max(1,Math.floor(W*artDensity));bh=Math.max(1,Math.floor(H*artDensity));}
 if(bw*bh>ART_PIXEL_CAP){if(bw>=bh)bw=Math.max(1,Math.floor(ART_PIXEL_CAP/bh));else bh=Math.max(1,Math.floor(ART_PIXEL_CAP/bw));}
 if(canvas.width!==bw||canvas.height!==bh){canvas.width=bw;canvas.height=bh;}
 c.setTransform?.(bw/W,0,0,bh/H,0,0);c.imageSmoothingEnabled=window.gameSettings?.graphics!=="low";
 if(canvas.style)canvas.style.imageRendering=window.gameSettings?.graphics==="low"?"pixelated":"auto";
}
function resetArtDensity(){artLowSamples=artHighSamples=0;applyArtDensity(desiredArtDensity());}
function sampleArtDensity(fps){
 if(state!=="play"||window.CampaignCoop?.active)return;
 // High quality is an explicit choice: never switch it to the pixel-art fallback
 // when the frame rate dips. Keep logical input/world coordinates and area cap.
 if(window.gameSettings?.graphics==="high"){artLowSamples=artHighSamples=0;return;}
 if(fps<42){artLowSamples++;artHighSamples=0;}
 else if(fps>=55){artHighSamples++;artLowSamples=0;}
 else {artLowSamples=artHighSamples=0;}
 if(artLowSamples>=2&&artDensity>1.01){applyArtDensity(artDensity>1.51?1.5:1);artLowSamples=0;}
 if(artHighSamples>=8&&artDensity+.05<desiredArtDensity()){applyArtDensity(Math.min(desiredArtDensity(),artDensity+.5));artHighSamples=0;}
}
function resize(){
let s=Math.min(innerWidth,innerHeight)<600?2:3;
const w=Math.ceil(innerWidth/s),h=Math.ceil(innerHeight/s);
if(W===w&&H===h)return;
W=w;H=h;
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
gold:0,damage:0,health:0,speed:0,
kills:0,best:0,awards:[],forest:false
};

const SAVE_KEY="grimborn_3d_solo_save_v1";
let saveReadState="ready",saveWriteFailed=false;
// A returned setItem is not a readback. For ordinary earned progress retain
// the exact attempted snapshot until the next successful read identifies it.
// An ambiguous purchase is instead blocked pending explicit reload.
let pendingProfileWrite=null,lastProfileWriteResult="notWritten";
// A failed read is not an empty profile. Preserve the existing raw record
// (including a malformed one) until the player can safely reload it.
function parseSavedProfile(raw){
 if(raw===null)return {};
 const value=JSON.parse(raw);
 if(!value||typeof value!=="object"||Array.isArray(value)||Object.hasOwn(value,"awards")&&!Array.isArray(value.awards))throw Error("Invalid save profile");
 return value;
}
function refreshSaveWarning(){
 const box=$("saveWarning"),message=$("saveWarningText"),button=$("saveRetry");
 if(!box||!message||!button)return;
 const visible=saveReadState!=="ready"||saveWriteFailed;
 box.classList.toggle("hidden",!visible);
 if(!visible)return;
 message.textContent=saveReadState==="importPending"?"Прогресс записан. Перезагрузи игру, чтобы начать с восстановленным сохранением.":saveReadState==="unreadable"?"Не удалось прочитать сохранение. Старые данные не трогаем; прогресс этой сессии не сохранится.":saveReadState==="unconfirmed"?"Запись покупки не подтверждена. Данные в памяти возвращены до покупки; на устройстве списание могло сохраниться. Запись отключена. Скопируй код этой сессии в Настройки → Перенос прогресса перед загрузкой сохранения.":saveReadState==="stale"?"Прогресс изменён в другой вкладке. Запись отключена. Перезагрузка отбросит несохранённый прогресс: сначала скопируй код в Настройки → Перенос прогресса.":saveReadState==="malformed"?"Сохранение повреждено. Исходные данные не трогаем; прогресс этой сессии не сохранится.":"Не удалось записать прогресс. Повтори сохранение. Если не получится, скопируй код несохранённой сессии в Настройки → Перенос прогресса.";
 button.textContent=saveReadState==="ready"?"Повторить сохранение":["stale","unconfirmed"].includes(saveReadState)?"Загрузить актуальный (сбросить сессию)":"Проверить и перезагрузить";
}
// Remember exactly what this runtime read/wrote, including legacy raw JSON.
let initialSaveRaw;
try{initialSaveRaw=localStorage.getItem(SAVE_KEY);}catch(e){saveReadState="unreadable";}
if(saveReadState==="ready")try{save={...save,...parseSavedProfile(initialSaveRaw)};}catch(e){saveReadState="malformed";}
refreshSaveWarning();
save.speed=clamp(Math.floor(Number(save.speed)||0),0,10);
save.ranger=Object.assign({
damage:0,rate:0,crit:0,revives:0,hp:0,regen:0,speed:0,armor:0,dodge:0,reflect:0
},save.ranger||{});
save.ranger.speed=clamp(Math.floor(Number(save.ranger.speed)||0),0,8);
// Keep existing global/ranger/class save keys and purchased ranks.
// Shared movement budget prevents compounding global and class speed.
const PermanentSpeed=(()=>{
 const globalSteps=Object.freeze([1.6,1.5,1.4,1.2,1.1,.9,.8,.6,.5,.4]); // total 10
 const classSteps=Object.freeze([2.8,2.6,2.35,2.1,1.85,1.5,1.1,.7]); // total 15
 const portion=(steps,n)=>steps.slice(0,Math.max(0,Math.min(steps.length,Math.floor(Number(n)||0)))).reduce((a,b)=>a+b,0);
 const total=(g,c)=>Math.min(25,portion(globalSteps,g)+portion(classSteps,c));
 const fmt=n=>Number(n.toFixed(2)).toLocaleString("ru-RU")+"%";
 const info=(r,global=false)=>{const a=global?globalSteps:classSteps,cap=global?10:15;return (a[r]!=null?"+"+fmt(a[r])+" на следующем ранге · ":"")+fmt(portion(a,r))+" из "+cap+"% · общий предел +25%";};
 return Object.freeze({globalSteps,classSteps,total,info,multiplier:(g,c)=>1+total(g,c)/100,rankFor(id){if(id===2)return save.ranger.speed;const key=Object.keys(permanentClassDefinitions).find(k=>permanentClassDefinitions[k].hero===id);return key?save.classRanks[key]?.speed||0:0;}});
})();
// Preserve the tested rank 1–4 curves and gradually diminish only late ranks.
const PermanentCombat=(()=>{
 const baseFor=(id,kind)=>kind==="damage"?([0,2].includes(id)?12:10):([0,2].includes(id)?10:8);
 const step=(base,i)=>base-Math.max(0,i-3)*(base===8?.5:1);
 const factor=(base,rank,rate=false)=>Array.from({length:Math.max(0,Math.min(8,Math.floor(Number(rank)||0)))},(_,i)=>1+(rate?-1:1)*step(base,i)/100).reduce((a,b)=>a*b,1);
 const fmt=n=>Number(n.toFixed(2)).toLocaleString("ru-RU")+"%";
 function info(id,kind,rank){const rate=kind==="rate",base=baseFor(id,kind),total=(factor(base,rank,rate)-1)*100,sign=rate?"−":"+";
  return (rank<8?sign+fmt(step(base,rank))+" на следующем ранге · ":"")+sign+fmt(Math.abs(total))+" всего"+(rate?" к интервалу атаки":" к урону")+" · ранги 5–8 мягче";
 }
 return Object.freeze({baseFor,step,factor,info});
})();
// A node defines [id, title, description per purchase, maximum rank, stat effect].
const permanentClassDefinitions={
 barbarian:{hero:0,symbol:"⚒",name:"Варвар",branches:{
  damage:{name:"ЯРОСТЬ",symbol:"⚔",summary:"Урон · Ритм ударов · Критические удары",nodes:[
   ["damage","РУБЯЩАЯ СИЛА","+12% к урону",8,(p,r)=>p.damage*=PermanentCombat.factor(12,r)],
   ["rate","БОЕВОЙ РИТМ","−10% к интервалу основной атаки",8,(p,r)=>p.rate*=PermanentCombat.factor(10,r,true)],
   ["crit","НЕИСТОВСТВО","+5 п.п. критического шанса",8,(p,r)=>p.crit=Math.min(.65,p.crit+.05*r)],
   ["critPower","СОКРУШИТЕЛЬНЫЙ УДАР","+0.15× к критическому множителю",6,(p,r)=>p.critPower+=.15*r]
  ]},
  health:{name:"СТОЙКОСТЬ",symbol:"♥",summary:"Запас HP · Восстановление · Скорость",nodes:[
   ["hp","МОЩНОЕ ТЕЛО","+20 максимального HP",8,(p,r)=>{p.max+=20*r;p.hp+=20*r;}],
   ["regen","СТАЛЬНАЯ ВОЛЯ","+0.4 HP/с регенерации",7,(p,r)=>p.regen+=.4*r],
   ["speed","НАТИСК","Плавное ускорение · до +15%",8,(p,r)=>{}]
  ]},
  armor:{name:"ЖЕЛЕЗНАЯ КОЖА",symbol:"⛨",summary:"Броня · Защита после удара · Рывок",nodes:[
   ["armor","КОВАНЫЙ ДОСПЕХ","+6 п.п. поглощения урона",8,(p,r)=>p.armor=Math.min(.55,p.armor+.06*r)],
   ["inv","НЕСОКРУШИМЫЙ","+0.04 с неуязвимости после урона",6,(p,r)=>p.classInvTime=.04*r],
   ["dash","ВИХРЬ БОЯ","−0.15 с к перезарядке рывка",6,(p,r)=>p.classDashCD=3-.15*r]
  ]}
 }},
 necromancer:{hero:1,symbol:"✧",name:"Некромант",branches:{
  damage:{name:"ТЁМНАЯ МАГИЯ",symbol:"✧",summary:"Урон · Скорость каста · Дальность · Снаряды",nodes:[
   ["damage","ПЕЧАТЬ ПРАХА","+10% к урону",8,(p,r)=>p.damage*=PermanentCombat.factor(10,r)],
   ["rate","ЗАПРЕТНЫЙ РИТУАЛ","−8% к интервалу основной атаки",8,(p,r)=>p.rate*=PermanentCombat.factor(8,r,true)],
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
   ["damage","КЛЫКИ НОЧИ","+10% к урону",8,(p,r)=>p.damage*=PermanentCombat.factor(10,r)],
   ["rate","ХИЩНИК","−8% к интервалу основной атаки",8,(p,r)=>p.rate*=PermanentCombat.factor(8,r,true)],
   ["critPower","КРОВАВАЯ РАСПРАВА","+0.12× к критическому множителю",6,(p,r)=>p.critPower+=.12*r]
  ]},
  blood:{name:"КРОВАВЫЙ ОБЕТ",symbol:"♥",summary:"Вампиризм · Запас HP · Регенерация · Скорость",nodes:[
   ["leech","ЖАЖДА КРОВИ","+1 п.п. вампиризма; +0.2 HP к лимиту за удар (+0.12 HP/с к лимиту на Страннике)",6,(p,r)=>{p.leech+=.01*r;p.classLeechHitLimit=3+.2*r;p.classLeechRecovery=.12*r;}],
   ["hp","БЕССМЕРТНАЯ ПЛОТЬ","+14 максимального HP",8,(p,r)=>{p.max+=14*r;p.hp+=14*r;}],
   ["regen","КРОВАВОЕ СЕРДЦЕ","+0.3 HP/с регенерации",7,(p,r)=>p.regen+=.3*r],
   ["speed","СТРЕМИТЕЛЬНАЯ ТЕНЬ","Плавное ускорение · до +15%",8,(p,r)=>{}]
  ]},
  armor:{name:"ТЁМНЫЙ ПОКРОВ",symbol:"⛨",summary:"Броня · Защита после удара · Рывок",nodes:[
   ["armor","КОЖА ВАМПИРА","+5 п.п. поглощения урона",6,(p,r)=>p.armor=Math.min(.55,p.armor+.05*r)],
   ["inv","РАСТВОРЕНИЕ ВО МРАКЕ","+0.04 с неуязвимости после урона",6,(p,r)=>p.classInvTime=.04*r],
   ["dash","КРЫЛЬЯ НОЧИ","−0.15 с к перезарядке рывка",6,(p,r)=>p.classDashCD=3-.15*r]
  ]}
 }},
 berserker:{hero:4,symbol:"⚔",name:"Берсерк",branches:{
  damage:{name:"БЕШЕНСТВО",symbol:"⚔",summary:"Урон · Ритм · Ярость",nodes:[
   ["damage","ДВОЙНАЯ СЕКИРА","+10% урона",8,(p,r)=>p.damage*=PermanentCombat.factor(10,r)],
   ["rate","БУЙСТВО","−8% интервала",8,(p,r)=>p.rate*=PermanentCombat.factor(8,r,true)],
   ["frenzy","КРОВАВЫЙ ГНЕВ","+5 п.п. предельной ярости",5,(p,r)=>p.frenzyBonus=.05*r]]},
  health:{name:"ВЫНОСЛИВОСТЬ",symbol:"♥",summary:"HP · Регенерация · Скорость",nodes:[
   ["hp","ЖИВУЧЕСТЬ","+14 HP",8,(p,r)=>{p.max+=14*r;p.hp+=14*r;}],
   ["regen","ВТОРОЕ ДЫХАНИЕ","+0.3 HP/с",7,(p,r)=>p.regen+=.3*r],
   ["speed","ПОГОНЯ","Плавное ускорение · до +15%",8,(p,r)=>{}]]},
  armor:{name:"НЕУКРОТИМОСТЬ",symbol:"⛨",summary:"Броня · Рывок · Крит",nodes:[
   ["armor","РУНЫ КРОВИ","+4 п.п. брони",6,(p,r)=>p.armor=Math.min(.55,p.armor+.04*r)],
   ["dash","НАТИСК","−0.15 с рывка",6,(p,r)=>p.classDashCD=3-.15*r],
   ["crit","ЯРОСТНЫЕ УДАРЫ","+4 п.п. крита",6,(p,r)=>p.crit=Math.min(.65,p.crit+.04*r)]]}
 }},
 cursedKnight:{hero:5,symbol:"⛨",name:"Проклятый рыцарь",branches:{
  damage:{name:"КЛИНОК МОГИЛ",symbol:"⚔",summary:"Урон · Скорость атаки · Дальность",nodes:[
   ["damage","ЧЁРНАЯ СТАЛЬ","+10% урона",8,(p,r)=>p.damage*=PermanentCombat.factor(10,r)],
   ["rate","ТЯЖЁЛЫЙ ВЗМАХ","−8% интервала",8,(p,r)=>p.rate*=PermanentCombat.factor(8,r,true)],
   ["range","ДЛИННЫЙ КЛИНОК","+4 дальности",5,(p,r)=>p.range+=4*r]]},
  health:{name:"БЕССМЕРТНЫЙ ОБЕТ",symbol:"♥",summary:"HP · Регенерация · Движение",nodes:[
   ["hp","МОГИЛЬНАЯ ПЛОТЬ","+18 HP",8,(p,r)=>{p.max+=18*r;p.hp+=18*r;}],
   ["regen","ВОЗРОЖДЕНИЕ","+0.3 HP/с",7,(p,r)=>p.regen+=.3*r],
   ["speed","СТАЛЬНЫЕ ШАГИ","Плавное ускорение · до +15%",8,(p,r)=>{}]]},
  armor:{name:"ЩИТ ПРОКЛЯТЫХ",symbol:"⛨",summary:"Броня · Защита · Рывок",nodes:[
   ["armor","ЛАТЫ МОГИЛ","+5 п.п. брони",6,(p,r)=>p.armor=Math.min(.55,p.armor+.05*r)],
   ["inv","НЕПРЕКЛОННОСТЬ","+0.04 с неуязвимости",6,(p,r)=>p.classInvTime=.04*r],
   ["dash","ЩИТОВОЙ УДАР","−0.15 с рывка",6,(p,r)=>p.classDashCD=3-.15*r]]}
 }},
 witch:{hero:6,symbol:"☽",name:"Ведьма",branches:{
  damage:{name:"ВЕДЬМИН РИТУАЛ",symbol:"✧",summary:"Урон · Скорость каста · Взрыв",nodes:[
   ["damage","ПРОКЛЯТИЕ","+10% урона",8,(p,r)=>p.damage*=PermanentCombat.factor(10,r)],
   ["rate","ШЁПОТ","−8% интервала",8,(p,r)=>p.rate*=PermanentCombat.factor(8,r,true)],
   ["splash","ВЕДЬМИН КРУГ","+3 радиуса взрыва",5,(p,r)=>p.hexRadius=30+3*r]]},
  health:{name:"АЛХИМИЯ",symbol:"♥",summary:"HP · Регенерация · Скорость",nodes:[
   ["hp","ЭЛИКСИР","+12 HP",8,(p,r)=>{p.max+=12*r;p.hp+=12*r;}],
   ["regen","ЗЕЛЬЕ ЖИЗНИ","+0.35 HP/с",7,(p,r)=>p.regen+=.35*r],
   ["speed","ВЕТЕР НОЧИ","Плавное ускорение · до +15%",8,(p,r)=>{}]]},
  armor:{name:"ПЕЧАТЬ ЛУНЫ",symbol:"⛨",summary:"Броня · Опыт · Дальность",nodes:[
   ["armor","ОБЕРЕГ","+4 п.п. брони",6,(p,r)=>p.armor=Math.min(.55,p.armor+.04*r)],
   ["xp","ТАЙНОЕ ЗНАНИЕ","+5% опыта",6,(p,r)=>p.xpBonus+=.05*r],
   ["range","ВЗОР ЛУНЫ","+6 дальности",5,(p,r)=>p.range+=6*r]]}
 }}
};
// Friends: independent permanent ranks, using the existing node
// pricing and caps. Each tree changes only its own player's run stats.
Object.assign(permanentClassDefinitions,{
 ashas:{hero:7,name:"Малькар",symbol:"✧",branches:{
  damage:{name:"ПЛЕТЕНИЕ",symbol:"✧",summary:"Урон · Ритм · Радиус узла",nodes:[["damage","РАЗЛОМ ДУШИ","+10% урона",8,(p,r)=>p.damage*=PermanentCombat.factor(10,r)],["rate","РИТМ ЭХА","−8% интервала атаки",8,(p,r)=>p.rate*=PermanentCombat.factor(8,r,true)],["projectile","ПЕТЛЯ СУДЬБЫ","+7% скорости снарядов и шире узел",6,(p,r)=>p.projectileSpeed*=1.07**r]]},
  health:{name:"МАНТИЯ",symbol:"♥",summary:"HP · Реген · Движение",nodes:[["hp","ЖИЗНЕННАЯ МАНТИЯ","+14 HP",8,(p,r)=>{p.max+=14*r;p.hp+=14*r;}],["regen","ТИХАЯ МАНА","+0.3 HP/с",7,(p,r)=>p.regen+=.3*r],["speed","ВОЗДУШНЫЙ ШАГ","Плавное ускорение · до +15%",8,(p,r)=>{}]]},
  armor:{name:"ОБЕРЕГ",symbol:"⛨",summary:"Броня · Крит · Дальность",nodes:[["armor","ПЛЕТЕНИЕ","+4 п.п. брони",6,(p,r)=>p.armor=Math.min(.55,p.armor+.04*r)],["crit","ТОЧНЫЙ КАСТ","+5 п.п. крит. шанса",6,(p,r)=>p.crit=Math.min(.65,p.crit+.05*r)],["range","ДАЛЬНИЙ ВЗОР","+6 дальности",5,(p,r)=>p.range+=6*r]]}}},
 leinad:{hero:8,name:"Арахнид",symbol:"✣",branches:{
  damage:{name:"КОГТИ",symbol:"⚔",summary:"Урон · Ритм · Крит",nodes:[["damage","ОСТРЫЕ КОГТИ","+10% урона",8,(p,r)=>p.damage*=PermanentCombat.factor(10,r)],["rate","БЫСТРЫЙ РАЗМАХ","−8% интервала атаки",8,(p,r)=>p.rate*=PermanentCombat.factor(8,r,true)],["crit","УКУС","+5 п.п. крит. шанса",6,(p,r)=>p.crit=Math.min(.65,p.crit+.05*r)]]},
  health:{name:"ЗВЕРИНАЯ ЛОВКОСТЬ",symbol:"♥",summary:"HP · Реген · Скорость",nodes:[["hp","КРЕПКИЙ ПАНЦИРЬ","+16 HP",8,(p,r)=>{p.max+=16*r;p.hp+=16*r;}],["regen","ЛИНЬКА","+0.3 HP/с",7,(p,r)=>p.regen+=.3*r],["speed","ЧЕТЫРЕ ЛАПЫ","Плавное ускорение · до +15%",8,(p,r)=>{}]]},
  armor:{name:"ПАНЦИРЬ",symbol:"⛨",summary:"Броня · Рывок · Дальность",nodes:[["armor","ХИТИН","+4 п.п. брони",6,(p,r)=>p.armor=Math.min(.55,p.armor+.04*r)],["dash","ПРЫЖОК","−0.12 с рывка",6,(p,r)=>p.classDashCD=3-.12*r],["range","ДЛИННЫЕ КОГТИ","+4 дальности",5,(p,r)=>p.range+=4*r]]}}},
 chapaevsk:{hero:9,name:"Глашатай",symbol:"♪",branches:{
  damage:{name:"ГОЛОС",symbol:"♪",summary:"Урон · Ритм · Крит",nodes:[["damage","МОЩНЫЙ КРИК","+10% урона",8,(p,r)=>p.damage*=PermanentCombat.factor(10,r)],["rate","ДЫХАНИЕ","−8% интервала атаки",8,(p,r)=>p.rate*=PermanentCombat.factor(8,r,true)],["crit","РЕЗОНАНС","+5 п.п. крит. шанса",6,(p,r)=>p.crit=Math.min(.65,p.crit+.05*r)]]},
  health:{name:"ВЫНОСЛИВОСТЬ",symbol:"♥",summary:"HP · Реген · Скорость",nodes:[["hp","КРЕПКИЕ ЛЁГКИЕ","+16 HP",8,(p,r)=>{p.max+=16*r;p.hp+=16*r;}],["regen","ВОССТАНОВЛЕНИЕ","+0.3 HP/с",7,(p,r)=>p.regen+=.3*r],["speed","БЫСТРЫЙ ШАГ","Плавное ускорение · до +15%",8,(p,r)=>{}]]},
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
function applyClassRanks(player,loanRank=null){
 const id=Object.keys(permanentClassDefinitions).find(key=>permanentClassDefinitions[key].hero===hero);
 const def=id&&getClassProgression(id);
 if(!classProgressionUnlocked(def))return;
 for(const branch of Object.values(def.branches))for(const [nodeId,,,max,apply] of branch.nodes){
  const rank=loanRank?loanRank(max):normalizedClassRank(save.classRanks[id][nodeId],max);
  if(rank>0)apply(player,rank);
 }
}

save.ruinsClears=Number(save.ruinsClears)||0;
save.ashlands=!!save.ashlands;
save.mapChart=!!save.mapChart;save.bestiary=!!save.bestiary;
save.purse=Math.max(0,Math.min(3,Math.floor(Number(save.purse)||0)));
save.soulStone=!!save.soulStone;save.midas=!!save.midas;save.clock=!!save.clock;save.morbius=!!save.morbius;
save.bestiaryKills=Object.assign({},save.bestiaryKills||{});
{
 const q=save.pendingSoul;
 save.pendingSoul=q&&Number.isInteger(Number(q.map))&&Number(q.map)>=0&&Number(q.map)<8&&Number.isFinite(Number(q.x))&&Number.isFinite(Number(q.y))&&Number.isFinite(Number(q.gold))&&Number(q.gold)>0?{map:Number(q.map),x:Number(q.x),y:Number(q.y),gold:Math.floor(Number(q.gold))}:null;
 // Old one-use stone became false when it placed this cache. Ownership returns.
 if(save.pendingSoul)save.soulStone=true;
}
save.morbiusHero=!!save.morbiusHero;

// A second browser tab can use the same localStorage profile. Storage events
// are advisory/asynchronous; always compare the live value before writing too.
// Never try to merge distinct sessions (ranks/gold/rewards are not additive).
function profileStorageCurrent(){
 if(saveReadState!=="ready"){refreshSaveWarning();return false;}
 try{
  const raw=localStorage.getItem(SAVE_KEY);
  // Once a post-write read succeeds, either the prior snapshot or the exact
  // attempted ordinary write is a known source; any third value is external.
  if(raw===initialSaveRaw||pendingProfileWrite!==null&&raw===pendingProfileWrite){initialSaveRaw=raw;pendingProfileWrite=null;return true;}
  // An idle second tab may have serialized identical normalized defaults.
  // There is nothing to merge or discard when the whole profile is equal.
  if(raw===JSON.stringify(save)){initialSaveRaw=raw;pendingProfileWrite=null;return true;}
  saveReadState="stale";pendingProfileWrite=null;
 }catch(e){saveWriteFailed=true;refreshSaveWarning();return false;}
 saveWriteFailed=true;refreshSaveWarning();return false;
}
addEventListener("storage",e=>{if(e.key===SAVE_KEY||e.key===null)profileStorageCurrent();});
function store(){
 lastProfileWriteResult="notWritten";
 if(!profileStorageCurrent())return false;
 let raw;
 try{
  raw=JSON.stringify(save);
  localStorage.setItem(SAVE_KEY,raw);
 }catch(e){saveWriteFailed=true;refreshSaveWarning();return false;}
 let observed;
 try{observed=localStorage.getItem(SAVE_KEY);}
 catch(e){
  pendingProfileWrite=raw;lastProfileWriteResult="unknown";
  saveWriteFailed=true;refreshSaveWarning();return false;
 }
 if(saveReadState!=="ready"||observed!==raw){
  // A readback of the old source is a dropped write. A distinct snapshot
  // (including an external clear) has priority; never repair or roll it back.
  if(saveReadState!=="ready"||observed!==initialSaveRaw){
   saveReadState="stale";lastProfileWriteResult="superseded";
  }
  pendingProfileWrite=null;saveWriteFailed=true;refreshSaveWarning();return false;
 }
 initialSaveRaw=raw;pendingProfileWrite=null;lastProfileWriteResult="confirmed";
 if(saveWriteFailed){saveWriteFailed=false;refreshSaveWarning();}
 return true;
}
// Failed purchases never leave in-memory gold or ownership falsely committed.
// Ordinary earned progress remains pending in memory for an explicit retry.
function persistPurchase(apply,rollback){
 if(saveReadState!=="ready"){refreshSaveWarning();toast("ПОКУПКА НЕДОСТУПНА · СОХРАНЕНИЕ НЕ ПРОЧИТАНО");return false;}
 apply();
 if(store())return true;
 rollback();
 // If the write may have succeeded, the rolled-back memory profile is no
 // longer safe to write over it. Only a deliberate reload may choose the
 // on-device profile; the in-memory session remains separately exportable.
 const result=lastProfileWriteResult;
 if(result==="unknown"&&saveReadState==="ready"){saveReadState="unconfirmed";refreshSaveWarning();}
 toast(result==="unknown"||result==="superseded"?"ПОКУПКА НЕ ПОДТВЕРЖДЕНА · ПРОВЕРЬ АКТУАЛЬНЫЙ ПРОФИЛЬ":"ПОКУПКА НЕ СОХРАНЕНА · ЗОЛОТО НЕ СПИСАНО");return false;
}
function retryProfileSave(){
 if(saveReadState!=="ready"){
  let raw;const conflict=["stale","unconfirmed"].includes(saveReadState);
  try{raw=localStorage.getItem(SAVE_KEY);}catch(e){if(!conflict)saveReadState="unreadable";refreshSaveWarning();if(conflict)toast("НЕ УДАЛОСЬ ПРОЧИТАТЬ АКТУАЛЬНЫЙ ПРОФИЛЬ · КОД ЭТОЙ СЕССИИ ДОСТУПЕН");return false;}
  try{parseSavedProfile(raw);}catch(e){if(!conflict)saveReadState="malformed";refreshSaveWarning();if(conflict)toast("АКТУАЛЬНЫЙ ПРОФИЛЬ ПОВРЕЖДЁН · СОХРАНИ КОД ЭТОЙ СЕССИИ");return false;}
  // Reload the actual original, not the temporary session profile. The
  // button and warning explain that temporary progress will be discarded.
  window.location.reload();return true;
 }
 if(!saveWriteFailed)return true;
 if(!store())return false;
 toast("ПРОГРЕСС СОХРАНЁН");return true;
}

const heroes=[
["Варвар",175,25,72,.60,"#a45b35"],
["Некромант",110,33,78,.50,"#884db2"],
["Охотница",125,20,91,.31,"#42845e"],
["Морбиус",132,24,80,.48,"#9d3e62"],
["Берсерк",145,22,82,.43,"#d56b35"],
["Проклятый рыцарь",190,25,70,.63,"#588b72"],
["Ведьма",105,26,82,.50,"#9264bf"],
["Малькар",105,26,79,.60,"#e1b466"],
["Арахнид",140,19,92,.45,"#688d59"],
["Глашатай",145,23,76,.80,"#aa855c"]
];
function heroUnlocked(id){return Number.isInteger(id)&&id>=0&&id<heroes.length&&(id<3||id>=7&&id<=9||(id===3?!!save.morbiusHero:save.challengeHeroes?.[id]===true));}
function isMeleeHero(id){return id===0||id===4||id===5||id===8||id===9;}
const lockedHeroes=["Морбиус","Берсерк","Проклятый рыцарь","Ведьма","Паладин","Дуэлянт","Шаман","Кровопийца","Стрелок","Монах","Повелительница теней","Изгнанник"];
const morbiusPoint={x:-17000,y:0};
const morbiusArenaRadius=230;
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
