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

function barbarian(frame,attack){
 return createSprite("barbarian"+frame+"_"+attack,r=>{
  const P=palette,step=frame===1?1:frame===3?-1:0;
  r(5,12,22,16,P.outline);r(7,13,18,13,"#563528");r(8,14,16,10,"#805038");
  r(4,12,7,9,"#a8784c");r(5,13,5,6,"#d0a16a");r(21,12,7,9,"#6d4532");
  r(9,22+step,5,7,P.outline);r(18,22-step,5,7,P.outline);
  r(10,23+step,3,5,"#9a6844");r(19,23-step,3,5,"#9a6844");
  r(9,28+step,6,2,"#34251f");r(18,28-step,6,2,"#34251f");
  r(9,12,14,13,P.outline);r(10,13,12,10,"#76503a");r(11,14,10,7,"#a36b43");
  r(12,14,7,2,"#c28b56");r(10,20,13,3,"#382820");r(14,20,5,3,P.gold);
  r(5,13,7,7,"#33262a");r(6,13,5,4,"#9a704e");r(21,13,7,7,"#33262a");r(22,13,5,4,"#9a704e");
  r(9,4,14,12,P.outline);r(11,4,10,9,"#b97951");r(12,5,8,7,"#d99a68");
  r(10,8,4,2,"#4a2d24");r(18,8,4,2,"#4a2d24");r(12,10,2,1,"#f4d18a");r(18,10,2,1,"#f4d18a");
  r(11,12,10,5,"#4a2922");r(12,13,8,3,"#70402c");r(9,3,4,3,"#493026");r(19,3,4,3,"#493026");
  r(25,10,3,20,"#3b2923");r(26,11,1,17,"#c08b55");
  if(attack){r(21,4,10,4,P.outline);r(22,3,9,3,"#b9c3c4");r(24,2,7,2,"#edf0e7");r(20,6,4,5,"#697988");r(28,5,4,5,"#697988");}
  else{r(25,7,6,3,P.outline);r(27,4,6,7,P.outline);r(28,5,5,5,"#82909a");r(29,5,3,4,"#c2ccd0");r(30,6,2,2,"#e8e9df");r(24,8,4,2,"#697988");}
  r(24,15,5,2,"#c28b56");
 });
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
// ВРАГ-ЛУЧНИК — ПЕПЕЛЬНЫЙ РЕЙДЕР
// ==========================================
function enemyArcher(frame,attack){
 return createSprite("enemyArcher"+frame+"_"+attack,r=>{
  const P=palette,step=frame===1?1:frame===3?-1:0;
  // Колчан и стрелы за плечом
  r(4,8,6,19,P.outline);r(5,10,4,15,"#493026");
  r(5,4,1,11,P.boneLight);r(8,5,1,10,P.goldLight);
  r(4,3,3,3,P.red);r(7,4,3,3,P.red);
  // Рваный плащ и ноги
  r(8,13,16,15,P.outline);r(9,15,14,12,"#26352f");
  r(7,23+step,6,7,"#18221f");r(19,23-step,6,7,"#18221f");
  r(10,24+step,4,6,P.leather);r(18,24-step,4,6,P.leather);
  // Кожаный нагрудник
  r(10,14,12,10,"#3d2927");r(11,15,10,8,"#76503a");
  r(12,16,7,2,"#a4774d");r(14,19,5,2,P.gold);
  // Капюшон и лицо в тени
  r(7,5,18,12,P.outline);r(9,4,14,10,"#34413b");
  r(11,7,10,8,"#171b20");r(12,9,8,3,"#b77a4e");
  r(12,10,2,2,"#e9b46d");r(18,10,2,2,"#e9b46d");
  r(13,13,6,2,"#26352f");
  // Руки
  r(6,14,5,7,"#4d342a");r(21,14,5,7,"#4d342a");
  r(7,19,4,4,P.leatherLight);r(21,18,4,4,P.leatherLight);
  // Изогнутый лук, тетива и стрела
  r(26,5,2,3,P.gold);r(28,8,1,5,P.leatherLight);
  r(28,13,1,6,P.gold);r(27,19,2,5,P.leatherLight);
  r(25,24,3,3,P.gold);r(27,7,1,17,"#d9d2b7");
  if(attack){
   r(17,15,13,1,P.goldLight);r(28,13,3,3,P.silver);
   r(17,14,2,3,P.boneLight);
  }else{
   r(20,17,9,1,"#bca77e");r(27,15,3,3,P.silver);
  }
 });
}

// ==========================================
// ВРАГ-МАГ — ХРАНИТЕЛЬ ПЕПЕЛЬНОЙ ПЕЧАТИ
// ==========================================
function wardMage(frame,attack){
 return createSprite("wardMage"+frame+"_"+attack,r=>{
  const P=palette,wave=frame%2;
  // Длинная рваная мантия
  r(7,12,18,18,P.outline);r(9,14,14,14,"#281c3c");
  r(11,15,10,12,"#56346f");r(8,24+wave,6,6,"#382447");
  r(19,24-wave,6,6,"#382447");
  r(13,16,6,10,"#8d58b7");r(15,17,2,8,"#d0a1e8");
  // Пояс с печатью
  r(10,21,12,3,P.leather);r(14,21,4,3,P.gold);
  // Высокий капюшон и светящиеся глаза
  r(7,5,18,12,P.outline);r(9,3,14,12,"#39234f");
  r(11,5,10,8,"#1b1427");r(12,8,8,5,"#20162d");
  r(12,9,3,2,"#65f0d0");r(18,9,3,2,"#65f0d0");
  r(13,9,1,1,"#eaffff");r(19,9,1,1,"#eaffff");
  // Костяные кисти
  r(6,15,5,8,"#49305b");r(21,15,5,8,"#49305b");
  r(7,20,4,4,P.bone);r(21,20,4,4,P.bone);
  // Посох с кристаллом
  r(27,9,2,21,P.outline);r(28,10,1,19,P.leatherLight);
  r(25,8,6,2,P.gold);r(26,6,4,3,P.purpleLight);
  r(27,5,2,5,"#d99aff");r(27,6,1,3,"#fff0ff");
  // Магическая печать у свободной руки
  if(attack){
   r(2,12,4,1,"#9d62e8");r(3,10,1,5,"#9d62e8");
   r(1,11,1,3,"#d9a8ff");r(5,11,1,3,"#d9a8ff");
  }else{
   r(3,13,2,2,"#a56be0");r(2,14,4,1,"#d5a4ff");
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
 r(9,4,2,6,P.bone);
 r(21,4,2,6,P.bone);

 r(8,2,2,4,P.boneLight);
 r(22,2,2,4,P.boneLight);

 // Череп босса
 r(10,7,12,10,P.outline);
 r(11,7,10,8,P.bone);
 r(13,6,6,3,P.boneLight);

 r(13,13,6,6,P.boneDark);
 r(14,14,4,5,P.bone);

 r(11,10,4,4,"#321628");
 r(17,10,4,4,"#321628");

 r(12,11,2,2,"#ff2844");
 r(18,11,2,2,"#ff2844");

 // Пульсирующее сердце
 r(12,19,8,7,"#41101f");
 r(13,20,6,5,"#c62e3c");

 r(14,20,4,4,
 frame%2?"#ff9443":"#ff4138");

 r(15,21,2,2,"#fff6a4");

 // Когти
 r(3,17,3,9,P.boneDark);
 r(26,17,3,9,P.boneDark);

 r(2,24,2,5,P.bone);
 r(5,25,2,4,P.bone);
 r(25,25,2,4,P.bone);
 r(28,24,2,5,P.bone);

 });
}

function morbiusPlayer(frame,attack){
 return createSprite("morbiusPlayer"+frame+"_"+attack,r=>{
  const P=palette,step=frame===1?1:frame===3?-1:0;
  // Длинный бордовый плащ с высоким воротником.
  r(5,12,22,17,P.outline);r(7,13,18,15,"#4c2037");r(8,19,16,10,"#281725");
  r(8,22+step,6,7,"#211522");r(18,22-step,6,7,"#211522");
  r(8,5,16,12,P.outline);r(10,6,12,9,"#c18a83");r(9,3,14,5,"#20131d");
  r(11,9,3,2,"#f13b5e");r(18,9,3,2,"#f13b5e");r(12,13,8,2,"#572638");
  r(5,12,7,10,"#251521");r(20,12,7,10,"#251521");r(7,17,5,5,"#783650");r(21,17,5,5,"#783650");
  r(10,20,12,3,P.gold);r(14,20,4,3,"#f1d29a");
  // Морбиус выпускает летучих мышей, в руке нет посоха или клинка.
  r(24,15,4,8,"#c18a83");
  if(attack){r(25,9,4,3,"#211522");r(28,6,4,3,"#9f3c5b");r(30,4,2,2,"#f13b5e");}
 });
}

// ==========================================
// ДИНАМИЧЕСКИЕ ТЕНИ
// ==========================================

function drawShadow(x,y,size){

 c.save();

 c.fillStyle="#03050b99";

 c.beginPath();

 c.ellipse(
  x+2+Math.sin(anim*.7),
  y+1,
  size*9,
  size*3.5,
  -.12,
  0,
  Math.PI*2
 );

 c.fill();
 c.restore();
}

// ==========================================
// НОВАЯ ОТРИСОВКА ПЕРСОНАЖЕЙ
// ==========================================

actor=function(x,y,type,color,scale=1){

 let frame=Math.floor(anim*7)%4;
 let attack=anim<attackTimer;

 let sprite;
 let bob=0;
 let direction=1;

 if(type===-1){

  if(!moving)frame=0;

  direction=facing;

  if(hero===0){
   sprite=barbarian(frame,attack);
  }

  if(hero===1){

   sprite=necromancer(frame,attack);

   glow(
    x+direction*10,
    y-23,
    18,
    "#aa65ff"
   );
  }

  if(hero===2){
   sprite=hunter(frame,attack);
  }

  if(hero===3){
   sprite=morbiusPlayer(frame,attack);
   glow(x+direction*9,y-22,22,"#b64c72");
  }

 }else{

  direction=x<W/2?1:-1;

  switch(type){

   case 0:
    sprite=skeleton(frame);
    break;

   case 1:
    sprite=ghost(frame);
    bob=Math.round(
     Math.sin(anim*3+x*.03)*3
    )-3;
    break;

   case 2:
    sprite=demon(frame);
    glow(x,y-12,12,"#d53935");
    break;

   case 3:
    sprite=fallen(frame);
    break;

   case 4:
    sprite=forestBoss(frame);
    break;

   case 5:
    sprite=enemyArcher(frame,attack);
    glow(x+direction*12,y-17,13,"#d88b48");
    break;

   case 6:
    sprite=wardMage(frame,attack);
    glow(x+direction*10,y-19,19,"#a66be8");
    break;

   default:
    sprite=skeleton(frame);
  }
 }

 drawShadow(x,y,scale);

 c.save();

 c.translate(
  Math.round(x),
  Math.round(y+bob)
 );

 c.scale(direction*scale,scale);

 c.imageSmoothingEnabled=false;

 c.drawImage(sprite,-16,-29);

 // Полупрозрачный след меча
 if(type===-1&&attack&&hero===0){
  c.strokeStyle="#e2bb70aa";c.lineWidth=4;c.beginPath();c.arc(0,-11,35,-1.15,.85);c.stroke();
 }

 c.restore();
};

// ==========================================
// СВЕТЯЩИЕСЯ ГРИБЫ
// ==========================================

function drawMushroom(x,y){

 rect(x,y-4,2,5,"#8b8f8a");
 rect(x-2,y-6,6,3,"#69418e");
 rect(x-1,y-7,4,2,"#a760d2");

 rect(x,y-7,1,1,"#e9c1ff");

 rect(x+5,y-2,1,3,"#77877e");
 rect(x+3,y-4,5,2,"#914ac5");

 glow(
  x,y-4,
  15+Math.sin(anim*2),
  "#ae6bff"
 );
}

// ==========================================
// ЧЕРЕПА И КОСТИ
// ==========================================

function drawSkull(x,y){

 rect(x,y-5,6,5,"#918975");
 rect(x+1,y-6,4,2,"#c6b999");

 rect(x+1,y-4,1,2,"#312b31");
 rect(x+4,y-4,1,2,"#312b31");

 rect(x+2,y,3,2,"#a59b85");

 rect(x+8,y-2,6,1,"#a59981");
 rect(x+8,y-3,1,3,"#a59981");
 rect(x+13,y-3,1,3,"#a59981");
}

// ==========================================
// КУСТАРНИКИ
// ==========================================

function drawBush(x,y){

 rect(x-5,y-3,12,4,"#1d322c");
 rect(x-3,y-6,8,5,"#2c4d39");

 rect(x-4,y-4,5,2,"#456348");
 rect(x+2,y-6,3,2,"#55754d");

 rect(x-1,y-8,2,4,"#39573e");
 rect(x+5,y-4,3,3,"#355037");

 rect(x+1,y-5,1,1,"#9c3842");
 rect(x-3,y-3,1,1,"#a94345");
}

// ==========================================
// МЁРТВЫЕ ДЕРЕВЬЯ
// ==========================================

function drawDeadTree(x,y){

 rect(x-5,y-5,12,6,"#28232a");

 rect(x-3,y-26,7,25,"#30242b");
 rect(x-2,y-23,4,21,"#513737");
 rect(x-1,y-20,1,15,"#69483d");

 rect(x-1,y-35,3,12,"#463039");

 rect(x-12,y-19,11,3,"#473036");
 rect(x-13,y-27,3,10,"#50363a");
 rect(x-16,y-29,5,3,"#67433d");

 rect(x+2,y-24,11,3,"#453039");
 rect(x+11,y-31,3,9,"#573a39");

 rect(x+13,y-33,5,3,"#664339");

 rect(x-7,y-34,7,2,"#493138");
 rect(x-8,y-39,2,7,"#563839");

 rect(x+1,y-13,8,3,"#553738");
 rect(x+8,y-17,2,6,"#4e3339");

 rect(x-8,y-2,7,3,"#473136");
 rect(x+3,y-3,8,3,"#392a30");

 // Мох на дереве
 rect(x-3,y-8,2,7,"#354833");
 rect(x-5,y-4,3,2,"#44563c");
}

// ==========================================
// СЛЕДЫ И АНИМАЦИИ СМЕРТИ
// ==========================================

function drawDeaths(){

 stains=stains.filter(
  s=>anim-s.born<20
 );

 for(let s of stains){

  let age=anim-s.born;

  let x=X(s.x);
  let y=Y(s.y);

  if(x<-25||x>W+25||
     y<-25||y>H+25)continue;

  c.save();

  c.globalAlpha=.65*
   Math.min(1,(20-age)/5);

  rect(x-4,y-2,9,4,s.color);
  rect(x-2,y-4,5,7,s.color);
  rect(x+5,y,3,2,s.color);
  rect(x-7,y+2,2,2,s.color);

  c.restore();
 }

 corpses=corpses.filter(
  s=>anim-s.born<.65
 );

 for(let s of corpses){

  let age=anim-s.born;

  c.save();

  c.globalAlpha=Math.max(
   0,1-age/.65
  );

  c.translate(X(s.x),Y(s.y));

  c.rotate(age*2.4);

  let sprite;

  if(s.type===0)sprite=skeleton(0);
  if(s.type===1)sprite=ghost(0);
  if(s.type===2)sprite=demon(0);
  if(s.type===3)sprite=fallen(0);
  if(s.type===4)sprite=forestBoss(0);

  if(sprite){

   let size=s.type===4?54:27;

   c.drawImage(
    sprite,
    -size/2,
    -size,
    size,
    size
   );
  }

  c.restore();
 }
}

// ==========================================
// ОБНОВЛЕНИЕ ОКРУЖЕНИЯ
// ==========================================

world=function(){

 oldWorld();

 let dx=p.x-lastPlayerX;
 let dy=p.y-lastPlayerY;

 moving=Math.abs(dx)+Math.abs(dy)>.015;

 if(dx>.015)facing=1;
 if(dx<-.015)facing=-1;

 lastPlayerX=p.x;
 lastPlayerY=p.y;

 // Процедурные декорации

 for(let i=Math.floor((p.x-W/2)/55)-1;
 i<(p.x+W/2)/55+1;i++){

  for(let j=Math.floor((p.y-H)/55)-1;
  j<(p.y+H)/55+1;j++){

   let x=X(i*55+hash(i,j+4)*36);
   let y=Y(j*55+hash(i+5,j)*36);

   if(x<-30||x>W+30||
      y<-30||y>H+50)continue;

   let v=hash(i+31,j-27);

   if(v<.11){

    drawMushroom(x,y);

   }else if(v<.23){

    drawSkull(x,y);

   }else if(v<.44){

    drawBush(x,y);

   }else if(v<.57){

    c.save();

    if(Math.abs(x-W/2)<17&&
       y>H/2&&y-H/2<42){

     c.globalAlpha=.35;
    }

    drawDeadTree(x,y);

    c.restore();
   }
  }
 }

 drawDeaths();

 // Парящий пепел

 if(window.gameSettings?.particles!==false){

  let quality=window.gameSettings?.graphics;

  let count=quality==="low"?5:
  quality==="medium"?12:22;

  for(let i=0;i<count;i++){

   let x=(hash(i,19)*W+
    Math.sin(anim*.6+i)*12+W)%W;

   let y=((hash(i,51)*H-
    anim*(3+i%6))%H+H)%H;

   c.save();

   c.globalAlpha=.25+
    Math.abs(Math.sin(anim*1.4+i))*.45;

   rect(
    x,y,1,1,
    i%3===0?"#ffad54":"#d8c795"
   );

   c.restore();
  }
 }
};

// ==========================================
// АНИМАЦИЯ АТАКИ
// ==========================================

shoot=function(target,fire=false){

 oldShoot(target,fire);

 attackTimer=anim+.16;

 if(target){
  facing=target.x>=p.x?1:-1;
 }
};

// ==========================================
// УНИЧТОЖЕНИЕ ПРОТИВНИКА
// ==========================================

hit=function(enemy,damage){

 let wasAlive=!enemy.dead;

 oldHit(enemy,damage);

 if(wasAlive&&enemy.dead){

  corpses.push({
   x:enemy.x,
   y:enemy.y,
   type:enemy.type,
   born:anim
  });

  if(enemy.type!==1){

   stains.push({
    x:enemy.x,
    y:enemy.y,
    color:enemy.type===0?
     "#665949":"#681f2c",
    born:anim
   });
  }

  if(corpses.length>24){
   corpses.shift();
  }

  if(stains.length>80){
   stains.shift();
  }

  if(enemy.big&&
   window.gameSettings?.shake!==false&&
   typeof screenShake!=="undefined"){

   screenShake=7;
  }
 }
};

// ==========================================
// ОЧИСТКА ПРИ НОВОМ ЗАБЕГЕ
// ==========================================

start=function(){

 corpses=[];
 stains=[];

 attackTimer=0;

 facing=1;

 lastPlayerX=0;
 lastPlayerY=0;

 oldStart();
};

// ==========================================
// ПРОВЕРКА ЗАГРУЗКИ ГРАФИКИ
// ==========================================

window.graphicsLoaded=true;

console.log(
 "CHAOSBOUND 0.3.2 — DARK PIXEL LOADED"
);

const graphicsStatus=document.createElement("div");

graphicsStatus.textContent="DARK PIXEL 0.3.2 ✓";

graphicsStatus.style.cssText=`
 position:fixed;
 top:30%;
 left:50%;
 transform:translateX(-50%);
 background:#101820ee;
 color:#83ff96;
 border:2px solid #4e8757;
 padding:12px;
 font:bold 14px monospace;
 z-index:999;
 pointer-events:none;
 white-space:nowrap;
`;

document.body.appendChild(graphicsStatus);

setTimeout(()=>{
 graphicsStatus.remove();
},4000);

})();
