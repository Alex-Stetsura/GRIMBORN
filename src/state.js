// GRIMBORN | state
const $=id=>document.getElementById(id);
const canvas=$("game");
const c=canvas.getContext("2d");
const dark=document.createElement("canvas");
const d=dark.getContext("2d");

let W,H;

function resize(){
let s=Math.min(innerWidth,innerHeight)<600?2:3;
W=Math.ceil(innerWidth/s);
H=Math.ceil(innerHeight/s);
canvas.width=dark.width=W;
canvas.height=dark.height=H;
c.imageSmoothingEnabled=false;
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

try{
Object.assign(save,
JSON.parse(localStorage.getItem("cb03")||"{}"));
}catch(e){}
save.ranger=Object.assign({
damage:0,rate:0,crit:0,revives:0,hp:0,regen:0,speed:0,armor:0,dodge:0,reflect:0
},save.ranger||{});
save.ruinsClears=Number(save.ruinsClears)||0;
save.ashlands=!!save.ashlands;
save.mapChart=!!save.mapChart;save.bestiary=!!save.bestiary;
save.purse=Math.max(0,Math.min(3,Number(save.purse)||0));
save.soulStone=!!save.soulStone;save.midas=!!save.midas;save.clock=!!save.clock;save.morbius=!!save.morbius;
save.bestiaryKills=Object.assign({},save.bestiaryKills||{});
save.pendingSoul=save.pendingSoul&&typeof save.pendingSoul==="object"?save.pendingSoul:null;
save.morbiusHero=!!save.morbiusHero;

function store(){
try{
localStorage.setItem("cb03",JSON.stringify(save));
}catch(e){}
}

const heroes=[
["Варвар",155,25,68,.62,"#a45b35"],
["Некромант",90,30,78,.52,"#884db2"],
["Охотница",110,16,93,.31,"#42845e"],
["Морбиус",132,24,80,.48,"#9d3e62"]
];
const lockedHeroes=["Морбиус","Берсерк","Проклятый рыцарь","Ведьма","Паладин","Дуэлянт","Шаман","Кровопийца","Стрелок","Монах","Повелительница теней","Изгнанник"];
const morbiusPoint={x:-17000,y:0};
const morbiusArenaRadius=170;
let morbiusFight=false,morbiusEncounterDone=false;

const diff=[
["Странник",.75,.75,.8],
["Воин",1,1,1.2],
["Кошмар",1.6,1.4,2]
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
