// ==========================================
// CHAOSBOUND ALPHA 0.3.2
// DARK PIXEL GRAPHICS
// ==========================================

(()=>{
"use strict";

const oldWorld=world;
const oldHit=hit;
const oldShoot=shoot;
const oldStart=start;

let corpses=[];
let stains=[];
let attackTimer=0;

let facing=1;
let lastPlayerX=0;
let lastPlayerY=0;
let moving=false;

const cache=new Map();

// ==========================================
// ЦВЕТОВАЯ ПАЛИТРА
// ==========================================

const palette={
 outline:"#10101b",
 shadow:"#080b12",
 steel:"#75839a",
 silver:"#afbdca",
 shine:"#e4e9de",
 darkSteel:"#414b65",
 leather:"#694331",
 leatherLight:"#a47349",
 gold:"#d59c41",
 goldLight:"#ffda78",
 red:"#9c2439",
 redLight:"#db4650",
 redDark:"#521c2e",
 purple:"#65358a",
 purpleLight:"#ad6fe0",
 green:"#315d43",
 greenLight:"#72a967",
 bone:"#c0b79a",
 boneLight:"#e6dfbf",
 boneDark:"#827965",
 cyan:"#82e9ee"
};

// ==========================================
// СОЗДАНИЕ ПИКСЕЛЬНЫХ СПРАЙТОВ
// ==========================================

function createSprite(key,draw){

 if(cache.has(key))return cache.get(key);

 const sprite=document.createElement("canvas");

 sprite.width=32;
 sprite.height=32;

 const g=sprite.getContext("2d");

 g.imageSmoothingEnabled=false;

 function r(x,y,w,h,color){
  g.fillStyle=color;

  g.fillRect(
   Math.round(x),
   Math.round(y),
   w,h
  );
 }

 draw(r);

 cache.set(key,sprite);

 return sprite;
}

// ==========================================
// РЫЦАРЬ
// ==========================================

function knight(frame,attack){

 return createSprite(
 "knight"+frame+"_"+attack,
 r=>{

 const P=palette;

 let step=frame===1?1:frame===3?-1:0;
 let cape=frame%2;

 // Плащ
 r(5,11,18,17,P.outline);
 r(6,12,16,15,P.redDark);
 r(7,13,13,12,P.red);

 r(4+cape,20,6,8,P.redDark);
 r(5+cape,20,4,6,P.red);

 r(9,22,4,7,P.redDark);
 r(8,15,2,9,P.redLight);

 // Ноги
 r(10,23+step,5,7,P.outline);
 r(17,23-step,5,7,P.outline);

 r(11,24+step,3,4,P.steel);
 r(18,24-step,3,4,P.steel);

 r(10,28+step,5,2,P.darkSteel);
 r(17,28-step,5,2,P.darkSteel);

 // Туловище
 r(9,12,14,13,P.outline);
 r(10,13,12,10,P.darkSteel);
 r(11,13,10,8,P.steel);

 r(12,14,7,2,P.silver);
 r(13,16,2,5,P.silver);

 r(15,15,4,5,P.gold);
 r(16,16,2,3,P.goldLight);

 // Ремень
 r(9,21,14,3,P.leather);
 r(14,21,5,3,P.gold);
 r(15,22,3,1,P.goldLight);

 // Наплечники
 r(4,12,8,8,P.outline);
 r(5,12,6,6,P.darkSteel);
 r(5,12,6,4,P.steel);
 r(6,12,4,2,P.silver);
 r(5,17,6,1,P.gold);

 r(20,12,8,8,P.outline);
 r(21,12,6,6,P.darkSteel);
 r(21,12,6,4,P.steel);
 r(22,12,4,2,P.silver);
 r(21,17,6,1,P.gold);

 // Шлем
 r(9,4,14,11,P.outline);
 r(11,2,10,3,P.outline);

 r(10,5,12,8,P.darkSteel);
 r(11,4,10,6,P.steel);
 r(12,3,8,3,P.silver);

 r(11,5,8,1,P.shine);
 r(10,8,12,4,P.outline);

 // Светящиеся глаза
 r(12,9,3,1,"#ff9b36");
 r(18,9,3,1,"#ff9b36");

 r(13,9,1,1,"#fff7be");
 r(19,9,1,1,"#fff7be");

 // Защита лица
 r(15,4,2,10,P.silver);
 r(12,12,8,2,P.steel);

 r(13,13,1,2,P.darkSteel);
 r(18,13,1,2,P.darkSteel);

 // Красный гребень
 r(14,0,5,4,P.redDark);
 r(15,0,4,3,P.redLight);
 r(18,0,5,2,P.red);

 // Меч
 if(attack){

  r(21,18,10,4,P.outline);
  r(22,19,10,2,P.silver);
  r(24,18,7,1,P.shine);

  r(22,16,2,8,P.gold);
  r(23,18,1,4,P.goldLight);

 }else{

  r(25,7,4,17,P.outline);
  r(26,6,2,14,P.silver);
  r(27,7,1,12,P.shine);

  r(26,4,2,3,P.silver);
  r(27,3,1,2,P.shine);

  r(23,19,8,2,P.gold);
  r(24,19,5,1,P.goldLight);

  r(26,21,2,6,P.leather);
  r(25,25,4,2,P.gold);
 }

 });
}

// ==========================================
// НЕКРОМАНТ
// ==========================================

function necromancer(frame,attack){

 return createSprite(
 "necromancer"+frame+"_"+attack,
 r=>{

 const P=palette;

 let wave=frame%2;

 // Мантия
 r(9,10,14,19,P.outline);
 r(7,18,18,12,P.outline);

 r(8,18,16,11,"#39234f");
 r(10,12,12,14,P.purple);

 r(11,16,3,12,"#8651b8");
 r(17,14,2,13,"#46245d");

 r(7,26+wave,6,4,P.purple);
 r(18,26-wave,6,4,P.purple);

 r(8,28,4,1,P.gold);
 r(19,28,4,1,P.gold);

 // Золотой пояс
 r(10,20,12,3,P.leather);
 r(14,20,4,3,P.goldLight);

 // Капюшон
 r(8,6,16,11,P.outline);
 r(10,3,12,4,P.outline);
 r(13,1,6,3,P.outline);

 r(9,7,14,8,P.purple);
 r(11,4,10,5,P.purple);
 r(14,2,4,4,P.purpleLight);

 r(11,7,10,8,"#181323");

 // Глаза
 r(12,10,3,2,"#43d99b");
 r(18,10,2,2,"#43d99b");
 r(13,10,1,1,"#c5ffca");
 r(18,10,1,1,"#c5ffca");

 // Золотая окантовка
 r(9,11,2,5,P.gold);
 r(21,11,2,5,P.gold);

 // Руки
 r(6,15,5,8,"#47295e");
 r(7,20,4,4,P.bone);

 r(21,15,5,8,"#47295e");
 r(22,20,4,4,P.bone);

 // Посох
 r(25,9,3,21,P.outline);
 r(26,9,1,20,P.leatherLight);

 r(23,9,7,2,P.gold);
 r(23,7,2,4,P.gold);
 r(28,7,2,4,P.gold);

 // Парящий кристалл
 let y=3+wave-(attack?2:0);

 r(25,y,3,6,"#70399d");
 r(24,y+2,5,3,P.purpleLight);
 r(25,y+1,3,4,"#d088ff");
 r(26,y+1,1,3,"#fff4ff");

 // Амулет
 r(15,15,3,4,P.gold);
 r(16,16,1,2,"#8dfacf");

 });
}

// ==========================================
// ОХОТНИЦА
// ==========================================

function hunter(frame,attack){

 return createSprite(
 "hunter"+frame+"_"+attack,
 r=>{

 const P=palette;

 let step=frame===1?1:frame===3?-1:0;

 // Колчан
 r(5,8,5,17,P.outline);
 r(6,9,3,14,P.leather);

 r(5,4,1,11,P.goldLight);
 r(8,5,1,11,P.goldLight);

 r(4,3,3,3,"#b94944");
 r(7,4,3,3,"#b94944");

 // Плащ
 r(8,11,16,16,"#19342c");
 r(9,12,14,13,P.green);

 // Ноги
 r(10,22+step,5,8,P.outline);
 r(17,22-step,5,8,P.outline);

 r(11,23+step,3,5,P.leather);
 r(18,23-step,3,5,P.leather);

 r(10,27+step,5,3,"#483529");
 r(17,27-step,5,3,"#483529");

 // Куртка
 r(10,13,12,11,P.outline);
 r(11,14,10,8,P.green);
 r(12,15,6,2,P.greenLight);

 // Ремень
 r(10,20,12,3,P.leather);
 r(14,20,4,3,P.gold);

 // Капюшон
 r(8,6,16,11,P.outline);
 r(10,3,12,5,P.outline);

 r(9,7,14,9,P.green);
 r(11,4,10,6,P.green);

 r(12,5,5,2,P.greenLight);

 // Лицо
 r(11,8,10,7,"#b77c55");
 r(12,8,8,5,"#edb77b");

 r(12,10,2,2,"#212a30");
 r(18,10,2,2,"#212a30");

 // Маска
 r(11,13,10,3,"#234539");

 // Руки
 r(7,15,4,8,P.leather);
 r(21,15,4,8,P.leather);

 // Лук
 r(25,9,2,15,P.leatherLight);
 r(27,11,2,11,P.gold);
 r(24,7,3,3,P.gold);
 r(24,23,3,3,P.gold);

 r(24,9,1,15,"#dcd7b3");

 if(attack){
  r(20,16,12,1,P.goldLight);
  r(29,15,3,3,P.silver);
 }

 });
}

// ==========================================
// СКЕЛЕТ
// ==========================================

function skeleton(frame){

 return createSprite("skeleton"+frame,r=>{

 const P=palette;

 let step=frame%2;

 // Ноги
 r(10,22,3,7-step,P.boneDark);
 r(18,22,3,7+step,P.boneDark);

 r(9,27-step,5,2,P.bone);
 r(18,27+step,5,2,P.bone);

 // Позвоночник
 r(14,12,3,13,P.boneDark);
 r(15,13,1,10,P.boneLight);

 // Рёбра
 for(let i=0;i<3;i++){
  r(10,15+i*3,11,2,P.bone);
  r(11,15+i*3,8,1,P.boneLight);
 }

 r(11,23,10,2,P.boneDark);

 // Череп
 r(8,5,15,10,P.outline);
 r(10,3,11,4,P.outline);

 r(9,6,13,8,P.boneDark);
 r(10,5,11,7,P.bone);
 r(11,4,8,3,P.boneLight);

 r(10,8,4,4,"#211923");
 r(17,8,4,4,"#211923");

 r(11,9,2,2,"#ec3645");
 r(18,9,2,2,"#ec3645");

 r(14,11,2,2,"#42323a");

 r(12,13,7,3,P.bone);
 r(13,14,1,2,P.boneDark);
 r(17,14,1,2,P.boneDark);

 // Руки
 r(7,15,3,8,P.bone);
 r(22,15,3,8,P.bone);

 // Ржавый меч
 r(25,10,2,13,"#8f735e");
 r(26,8,1,11,P.silver);
 r(23,20,6,2,P.leatherLight);

 });
}

// ==========================================
// ПРИЗРАК
// ==========================================

function ghost(frame){

 return createSprite("ghost"+frame,r=>{

 let tail=frame%2;

 r(10,5,12,20,"#375e73");
 r(12,3,8,5,"#91bec5");
 r(8,9,16,14,"#649ca9");

 r(10,7,12,13,"#83b6bf");
 r(12,6,8,10,"#addcda");

 r(8,20,4,7+tail,"#598c9d");
 r(13,20,5,10-tail,"#71a5b0");
 r(20,19,4,7+tail,"#598c9d");

 r(11,10,4,5,"#163346");
 r(17,10,4,5,"#163346");

 r(12,11,2,3,"#7effff");
 r(18,11,2,3,"#7effff");

 r(14,16,4,3,"#38657a");

 r(5,13,3,7,"#6799a3");
 r(24,13,3,7,"#6799a3");

 });
}

// ==========================================
// КРОВАВЫЙ ДЕМОН
// ==========================================

function demon(frame){

 return createSprite("demon"+frame,r=>{

 const P=palette;
 let step=frame%2;

 // Крылья
 r(2,10,7,13,"#351827");
 r(23,10,7,13,"#351827");

 r(3,12,5,8,"#711b30");
 r(24,12,5,8,"#711b30");

 r(1,8,3,7,"#541b28");
 r(28,8,3,7,"#541b28");

 // Ноги
 r(9,22+step,5,7,"#621b2a");
 r(18,22-step,5,7,"#621b2a");

 // Тело
 r(8,12,16,13,P.outline);
 r(9,13,14,11,"#a52739");
 r(11,13,10,7,"#d34342");

 r(14,17,4,5,"#ff773d");
 r(15,18,2,3,"#fff27b");

 // Голова
 r(8,5,16,11,"#52192a");
 r(10,5,12,9,"#c43739");
 r(12,4,8,4,"#e25845");

 // Рога
 r(6,4,4,7,P.boneDark);
 r(5,1,3,6,P.bone);
 r(22,4,4,7,P.boneDark);
 r(24,1,3,6,P.bone);

 // Глаза
 r(10,9,5,3,"#421927");
 r(17,9,5,3,"#421927");

 r(11,10,3,1,"#ffe155");
 r(18,10,3,1,"#ffe155");

 r(12,13,8,2,"#3e1721");
 r(13,13,1,3,P.boneLight);
 r(18,13,1,3,P.boneLight);

 });
}

// ==========================================
// ПАДШИЙ РЫЦАРЬ
// ==========================================

function fallen(frame){

 return createSprite("fallen"+frame,r=>{

 const P=palette;

 let step=frame%2;

 r(8,9,17,19,"#281b30");
 r(9,13,15,15,"#482238");

 r(9,23+step,6,7,P.darkSteel);
 r(18,23-step,6,7,P.darkSteel);

 r(7,12,18,13,P.outline);
 r(8,13,16,10,"#3f475a");
 r(10,14,12,7,"#606c7c");

 r(14,15,4,6,"#92223a");
 r(15,16,2,3,"#ee4656");

 // Шлем
 r(8,3,16,12,P.outline);
 r(10,3,12,10,"#485267");
 r(11,4,9,3,"#6a788b");

 r(9,8,14,4,"#15101c");
 r(11,9,4,1,"#ff304c");
 r(17,9,4,1,"#ff304c");

 // Рога
 r(6,1,4,8,P.boneDark);
 r(22,1,4,8,P.boneDark);
 r(5,0,3,4,P.bone);
 r(24,0,3,4,P.bone);

 // Наплечники
 r(3,11,8,10,"#222936");
 r(4,12,7,6,"#626d80");
 r(21,11,8,10,"#222936");
 r(21,12,7,6,"#626d80");

 // Щит
 r(1,17,10,11,P.outline);
 r(2,18,8,9,"#5c6274");
 r(5,19,2,7,"#a62d42");
 r(3,21,6,2,"#a62d42");

 // Топор
 r(27,9,2,19,P.leather);
 r(24,7,7,7,P.steel);
 r(25,7,6,2,P.silver);

 });
}

// ==========================================
// БОСС — ЛЕСНОЙ МУЧЕНИК
// ==========================================

function forestBoss(frame){

 return createSprite("boss"+frame,r=>{

 const P=palette;

 // Рваная мантия
 r(8,13,16,17,"#341b2c");
 r(5,18,22,12,"#411c30");
 r(8,15,16,12,"#762438");

 r(7,24,5,7,"#552338");
 r(14,25,5,6,"#65213b");
 r(21,24,5,7,"#552338");

 // Костяные плечи
 r(4,13,8,6,P.boneDark);
 r(20,13,8,6,P.boneDark);

 r(5,13,5,3,P.bone);
 r(22,13,5,3,P.bone);

 // Оленьи рога
 r(5,2,2,10,P.boneDark);
 r(25,2,2,10,P.boneDark);

 r(5,9,7,2,P.bone);
 r(20,9,7,2,P.bone);

 r(2,4,5,2,P.bone);
 r(25,4,5,2,P.bone);

 r(2,1,2,5,P.boneLight);
 r(28,1,2,5,P.boneLight);
