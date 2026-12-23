// ==========================================
// CHAOSBOUND ALPHA 0.3.2
// DARK PIXEL GRAPHICS
// ==========================================

(()=>{
"use strict";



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

// Directional 32px pixel animation, no image downloads or per-frame sprite allocation.
// dir: 0 front/down, 1 right, 2 back/up, 3 left.
const heroThemes=[
 {dark:"#39251f",mid:"#86553a",light:"#c38c5b",skin:"#d09a68",hair:"#4e2d23",trim:"#d0a35f",cape:"#523126",eye:"#e8c98c"},
 {dark:"#241631",mid:"#58327d",light:"#9c62c8",skin:"#d4c9ac",hair:"#211529",trim:"#bb934b",cape:"#39234f",eye:"#83f7b7"},
 {dark:"#193025",mid:"#426449",light:"#7da16d",skin:"#edb77b",hair:"#243b2c",trim:"#c9a35b",cape:"#254539",eye:"#292c29"},
 {dark:"#211522",mid:"#66334e",light:"#a5506d",skin:"#c18a83",hair:"#21131b",trim:"#efc682",cape:"#4c2037",eye:"#ff3b64"}
];
const steps=[0,1,2,1,0,-1];
function directionalHero(kind,dir,frame,stage){
 return createSprite("hero4:"+kind+":"+dir+":"+frame+":"+stage,r=>{
  const t=heroThemes[kind], O=palette.outline, P=palette, side=dir===1||dir===3, back=dir===2;
  const step=steps[frame], swing=steps[(frame+3)%6], bob=frame===2||frame===5?1:0;
  // Left and right have different equipment occlusion; keep the bow/staff/axe on the true right hand.
  const R=(x,y,w,h,col)=>r(dir===3?32-x-w:x,y,w,h,col);
  const rr=(x,y,w,h,col)=>R(x,y+bob,w,h,col);
  if(!side){
   if(kind!==0){
    R(7-step,13,18+step,15,t.dark);R(8-step,14,16+step,13,t.cape);
    R(9-step,24,5,5+swing,t.mid);R(19,24,5,5-swing,t.mid);
    R(9,15,2,11,t.light);R(21,15,2,11,t.dark);
   }
   R(9,22+step,6,8-step,O);R(17,22+swing,6,8-swing,O);
   R(10,23+step,4,5-step,t.dark);R(18,23+swing,4,5-swing,t.dark);
   R(9,28+step*.5,6,2,t.trim);R(17,28+swing*.5,6,2,t.trim);
   rr(8,12,16,13,O);rr(9,13,14,10,t.mid);rr(11,14,10,5,t.light);
   rr(9,19,14,3,t.dark);rr(13,20,6,2,t.trim);
   if(back){
    // Back of hood/hair, no eyes; authentic cape straps and embroidered insignia.
    rr(8,4,16,12,O);rr(10,3,12,12,kind===0?t.hair:t.cape);
    rr(12,4,8,2,t.light);rr(10,13,12,3,t.dark);
    if(kind===0){rr(10,9,12,5,t.hair);rr(11,6,2,6,"#86563a");rr(19,6,2,6,"#754832");rr(9,13,2,10,t.trim);rr(19,15,2,9,t.dark);}
    else if(kind===1){rr(15,13,2,13,t.trim);rr(12,17,8,1,t.light);rr(14,15,4,5,t.mid);rr(15,16,2,3,t.trim);}
    else if(kind===2){rr(8,12,4,13,t.dark);rr(10,11,2,12,t.trim);rr(8,8,1,9,P.goldLight);rr(10,8,1,8,P.silver);rr(20,14,2,11,t.light);}
    else{rr(9,13,14,3,t.light);rr(15,16,2,12,"#8c405b");rr(12,18,3,5,t.trim);rr(18,18,3,5,t.trim);}
   }else{
    rr(8,4,16,12,O);rr(10,3,12,4,t.hair);
    rr(10,6,12,9,kind===1?"#191222":t.skin);
    rr(12,7,8,3,kind===1?"#281d3a":kind===2?"#f5c88b":t.skin);
    if(kind===0){rr(9,4,13,3,t.hair);rr(9,8,3,2,t.hair);rr(19,8,3,2,t.hair);rr(11,12,10,5,t.hair);rr(13,13,6,3,"#81502e");}
    if(kind===1||kind===2){rr(8,5,3,11,t.mid);rr(21,5,3,11,t.mid);rr(12,3,8,2,t.light);rr(9,10,2,4,t.trim);rr(21,10,2,4,t.trim);}
    if(kind===2){rr(11,12,10,4,t.dark);}
    if(kind===3){rr(8,4,16,3,t.hair);rr(13,13,6,2,"#542333");rr(13,14,1,2,"#e8ddce");rr(18,14,1,2,"#e8ddce");}
    rr(12,9,3,2,t.eye);rr(18,9,3,2,t.eye);
    if(kind===1||kind===3){rr(13,9,1,1,"#fff4d8");rr(19,9,1,1,"#fff4d8");}
    if(kind===1){rr(14,15,4,4,t.trim);rr(15,16,2,2,t.eye);}
    if(kind===3){rr(8,13,5,7,t.mid);rr(19,13,5,7,t.mid);rr(13,20,6,2,t.trim);}
   }
   rr(5,13,5,8,O);rr(6,14,4,6,t.dark);
   rr(22,13,5,8,O);rr(22,14,4,6,t.dark);
   rr(5,19+step,5,4,t.skin);rr(22,19+swing,5,4,t.skin);
  }else{
   // True profile; one shoulder, nose, one eye, offset stepping legs and trailing cloak.
   if(kind!==0){R(4-step,12,17,17,O);R(5-step,13,16,14,t.cape);R(7-step,14,3,12,t.light);R(4-step,26,6,4+swing,t.mid);}
   R(12-step,22,6,8,O);R(13-step,23,4,5,t.dark);R(12-step,28,8,2,t.trim);
   R(16+step,21,6,8,O);R(17+step,22,4,5,t.mid);R(16+step,27,8,2,t.trim);
   rr(9,12,13,12,O);rr(10,13,11,9,t.mid);rr(12,14,8,4,t.light);rr(11,20,11,2,t.dark);rr(19,20,3,2,t.trim);
   rr(9,3,14,13,O);rr(10,4,12,11,kind===0||kind===3?t.hair:t.cape);rr(15,6,8,8,kind===1?"#261a33":t.skin);rr(20,9,5,3,kind===1?t.dark:t.skin);
   rr(18,8,3,2,t.eye);rr(19,8,1,1,kind===3||kind===1?"#fff0dd":t.dark);
   if(kind===0){rr(12,4,11,3,t.hair);rr(17,12,7,5,t.hair);rr(20,13,3,3,"#81502e");}
   if(kind===2){rr(13,12,10,3,t.dark);rr(7,7,3,14,t.trim);rr(6,4,2,11,t.light);}
   if(kind===1){rr(9,5,3,11,t.trim);rr(13,4,6,2,t.light);}
   if(kind===3){rr(17,13,6,3,t.mid);rr(21,12,1,2,"#ead9d0");}
   rr(10,13,7,7,O);rr(11,14,5,5,dir===3?t.dark:t.light);rr(14,18+step,6,4,t.skin);
  }
  // Individually staged attacks: weapon poses change rather than simply swapping a flash.
  const attack=stage>=0, wind=stage===0, strike=stage===1||stage===2;
  if(kind===0){
   if(side){let ax=wind?14:stage===1?22:stage===2?24:24,ay=wind?3:stage===1?9:stage===2?14:stage===3?17:5;R(ax,ay,3,Math.max(7,27-ay),t.dark);R(ax+1,ay,1,Math.max(6,26-ay),t.trim);R(ax-3,ay,9,6,O);R(ax-2,ay-1,8,4,P.steel);R(ax+1,ay-1,5,1,P.shine);if(strike)R(20,stage===1?17:19,10,4,t.skin);}
   else{let ax=back?(stage===1?13:stage===2?17:wind?20:24):(stage===1?14:stage===2?18:wind?22:24),ay=back?(wind?4:stage===1?0:stage===2?1:stage===3?5:7):(wind?5:stage===1?21:stage===2?22:stage===3?16:7);R(ax,ay+2,2,back?Math.min(20,24-ay):Math.min(15,30-ay),t.dark);R(ax-3,ay,8,6,O);R(ax-2,ay,7,4,P.steel);R(ax,ay,5,1,P.shine);if(strike)R(10,back?11:21,12,4,t.skin);}
  }else if(kind===1){
   let sx=side?(strike?23:24):(strike?15:25),sy=back&&strike?stage-1:attack?4-stage:5+bob;
   R(sx,sy+6,3,Math.min(20,30-sy-6),O);R(sx+1,sy+6,1,Math.min(20,30-sy-6),t.trim);R(sx-2,sy+3,7,3,t.trim);
   R(sx-1,sy,5,6,t.dark);R(sx,sy,3,6,attack?"#d6a0ff":t.light);R(sx-1,sy+2,5,2,"#b789f0");R(sx+1,sy+1,1,3,"#fff5ff");
   if(strike){R(side?19:12,back?9:17,side?10:8,3,t.skin);R(sx-2,sy-1,7,1,t.light);}
  }else if(kind===2){
   let bx=side?(dir===3?25:26):(stage===1?13:stage===2?16:25),by=back&&strike?stage-1:attack?7+stage:9;
   R(bx-2,by,3,2,t.trim);R(bx,by+2,2,12,t.trim);R(bx-2,by+14,3,2,t.trim);R(bx-3,by+2,1,12,"#ddd5b9");
   if(attack){
    if(side){R(wind?15:19,by+7,wind?11:13,1,P.goldLight);R(29,by+6,3,3,P.silver);R(wind?15:20,by+6,4,3,t.skin);}
    else{R(bx,back?0:19,1,back?16:12,P.goldLight);R(bx-1,back?0:29,3,2,P.silver);R(11,back?12:19,11,3,t.skin);}
   }
  }else{
   if(strike){let cx=side?26:back?15:15,cy=(back?2:side?11:23)+(stage-1)*2;R(cx-4,cy+1,9,3,t.hair);R(cx-6,cy,4,4,t.mid);R(cx+4,cy-1,4,5,t.mid);R(cx,cy+1,2,1,"#ff6384");}
   if(attack){R(side?19:8,(back?7:18)+stage,side?11:6,3,t.skin);R(side?26:19,(back?7:18)+stage,side?4:6,3,t.light);}
  }
 });
}
function animatedEnemySprite(type,frame,action){
 const base=[skeleton,ghost,demon,fallen,forestBoss,enemyArcher,wardMage][type];
 if(!base)return EnemyTypes.get(type)?.sprite?.(frame,action>0)||skeleton(frame);
 // Existing detailed sprites are cached; add hand/weapon silhouette, flapping wings,
 // ward crystal, or tail frames in a second cached pixel layer.
 const key="enemy-anim:"+type+":"+frame+":"+action;
 if(cache.has(key))return cache.get(key);
 const cv=document.createElement("canvas");cv.width=cv.height=32;
 const ctx=cv.getContext("2d");ctx.imageSmoothingEnabled=false;
 const s=base(frame,action>0),k=steps[frame];
 ctx.drawImage(s,0,0);
 const r=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),w,h);};
 if(type===0){
  // Bone sword reaches forward on attack, separate wrist and knee swing.
  r(24,12+action*2,3,5,palette.bone);r(26,9-action*2,1,12,palette.silver);
  if(action){r(22,12,9,2,palette.steel);r(30,11,2,2,palette.shine);r(20,13,4,2,palette.bone);}
  else{r(8,20+k,2,4,palette.boneLight);r(21,20-k,2,4,palette.boneDark);}
 }else if(type===1){
  r(8+k,24,3,4+k,"#7daeb8");r(13-k,26,4,4,"#94c2c1");r(20+k,23,3,5-k,"#5b879a");
  if(action){r(2,12,6,3,"#85c5c8");r(24,12,6,3,"#85c5c8");r(13,16,6,4,"#102d40");r(14,18,4,1,"#5df5f8");}
 }else if(type===2){
  // membranous wing silhouettes change with frame, claws open in a lunge.
  r(1,6+k,4,8-k,"#411928");r(3,8+k,4,5,"#7f2137");r(27,6-k,4,8+k,"#411928");r(25,8-k,4,5,"#7f2137");
  if(action){r(3,17,6,4,"#c5423e");r(23,17,6,4,"#c5423e");for(let j=0;j<3;j++){r(2+j*2,20,1,3,"#ebc8a4");r(24+j*2,20,1,3,"#ebc8a4");}}
 }else if(type===3){
  if(action){r(1,11,10,13,"#313746");r(2,12,8,10,"#6f7788");r(5,13,2,8,"#a93248");r(24,12,8,4,palette.steel);r(25,12,7,1,palette.shine);}
  else{r(3,16+k,2,8,"#9f6570");r(27,8-k,2,7,palette.steel);}
 }else if(type===4){
  r(2,22+k,3,6,palette.bone);r(27,22-k,3,6,palette.bone);if(action){r(10,19,12,7,"#ff763f");r(13,20,6,3,"#fff1a4");}
 }else if(type===5){
  if(action===1){r(12,14,9,1,"#ede0b7");r(12,13,3,4,palette.boneLight);r(23,10,3,14,palette.gold);}
  else if(action===2){r(23,14,9,1,"#fff0b0");r(27,12,5,1,palette.goldLight);}
 }else if(type===6){
  const y=5+Math.abs(k);r(26,y,5,3,action?"#e1acfb":"#9667c7");r(27,y-1,3,5,action?"#f0d7ff":"#b98de0");
  if(action){r(1,12+k,6,1,"#c39aff");r(3,10+k,2,5,"#9275d5");r(3,12+k,2,1,"#f1e0ff");}
 }
 cache.set(key,cv);return cv;
}
const bossThemes=[
 ["#a6a693","#d7ddc7","#a96f48"],["#639ca8","#b9e8e7","#62b9cc"],
 ["#7d2537","#ea5750","#ad2a37"],["#40495c","#b7c1d0","#bf5968"],
 ["#5d2739","#b99586","#d34c50"],["#6b4a31","#e3b46e","#cc8f4e"],
 ["#4c366d","#c8ade6","#9874d3"]
];
function detailedBossSprite(type,phase,frame,action){
 const key="boss-detail:"+type+":"+phase+":"+frame+":"+action;
 if(cache.has(key))return cache.get(key);
 const cv=document.createElement("canvas");cv.width=cv.height=48;
 const g=cv.getContext("2d");g.imageSmoothingEnabled=false;
 const [dark,metal,gl]=bossThemes[type]||bossThemes[4],r=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h);};
 const k=steps[frame], charge=Math.min(phase,3);
 r(5,16,38,26,"#15101b");r(7,18,34,22,dark);
 // Individual giant forms: bones, wispy mantle, horns, armored shields, quiver, or crystal scepters.
 if(type===0||type===4){for(let j=0;j<3;j++){r(2+j*3,11-j*3,3,10,metal);r(43-j*3,11-j*3,3,10,metal);}r(2,25,9,5,metal);r(36,25,9,5,metal);}
 if(type===1){for(let j=0;j<4;j++){r(4+j*3,19+j*3+k,5,15-j,metal);r(39-j*3,18+j*3-k,5,14-j,dark);}}
 if(type===2){r(1,8+k,10,19,metal);r(37,8-k,10,19,metal);r(4,17,11,14,dark);r(33,17,11,14,dark);r(13,3,4,12,metal);r(31,3,4,12,metal);}
 if(type===3){r(1,15,12,22,metal);r(2,17,10,18,dark);r(5,19,3,14,gl);r(35,12,10,6,metal);r(41,15,3,22,dark);}
 if(type===5){r(3,8,7,28,dark);r(5,3,2,22,metal);r(9,6,2,20,gl);r(40,5,4,22,metal);r(37,5,5,2,gl);r(37,26,5,2,gl);}
 if(type===6){r(39,7,4,32,dark);r(40,3,2,31,metal);r(38,1,7,6,gl);r(40,0,3,4,metal);r(3,9+k,6,6,gl);r(5,7+k,2,10,metal);}
 g.drawImage(animatedEnemySprite(type,frame,action),8,10);
 // Regalia and wounds evolve with the actual boss phase.
 r(12,12,24,3,metal);r(14,11,4,2,gl);r(30,11,4,2,gl);r(22,8,4,7,metal);r(21,11,6,4,gl);r(23,12,2,2,"#fff0c1");
 r(7,19,5,3,metal);r(36,19,5,3,metal);r(11,22,3,9,gl);r(34,22,3,9,gl);
 for(let j=0;j<charge;j++){r(16+j*6,33,3,5,gl);r(17+j*6,34,1,3,"#f6dfbd");}
 if(charge>=2){r(7,13,4,3,gl);r(37,13,4,3,gl);r(12,31,2,8,gl);r(33,31,2,8,gl);}
 if(charge>=3){r(2,14+k,5,8,gl);r(41,14-k,5,8,gl);r(20,3,8,4,metal);r(23,1,2,5,gl);r(19,27,10,6,gl);r(22,28,4,3,"#fff1cc");}
 if(action){r(7,26,5,3,"#fff2c0");r(36,26,5,3,"#fff2c0");}
 cache.set(key,cv);return cv;
}
const enemyPhases=new WeakMap();
function enemyFrame(e,speed){
 if(!e)return Math.floor(anim*speed)%6;
 let offset=enemyPhases.get(e);if(offset===undefined){offset=Math.abs(Math.sin(e.x*.07+e.y*.019+e.type*2))*7;enemyPhases.set(e,offset);}
 return Math.floor((anim+offset)*speed)%6;
}
function drawAttackFx(kind,x,y,scale){
 const progress=AnimationState.attackProgress;
 if(progress<0||progress>=1)return;
 const dx=AnimationState.attackDX,dy=AnimationState.attackDY,angle=Math.atan2(dy*.72,dx);
 c.save();c.translate(x,y-11*scale);c.rotate(angle);
 c.globalAlpha*=Math.sin(Math.PI*Math.min(.99,progress))*.86;
 if(kind===0){
  c.strokeStyle="#f1d09a";c.lineWidth=3.5;c.beginPath();c.arc(0,0,32+progress*12,-1.05+progress*.5,.98+progress*.5);c.stroke();
  c.strokeStyle="#8e603b";c.lineWidth=1;c.beginPath();c.arc(0,0,35+progress*12,-.9+progress*.5,.86+progress*.5);c.stroke();
 }else if(kind===1){
  const z=8+progress*15;c.strokeStyle="#bc88ee";c.lineWidth=1.5;c.beginPath();c.moveTo(z+7,-7);c.lineTo(z+14,0);c.lineTo(z+7,7);c.lineTo(z,0);c.closePath();c.stroke();line(z+2,-4,z+12,4,"#d4b8ff");
 }else if(kind===2){
  line(8+progress*14,0,30+progress*14,0,"#e6ce91",1.3);line(30+progress*14,0,25+progress*14,-3,"#ece4c9");line(30+progress*14,0,25+progress*14,3,"#ece4c9");
 }else{
  c.strokeStyle="#e35a7e";c.lineWidth=1.2;for(let i=0;i<3;i++){const u=12+progress*18+i*5,v=(i-1)*6;c.beginPath();c.moveTo(u-5,v-3);c.quadraticCurveTo(u,v-8,u+3,v);c.quadraticCurveTo(u+6,v-8,u+11,v-3);c.stroke();}
 }
 c.restore();
}

function drawActor(x,y,type,color,scale=1,e){
 let sprite, bob=0, direction=1, sx=scale, sy=scale;
 if(type===-1){
  const moving=AnimationState.moving, progress=AnimationState.attackProgress;
  const stage=progress>=0&&progress<1?Math.min(3,Math.floor(progress*4)):-1;
  const frame=moving?Math.floor(anim*[9,7,11,8][hero]%6):0;
  sprite=directionalHero(hero,AnimationState.direction,frame,stage);
  if(moving){bob=hero===1?Math.sin(anim*8)*1.1:hero===3?Math.sin(anim*10)*1.4:Math.round(Math.sin(anim*9));}
  if(hero===1)glow(x+AnimationState.dx*10,y-23,18,"#aa65ff");
  if(hero===3)glow(x+AnimationState.dx*9,y-22,22,"#b64c72");
 }else{
  direction=x<W/2?1:-1;
  const speed=[7,5,10,5,4,9,6][type]||7;
  const frame=e?.frozen>0?0:enemyFrame(e,speed);
  const near=!!e&&Math.hypot(e.x-p.x,e.y-p.y)<(e.big?40:19);
  let action=e?.big?(e.warn>0?1:e.attackAnim>0?2:0):type===5?(e?.shootWarn>0?1:e?.shootCD>2.42?2:0):type===6?(e?.shieldTarget&&!e.shieldTarget.dead?1:0):(near?1:0);
  sprite=e?.big?detailedBossSprite(type,e.phase||1,frame,action):animatedEnemySprite(type,frame,action);
  if(type===0)bob=steps[frame]*.7;
  if(type===1){bob=-3+Math.sin(anim*3+x*.03)*3;sx*=1+Math.sin(anim*4+x*.03)*.04;sy*=1+Math.cos(anim*4+x*.03)*.07;}
  if(type===2){bob=Math.sin(anim*9+x*.025)*1.7;if(action)sx*=1.08;glow(x,y-12,12,"#d53935");}
  if(type===3)bob=Math.max(0,steps[frame])*0.8;
  if(type===4)bob=Math.sin(anim*3+x*.015)*1.9;
  if(type===5)glow(x+direction*12,y-17,13,"#d88b48");
  if(type===6){bob=-2+Math.sin(anim*4+x*.015)*2;glow(x+direction*10,y-19,19,"#a66be8");}
  if(e?.big){sx*=.82;sy*=.82;const phase=e.phase||1;c.save();c.globalAlpha*=.38+.12*Math.sin(anim*3);c.strokeStyle=e.specialColor||bossThemes[type]?.[2]||"#d68765";c.lineWidth=1.2;c.beginPath();c.ellipse(x,y+3,22+phase*3,8+phase*2,0,0,Math.PI*2);c.stroke();c.restore();}
 }
 drawShadow(x,y,scale);
 c.save();c.translate(Math.round(x),Math.round(y+bob));c.scale(direction*sx,sy);c.imageSmoothingEnabled=false;
 c.drawImage(sprite,-sprite.width/2,-sprite.height+3);
 c.restore();
 if(type===-1){
  // A small brass facing chevron shows the exact (including diagonal) attack heading.
  if(state==="play"){const dx=AnimationState.dx,dy=AnimationState.dy*.72;c.save();c.translate(x+dx*18,y+dy*18+2);c.rotate(Math.atan2(dy,dx));c.strokeStyle="#aa9069b8";c.lineWidth=1.3;c.beginPath();c.moveTo(-4,-3);c.lineTo(1,0);c.lineTo(-4,3);c.stroke();c.restore();}
  drawAttackFx(hero,x,y,scale);
 }else if(type===6&&e?.shieldTarget&&!e.shieldTarget.dead&&window.gameSettings?.particles!==false){
  const tx=X(e.shieldTarget.x),ty=Y(e.shieldTarget.y);c.save();c.globalAlpha*=.22+.16*Math.sin(anim*7);c.strokeStyle="#a48ae8";c.lineWidth=1;c.beginPath();c.moveTo(x,y-12);c.lineTo(tx,ty-10);c.stroke();c.restore();
 }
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

// ==========================================
// ОБНОВЛЕНИЕ ОКРУЖЕНИЯ
// ==========================================

function drawWorldOverlay(){

 AnimationState.updateMovement();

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

 AnimationState.drawDeaths();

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

GraphicsPacks.register("dark-pixel", {
 actor:drawActor, world:drawWorldOverlay,
 deathSprite(type,big=false,phase=1){
  return type===7?morbiusPlayer(0,false):big?detailedBossSprite(type,phase,0,0):animatedEnemySprite(type,0,0);
 }
});
GraphicsPacks.select("dark-pixel");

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
