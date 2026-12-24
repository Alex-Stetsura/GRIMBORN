// ==========================================
// GRIMBORN 0.4.1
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
// Dark Atlas, 48px hand-built pixels. Finite pose keys; LRU bounds old art and current art.
const MAX_ART_CACHE=420;
function artAsset(key,size,paint){
 key="atlas:"+key;
 if(cache.has(key)){const hit=cache.get(key);cache.delete(key);cache.set(key,hit);return hit;}
 const cv=document.createElement("canvas");cv.width=cv.height=size;
 const g=cv.getContext("2d");g.imageSmoothingEnabled=false;
 const r=(x,y,w,h,col)=>{if(w<=0||h<=0)return;g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
 // Scanline polygon avoids browser antialiasing and preserves crisp pixel facets.
 function poly(pts,col){
  g.fillStyle=col;
  let lo=Infinity,hi=-Infinity;for(const p of pts){lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1]);}
  for(let y=Math.max(0,Math.ceil(lo));y<Math.min(size,Math.ceil(hi));y++){
   const cuts=[];for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[j],b=pts[i];if((a[1]<=y+.5&&b[1]>y+.5)||(b[1]<=y+.5&&a[1]>y+.5))cuts.push(a[0]+(y+.5-a[1])*(b[0]-a[0])/(b[1]-a[1]));}
   cuts.sort((a,b)=>a-b);for(let i=0;i+1<cuts.length;i+=2){const x=Math.ceil(cuts[i]-.5),w=Math.ceil(cuts[i+1]-.5)-x;if(w>0)g.fillRect(x,y,w,1);}
  }
 }
 function l(x,y,tx,ty,col,width=1){const n=Math.max(Math.abs(tx-x),Math.abs(ty-y),1);for(let i=0;i<=n;i++)r(x+(tx-x)*i/n,y+(ty-y)*i/n,width,width,col);}
 paint({r,poly,l,g});
 cache.set(key,cv);while(cache.size>MAX_ART_CACHE)cache.delete(cache.keys().next().value);
 return cv;
}
const INK="#16121e",IRON="#566276",IRON_L="#a4b7c5",IRON_H="#e0e0cb",BRASS="#ad854b",GOLD="#d9b36f";
const heroThemes=[
 {shadow:"#39262c",dark:"#54372e",mid:"#86553d",light:"#bd8655",skin:"#e1b080",skinShadow:"#a66950",hair:"#4e2925",trim:"#c1a06b",cape:"#63503d",edge:"#af785b",eye:"#f6daa0"},
 {shadow:"#24192f",dark:"#322443",mid:"#61447d",light:"#946ebf",skin:"#e1d8c0",skinShadow:"#928077",hair:"#211529",trim:"#bc9b61",cape:"#46355c",edge:"#8668ab",eye:"#a1fee1"},
 {shadow:"#192d2d",dark:"#2d4438",mid:"#49674a",light:"#8a9c62",skin:"#e9ba83",skinShadow:"#a67456",hair:"#27372b",trim:"#b79559",cape:"#314b3d",edge:"#79946c",eye:"#182521"},
 {shadow:"#251828",dark:"#3d2036",mid:"#672f49",light:"#a35067",skin:"#ddd0bf",skinShadow:"#9d767e",hair:"#241c2a",trim:"#e2b56c",cape:"#4e243b",edge:"#b14b70",eye:"#ff5673"}
];
const steps=[0,1,2,1,0,-1];
function drawWeapon(r,l,poly,weapon,wx,wy,stage,side,back){
 if(weapon===0){
  // Huge notched battleaxe with rune inlay, correct grip and visible crescent.
  const a=stage===0?-3:stage===1?2:stage===2?5:stage===3?1:0;
  l(wx,wy+3,wx-2,Math.min(46,wy+26),"#38272a",4);l(wx+1,wy+3,wx-1,Math.min(45,wy+25),"#aa764b",1);
  poly([[wx-8,wy+1],[wx-2,wy-3],[wx+3,wy-3],[wx+10,wy+a],[wx+8,wy+6],[wx+3,wy+9],[wx-2,wy+8],[wx-8,wy+4]],INK);
  poly([[wx-6,wy+1],[wx-2,wy-2],[wx+3,wy-2],[wx+8,wy+a],[wx+6,wy+5],[wx+3,wy+7],[wx-2,wy+7],[wx-6,wy+4]],IRON);
  l(wx+4,wy-1,wx+8,wy+a,IRON_H);l(wx+8,wy+a,wx+5,wy+6,IRON_L);r(wx-1,wy+1,2,6,BRASS);r(wx,wy+4,3,1,"#e7c977");
 }else if(weapon===1){
  l(wx,wy+4,wx-1,Math.min(46,wy+30),INK,4);l(wx+1,wy+6,wx,Math.min(45,wy+29),"#a07e57",2);
  r(wx-2,wy+8,5,3,BRASS);poly([[wx-5,wy+3],[wx,wy-3],[wx+5,wy+3],[wx+2,wy+9],[wx-2,wy+9]],INK);
  poly([[wx-3,wy+3],[wx,wy-1],[wx+3,wy+3],[wx,wy+7]],stage>=0?"#ba7bf1":"#7659ab");r(wx,wy+1,1,4,"#e9c6ff");r(wx-2,wy+3,2,1,"#f4defd");r(wx+3,wy+11,2,2,GOLD);
 }else if(weapon===2){
  // Recurved carved yew bow and copper-lashed ends, nocked arrow when attacking.
  const off=stage===0?2:stage===1?4:stage===2?3:0;
  const points=[[wx,wy],[wx+4,wy+3],[wx+6,wy+10],[wx+4,wy+18],[wx,wy+22]];
  for(let i=0;i+1<points.length;i++){l(...points[i],...points[i+1],INK,3);l(...points[i],...points[i+1],"#ad8452",2);}
  l(wx+3,wy+4,wx+5,wy+9,GOLD);l(wx+5,wy+11,wx+3,wy+17,"#d4ad67");
  l(wx,wy,wx-off,wy+11,"#d5d0ac");l(wx-off,wy+11,wx,wy+22,"#d5d0ac");
  if(stage>=0){if(side){l(wx-10-off,wy+11,wx+12,wy+11,"#d8c89f");poly([[wx+12,wy+11],[wx+8,wy+9],[wx+8,wy+13]],IRON_H);}else{l(wx-2,wy+11,wx-2,wy+(back?-5:23),"#ded2ab");r(wx-3,wy+(back?-5:21),3,3,IRON_H);}}
 }else{
  // Vampire casts without a weapon: long claws emerge in release frames.
  const rise=stage===0?-3:stage===1?1:stage===2?3:0;
  r(wx,wy+rise,5,5,"#c4a4a4");r(wx+1,wy+rise,4,2,"#eee0ca");
  if(stage>=0)for(let i=0;i<3;i++){l(wx+1+i*2,wy+rise+3,wx+1+i*3,wy+rise+6,"#d7c7bf");r(wx+1+i*3,wy+rise+6,1,1,"#f26979");}
 }
}
// Huntress: fitted woodland leather, distinct braid, uncovered adult face,
// a narrow, agile outline and a separately posed bow hand.
function huntressModel(r,poly,l,dir,frame,stage){
 const side=dir===1||dir===3,back=dir===2,k=steps[frame],other=steps[(frame+3)%6],bob=(frame===2||frame===5)?1:0;
 const draw=(x,y,w,h,col)=>r(x,y+bob,w,h,col);
 const shape=(pts,col)=>poly(pts.map(([x,y])=>[x,y+bob]),col);
 const stroke=(x,y,xx,yy,col,w)=>l(x,y+bob,xx,yy+bob,col,w);
 const leather="#47362d",green="#425b47",deep="#263c35",moss="#87986b",hair="#6a392a",hairL="#c17d47",skin="#e4b892",skinL="#f5d2af";
 // Short split riding cloak; no heavy shoulder armor.
 shape([[17,15],[30,15],[side?25:34,29],[side?13:37,42-k],[24,35],[side?8:12,42+other],[9,31]],INK);
 shape([[18,17],[29,17],[side?24:33,29],[side?14:35,39-k],[24,33],[side?10:13,39+other],[11,31]],deep);
 stroke(17,19,side?11:14,37+other,green,2);
 stroke(28,19,side?20:33,36-k,moss);
 // Slim fitted trousers and individual soft leather boots.
 const legs=side?[[20-k*2,31+k],[25+other*2,31+other]]:[[18,31+k],[25,31+other]];
 for(const [x,y] of legs){
  shape([[x-1,y],[x+5,y],[x+6,y+8],[x+7,y+11],[x-2,y+11],[x-2,y+8]],INK);
  draw(x,y,5,7,leather);draw(x+1,y+1,3,4,"#78644b");draw(x,y+7,5,4,deep);draw(x-1,y+10,7,2,INK);draw(x,y+6,5,1,BRASS);
 }
 // Tapered waist, practical leather armor with contrasting curved seams.
 shape(side?[[19,16],[28,16],[33,21],[29,26],[28,30],[32,34],[17,34],[18,29],[17,23]]:[[17,16],[31,16],[34,21],[31,26],[28,29],[33,34],[15,34],[20,29],[17,26],[14,21]],INK);
 shape(side?[[20,18],[27,18],[31,21],[28,25],[27,29],[30,32],[19,32],[20,28],[18,23]]:[[18,18],[30,18],[32,21],[29,26],[27,29],[31,32],[17,32],[21,29],[19,26],[16,21]],green);
 stroke(side?21:18,19,side?22:21,27,moss,1);stroke(side?29:30,19,27,27,"#587d5c");
 if(!back){stroke(side?20:18,19,28,28,leather,3);stroke(side?20:18,19,28,28,GOLD);}
 else{stroke(20,19,28,29,leather,3);stroke(20,19,28,29,BRASS);}
 draw(19,29,10,3,leather);draw(23,29,3,3,GOLD);draw(24,30,1,1,deep);
 // Quiver rides behind the left shoulder; arrow fletching remains visible.
 if(side||back){
  const q=side?13:30;
  stroke(q,13,q+(side?-2:3),30,INK,5);stroke(q,14,q+(side?-2:3),29,leather,3);
  for(let j=0;j<3;j++){stroke(q+j-1,15,q+j-3,7+j*2,"#bca078");draw(q+j-3,7+j*2,2,2,"#bfb696");}
  draw(q,17,3,2,GOLD);
 }
 // Open hood, softly angular adult face, auburn fringe and long lock/braid.
 const hx=side?20:16;
 shape([[hx-3,9],[hx,4],[hx+5,1],[hx+12,1],[hx+18,5],[hx+19,10],[hx+15,17],[hx+1,17]],INK);
 shape([[hx-1,9],[hx+1,5],[hx+5,2],[hx+11,2],[hx+16,6],[hx+17,10],[hx+14,16],[hx+2,16]],deep);
 stroke(hx+2,5,hx+7,2,moss);stroke(hx+7,3,hx+14,5,green,2);
 if(back){
  // Back hood seam, exposed braid emerging beneath the hood.
  stroke(hx+8,4,hx+8,14,green,2);draw(hx+5,14,7,3,hair);
  const a=24+(stage===1?2:stage===2?-2:k-1);
  shape([[23,15],[28,15],[a+3,23],[a+4,29],[a,34],[a-3,29],[a,22]],INK);
  stroke(25,16,a+1,28,hair,3);stroke(24,17,a,27,hairL,1);draw(a,28,3,2,GOLD);draw(a,30,3,2,hair);
 }else if(side){
  // An open side profile rather than a round, mask-like face. Tiny pixel
  // steps define the brow ridge, nose, lips and tapered chin independently.
  shape([[hx+1,6],[hx+5,3],[hx+12,4],[hx+15,6],[hx+16,9],[hx+16,10],[hx+17,12],[hx+15,13],[hx+16,14],[hx+14,16],[hx+11,17],[hx+9,19],[hx+6,17],[hx+3,13]],INK);
  shape([[hx+4,6],[hx+7,5],[hx+12,5],[hx+14,7],[hx+15,10],[hx+16,12],[hx+14,13],[hx+15,14],[hx+13,16],[hx+10,16],[hx+9,17],[hx+6,15]],"#b97e63");
  shape([[hx+6,6],[hx+11,5],[hx+13,6],[hx+14,9],[hx+14,10],[hx+15,12],[hx+13,12],[hx+13,13],[hx+14,14],[hx+12,15],[hx+10,15],[hx+7,14],[hx+5,10]],skin);
  draw(hx+11,6,2,2,skinL);draw(hx+13,8,1,2,"#f7d8b8");
  // Brow and almond-shaped eye face the bow, with a bright sclera and iris.
  draw(hx+10,8,4,1,"#72503c");draw(hx+9,9,4,1,"#493332");
  draw(hx+10,10,4,2,"#f1e0c8");draw(hx+12,10,2,2,"#4a6458");draw(hx+13,10,1,2,"#242b29");
  draw(hx+10,11,1,1,"#70534b");draw(hx+14,11,1,1,skinL);
  draw(hx+10,12,3,1,"#db9a79");draw(hx+9,13,2,1,"#d08b75");
  draw(hx+14,12,1,1,"#996453");draw(hx+12,13,3,1,"#ab5859");draw(hx+12,14,2,1,"#e49987");draw(hx+12,15,2,1,skinL);
  // Hair sweeps behind cheek and exposes the ear and slender neck.
  shape([[hx+1,6],[hx+5,3],[hx+11,4],[hx+13,5],[hx+8,7],[hx+7,10],[hx+6,14],[hx+7,18],[hx+5,23],[hx+2,24],[hx+1,19],[hx,13]],hair);
  stroke(hx+2,8,hx+6,5,hairL);stroke(hx+2,13,hx+4,21,hairL);draw(hx+2,22,3,2,GOLD);
  draw(hx+6,11,2,3,"#bd8266");draw(hx+7,12,1,1,"#e7aa85");draw(hx+6,14,1,1,GOLD);

 }else{
  shape([[hx+3,7],[hx+14,7],[hx+16,10],[hx+14,15],[hx+9,18],[hx+5,16],[hx+2,11]],"#ac765c");
  shape([[hx+4,8],[hx+13,8],[hx+15,10],[hx+13,14],[hx+9,17],[hx+6,15],[hx+3,11]],skin);
  draw(hx+6,8,6,2,skinL);draw(hx+4,10,4,1,"#503529");draw(hx+10,10,4,1,"#503529");
  draw(hx+5,11,2,1,"#342d31");draw(hx+11,11,2,1,"#342d31");draw(hx+8,13,1,1,"#c3836b");draw(hx+7,15,4,1,"#ae605b");
  draw(hx+4,13,2,1,"#d18a76");draw(hx+12,13,2,1,"#d18a76");
  shape([[hx+1,7],[hx+7,4],[hx+15,6],[hx+9,7],[hx+6,9],[hx+4,13],[hx+2,20],[hx-1,21],[hx,13]],hair);
  stroke(hx+2,8,hx+7,5,hairL);stroke(hx+1,13,hx+1,19,hairL);
  shape([[hx+15,8],[hx+17,11],[hx+16,19],[hx+18,23],[hx+15,25],[hx+13,19],[hx+14,15]],hair);
  stroke(hx+15,12,hx+15,21,hairL);draw(hx+15,23,3,1,GOLD);
 }
 // Small bracers and weapon hand articulate with each stage of the draw.
 const sy=stage===0?18:stage===1?22:stage===2?24:stage===3?27:24+k;
 const ax=side?30:33,bx=side?15:11,fore=stage>=0?stage===1?3:stage===2?4:1:0;
 stroke(side?28:29,20,ax+fore,sy,INK,6);stroke(side?28:29,20,ax+fore,sy,green,4);
 draw(ax+fore,sy-1,4,4,leather);draw(ax+fore,sy-1,4,1,GOLD);draw(ax+fore,sy+3,4,3,skin);
 stroke(side?19:18,20,bx+(stage===1?7:0),24+other,INK,6);stroke(side?19:18,20,bx+(stage===1?7:0),24+other,green,3);
 draw(bx+(stage===1?7:0),24+other,4,4,leather);draw(bx+(stage===1?7:0),27+other,4,3,skin);
 const wx=side?36+(stage===2?1:0):(stage===1?28:stage===2?29:36),wy=back&&stage>=0?4+stage:stage===0?3:stage===1?(side?15:21):stage===2?(side?18:23):stage===3?12:9;
 drawWeapon(r,l,poly,2,wx,wy,stage,side,back);
}
// Three trial-earned champions, separate body silhouettes and painted
// cardinal armor/weapon poses. Their sprites are built lazily into the atlas.
function trialHeroModel(r,poly,l,kind,dir,frame,stage){
 const side=dir===1||dir===3,back=dir===2,k=steps[frame],other=steps[(frame+3)%6],bob=(frame===2||frame===5)?1:0,
  strike=stage===1||stage===2,wind=stage===0,recover=stage===3;
 const R=(x,y,w,h,col)=>r(x,y+bob,w,h,col),P=(ps,col)=>poly(ps.map(([x,y])=>[x,y+bob]),col),L=(x,y,xx,yy,col,w)=>l(x,y+bob,xx,yy+bob,col,w);
 const diamond=(x,y,d,col)=>P([[x,y-d],[x+d,y],[x,y+d],[x-d,y]],col);
 const cx=side?26:24;
 if(kind===4){
  // Feral berserker: broad uncovered chest, black wolf-hide shoulder,
  // red crest and war paint; paired brutal axes instead of the barbarian's one.
  const skin="#c58f66",skinH="#e8b58c",skinD="#8c5140",hide="#3f3434",iron="#8d9394",red="#a93f37";
  P([[cx-12,16],[cx+10,16],[cx+15,30],[cx+10,38],[cx-15,37],[cx-20,28]],INK);
  P([[cx-10,17],[cx+8,17],[cx+13,29],[cx+9,35],[cx-13,35],[cx-17,28]],hide);
  L(cx-14,21,cx-17,33,"#9d8270",2);L(cx+8,19,cx+10,35,"#77584b",2);
  const legs=side?[[cx-7-k*2,33+k],[cx+3+other*2,33+other]]:[[15,33+k],[27,33+other]];
  for(const [x,y] of legs){
   P([[x-1,y],[x+7,y],[x+8,y+8],[x+10,y+11],[x-3,y+11],[x-2,y+7]],INK);
   R(x,y,7,9,hide);R(x+1,y+1,5,4,"#655149");R(x+1,y+5,5,2,"#ac815c");R(x-1,y+9,9,3,"#36292a");
   R(x,y+9,7,1,"#d1a26d");R(x+2,y+2,3,1,"#bca385");
  }
  const hw=side?12:17;
  P([[cx-hw,20],[cx-hw+3,17],[cx+hw-3,17],[cx+hw,20],[cx+10,31],[cx-10,31]],INK);
  P([[cx-hw+2,21],[cx-hw+5,19],[cx+hw-5,19],[cx+hw-2,21],[cx+8,29],[cx-8,29]],skinD);
  if(back){L(cx-9,19,cx-5,28,skinH,3);L(cx+9,19,cx+4,28,skinH,3);L(cx,20,cx,30,"#573a33",2);}
  else{P([[cx-9,20],[cx+8,20],[cx+9,24],[cx+3,27],[cx-6,26]],skin);L(cx-8,21,cx-1,21,skinH,2);L(cx+2,21,cx+9,22,skinH,2);L(cx-5,25,cx+5,28,skinD);}
  // Torn red belt and scar across the ribs.
  L(cx-8,19,cx+8,30,"#43282c",3);L(cx-7,20,cx+8,29,"#bc7750");
  if(!back){L(cx+4,21,cx+7,25,"#883b3c");L(cx+5,21,cx+8,25,"#d57864");}
  R(cx-10,29,20,5,INK);R(cx-9,30,18,3,red);R(cx-3,29,6,5,"#af9974");R(cx-1,30,2,2,"#e0c49d");
  // Wolf-pelt shoulder asymmetric front/profile/back: teeth, shaggy fur.
  const px=side?cx-9:cx-13;
  P([[px-6,18],[px-1,13],[px+3,15],[px+8,19],[px+4,27],[px+1,24],[px-4,27],[px-7,23]],INK);
  P([[px-5,18],[px,15],[px+4,17],[px+6,19],[px+3,23],[px,22],[px-4,24]],"#807069");
  R(px-3,18,9,2,"#b0a399");R(px+2,19,3,2,"#29252b");R(px-5,21,3,4,"#c4b397");R(px+4,22,2,3,"#d7c8ad");
  // Head: exposed shaved sides and scarlet warrior crest.
  const hx=side?cx+1:cx,hy=7;
  P([[hx-9,hy+2],[hx-6,hy-3],[hx+5,hy-3],[hx+9,hy+2],[hx+9,hy+9],[hx+5,hy+13],[hx-6,hy+13],[hx-9,hy+8]],INK);
  P([[hx-7,hy+2],[hx-4,hy-1],[hx+4,hy-1],[hx+7,hy+2],[hx+7,hy+8],[hx+4,hy+11],[hx-5,hy+11],[hx-7,hy+7]],back?"#6a5148":skinD);
  if(!back){
   if(side){P([[hx-1,hy+2],[hx+5,hy+1],[hx+8,hy+5],[hx+10,hy+6],[hx+7,hy+7],[hx+6,hy+10],[hx+1,hy+10]],skin);R(hx+4,hy+4,4,1,"#2c2527");R(hx+6,hy+5,2,1,"#d4c396");R(hx+3,hy+5,2,3,red);R(hx+5,hy+9,3,2,hide);}
   else{R(hx-5,hy+2,10,8,skin);R(hx-4,hy+2,8,2,skinH);R(hx-5,hy+5,4,1,"#33262b");R(hx+1,hy+5,4,1,"#33262b");R(hx-4,hy+6,2,1,"#fae0aa");R(hx+2,hy+6,2,1,"#fae0aa");L(hx-6,hy+3,hx-3,hy+7,red,2);L(hx+5,hy+3,hx+2,hy+7,red,2);R(hx-4,hy+9,8,3,hide);R(hx-2,hy+10,4,1,"#6e5144");}
  }else{L(hx-4,hy+3,hx-4,hy+10,"#a18a76");L(hx+4,hy+3,hx+4,hy+10,"#876a59");}
  P([[hx-5,hy+1],[hx-7,hy-3],[hx-3,hy-6],[hx+1,hy-7],[hx+4,hy-3],[hx+6,hy-1],[hx+1,hy+3]],INK);
  P([[hx-4,hy],[hx-5,hy-3],[hx-2,hy-5],[hx+1,hy-6],[hx+3,hy-2],[hx+4,hy-1],[hx,hy+1]],red);L(hx-2,hy-4,hx+1,hy-5,"#ed7855");
  // Independent forearms and two hand axes; weapon silhouettes swing through
  // a windup, attack release and recovery in every camera direction.
  const leftX=side?cx-15:8,rightX=side?cx+12:39,leftY=24+other+(wind?-5:stage===2?3:0),rightY=24+k+(wind?3:strike?-3:recover?4:0);
  for(const [x,y,sign] of [[leftX,leftY,-1],[rightX,rightY,1]]){
   L(cx+sign*(hw-2),21,x,y,INK,7);L(cx+sign*(hw-2),21,x,y,skinD,5);L(cx+sign*(hw-2)+1,21,x+1,y,skin,2);
   R(x-2,y-2,5,6,hide);R(x-2,y,5,2,iron);R(x-2,y+4,5,4,skin);R(x-1,y+4,3,1,skinH);
  }
  function axe(x,y,sign,rot){const dx=sign*(rot?6:1),dy=rot?5:-13;
   L(x,y,x+dx,y+dy,INK,4);L(x,y,x+dx,y+dy,"#956648",2);
   const ex=x+dx,ey=y+dy;P([[ex-4,ey-4],[ex+4,ey-5],[ex+sign*7,ey],[ex+4,ey+5],[ex-4,ey+3]],INK);
   P([[ex-3,ey-3],[ex+3,ey-4],[ex+sign*6,ey],[ex+3,ey+4],[ex-3,ey+2]],iron);L(ex+sign*4,ey-3,ex+sign*6,ey,"#f1d0ac");R(ex-1,ey-1,3,3,red);
  }
  axe(leftX,leftY+3,-1,stage===1||stage===3);axe(rightX,rightY+3,1,stage===2||stage===0);
 }else if(kind===5){
  // Cursed knight: closed visor with icy curse, articulated black plate,
  // serrated greatsword and a torn heraldic tabard.
  const black="#272c37",steel="#515b67",edge="#8a9b9e",dark="#343442",curse="#81d3c3",cloth="#4a344d";
  P([[cx-14,17],[cx+12,17],[cx+16,31],[side?cx+8:42,44-k],[cx,40],[side?7:10,45+other],[cx-20,33]],INK);
  P([[cx-12,19],[cx+11,19],[cx+14,31],[side?cx+6:39,42-k],[cx,38],[side?10:12,43+other],[cx-18,32]],cloth);
  L(cx-10,20,side?11:13,41+other,"#77566d",2);L(cx+10,22,side?cx+6:38,39-k,"#594756",2);
  const legs=side?[[cx-8-k*2,33+k],[cx+3+other*2,33+other]]:[[15,33+k],[26,33+other]];
  for(const [x,y] of legs){P([[x-2,y-1],[x+7,y-1],[x+8,y+8],[x+10,y+11],[x-2,y+11]],INK);R(x,y,7,10,black);R(x+1,y+1,5,5,steel);R(x+1,y+1,2,5,edge);R(x,y+7,7,2,dark);R(x-1,y+10,9,2,edge);}
  const width=side?11:16;
  P([[cx-width-3,20],[cx-width+2,16],[cx+width-2,16],[cx+width+3,20],[cx+width-3,32],[cx-width+3,32]],INK);
  P([[cx-width,20],[cx-width+3,18],[cx+width-3,18],[cx+width,20],[cx+width-4,30],[cx-width+4,30]],steel);
  if(back){P([[cx-9,19],[cx+9,19],[cx+7,29],[cx-7,29]],black);L(cx,19,cx,29,edge,2);for(let j=0;j<3;j++)R(cx-3,20+j*3,6,1,curse);}
  else{P([[cx-width+3,20],[cx+width-3,20],[cx+width-4,27],[cx,30],[cx-width+4,27]],black);L(cx-width+4,20,cx,24,edge,2);L(cx+width-4,20,cx,24,steel,2);diamond(cx+(side?4:0),25,4,curse);diamond(cx+(side?4:0),25,2,"#d7f5de");}
  R(cx-10,31,20,4,INK);R(cx-9,31,18,2,"#70676b");R(cx-3,30,6,5,steel);R(cx-1,31,2,3,curse);
  P([[cx-6,33],[cx+5,33],[cx+4,42],[cx,40],[cx-4,43]],cloth);L(cx,34,cx,40,edge);
  const hx=cx,hy=6;
  P([[hx-10,hy+1],[hx-8,hy-3],[hx,hy-6],[hx+7,hy-3],[hx+10,hy+2],[hx+9,hy+12],[hx-8,hy+12]],INK);
  P([[hx-8,hy+1],[hx-6,hy-2],[hx,hy-5],[hx+6,hy-2],[hx+8,hy+2],[hx+7,hy+10],[hx-7,hy+10]],steel);
  L(hx-5,hy-2,hx,hy-4,edge,2);L(hx,hy-3,hx,hy+10,black,2);
  if(back){R(hx-5,hy+3,10,7,black);L(hx-4,hy+1,hx-4,hy+9,edge);L(hx+4,hy+1,hx+4,hy+9,edge);}
  else if(side){P([[hx,hy+1],[hx+8,hy+2],[hx+12,hy+5],[hx+8,hy+11],[hx+2,hy+11]],INK);P([[hx+2,hy+2],[hx+8,hy+3],[hx+10,hy+5],[hx+7,hy+10],[hx+3,hy+10]],black);R(hx+4,hy+4,6,2,curse);R(hx+7,hy+4,2,1,"#ddf8db");R(hx+7,hy+8,2,2,edge);}
  else{P([[hx-7,hy+2],[hx+7,hy+2],[hx+8,hy+6],[hx+3,hy+11],[hx-3,hy+11],[hx-8,hy+6]],black);R(hx-6,hy+4,12,2,INK);R(hx-5,hy+4,10,1,curse);R(hx-5,hy+5,3,1,"#dbf7eb");R(hx+2,hy+5,3,1,"#dbf7eb");for(let j=0;j<3;j++)R(hx-3+j*3,hy+8,1,2,edge);}
  // Horn-like visor ornament and plated pauldrons.
  L(hx-6,hy,hx-9,hy-5,INK,3);L(hx+6,hy,hx+9,hy-5,INK,3);L(hx-6,hy,hx-8,hy-4,edge);L(hx+6,hy,hx+8,hy-4,edge);
  for(const sign of [-1,1]){
   const ax=cx+sign*width,handY=24+(sign===1?(strike?5:wind?-4:k):other);
   P([[ax-5,18],[ax,15],[ax+5,18],[ax+5,22],[ax,25],[ax-5,22]],INK);P([[ax-4,18],[ax,16],[ax+4,18],[ax+3,22],[ax,23],[ax-3,22]],steel);
   L(ax-2,18,ax+2,18,edge,2);L(ax,21,ax+sign*2,handY,INK,7);L(ax,21,ax+sign*2,handY,black,5);R(ax+sign*2-2,handY-2,5,5,steel);R(ax+sign*2-1,handY-1,3,1,edge);
  }
  // Tarnished curse shield carried on left arm; rear shows straps, front
  // bears the green sigil. Profile shows the shield edge and grip.
  const sh=side?cx-9:10,sY=wind?22:24+other;
  P([[sh-7,sY-2],[sh+6,sY-2],[sh+7,sY+10],[sh,sY+16],[sh-7,sY+10]],INK);
  P([[sh-5,sY],[sh+4,sY],[sh+5,sY+9],[sh,sY+13],[sh-5,sY+9]],steel);
  P([[sh-3,sY+2],[sh+3,sY+2],[sh+3,sY+8],[sh,sY+11],[sh-3,sY+8]],black);
  if(back){L(sh-3,sY+4,sh+3,sY+9,edge,2);L(sh+3,sY+4,sh-3,sY+9,edge,1);}
  else{diamond(sh,sY+6,3,curse);L(sh,sY+3,sh,sY+9,edge);}
  // Cursed sword, readable diagonal windup and horizontal cut.
  const gx=side?36:stage===1?29:37,gy=stage===0?17:stage===1?26:stage===2?29:stage===3?25:23;
  const tx=side?(stage===1?47:stage===2?46:37):stage===1?24:stage===2?43:39,ty=back?2:stage===1?21:stage===2?44:stage===3?8:3;
  L(gx,gy,tx,ty,INK,6);L(gx,gy,tx,ty,steel,4);L(gx+1,gy,tx+1,ty,edge,1);L(gx,gy,tx,ty,curse,1);
  const a=Math.atan2(ty-gy,tx-gx),nx=-Math.sin(a),ny=Math.cos(a);
  L(gx-4*nx,gy-4*ny,gx+4*nx,gy+4*ny,edge,3);diamond(gx,gy,2,curse);L(gx,gy,gx-Math.cos(a)*7,gy-Math.sin(a)*7,"#655566",3);
 }else{
  // Witch: adult pale face under wide pointed hat, long dark hair, layered
  // plum robes, crescent jewelry and a crooked ritual wand with green flame.
  const robe="#463345",dark="#29283b",rim="#876d8a",skin="#d8b7a3",skinH="#f1d4b8",hair="#49362f",hairH="#a7795b",magic="#9dcfaf";
  const wave=k*2;
  P([[cx-10,17],[cx+10,17],[cx+15,30],[cx+16,42-wave],[cx+6,45],[cx,40],[cx-9,46+other],[cx-18,40]],INK);
  P([[cx-9,19],[cx+9,19],[cx+13,30],[cx+14,41-wave],[cx+6,43],[cx,38],[cx-9,44+other],[cx-16,39]],robe);
  L(cx-9,22,cx-14,40,rim,2);L(cx+9,22,cx+12,40-wave,rim,2);L(cx-3,29,cx-5,43+other,dark,2);L(cx+5,28,cx+7,41,dark,2);
  const boots=side?[[cx-6-k*2,37+k],[cx+1+other*2,37+other]]:[[18,37+k],[26,37+other]];
  for(const [x,y] of boots){R(x-1,y,7,7,INK);R(x,y+1,5,4,"#55424a");R(x,y+5,7,2,dark);R(x+1,y+4,4,1,rim);}
  P([[cx-12,18],[cx-8,16],[cx+8,16],[cx+12,18],[cx+9,27],[cx+6,30],[cx+10,34],[cx-10,34],[cx-6,29],[cx-9,26]],INK);
  P([[cx-10,19],[cx-7,18],[cx+7,18],[cx+10,19],[cx+8,26],[cx+5,29],[cx+8,32],[cx-8,32],[cx-5,29],[cx-8,26]],dark);
  if(back){L(cx,19,cx,30,rim,2);for(let j=0;j<3;j++)R(cx-2,20+j*3,4,1,magic);}
  else{L(cx-8,19,cx,25,rim,2);L(cx+8,19,cx,25,rim,2);diamond(cx+(side?4:0),24,3,"#b8aa9f");diamond(cx+(side?4:0),24,1,magic);}
  R(cx-6,29,12,3,"#614b55");R(cx-2,29,4,3,GOLD);R(cx,30,1,1,magic);
  const hx=side?cx+3:cx,hy=8;
  P([[hx-9,hy+1],[hx-6,hy-3],[hx+5,hy-3],[hx+9,hy+2],[hx+8,hy+11],[hx+5,hy+14],[hx-7,hy+14]],INK);
  P([[hx-7,hy+1],[hx-4,hy-1],[hx+4,hy-1],[hx+7,hy+2],[hx+6,hy+9],[hx+4,hy+12],[hx-6,hy+12]],hair);
  if(back){L(hx-3,hy+2,hx-6,hy+15,hairH,2);L(hx+3,hy+2,hx+6,hy+16,hairH,2);}
  else if(side){P([[hx-1,hy+1],[hx+5,hy+1],[hx+7,hy+4],[hx+9,hy+6],[hx+7,hy+7],[hx+6,hy+10],[hx+2,hy+11]],"#ad8073");P([[hx+1,hy+2],[hx+5,hy+2],[hx+6,hy+5],[hx+8,hy+6],[hx+6,hy+7],[hx+5,hy+9],[hx+2,hy+9]],skin);R(hx+3,hy+4,4,1,"#49343e");R(hx+4,hy+5,3,1,"#e0e5c7");R(hx+6,hy+5,1,1,"#486759");R(hx+5,hy+8,3,1,"#965563");R(hx+1,hy+2,4,1,skinH);}
  else{P([[hx-6,hy+1],[hx+6,hy+1],[hx+7,hy+6],[hx+4,hy+10],[hx,hy+12],[hx-4,hy+10],[hx-7,hy+6]],skin);R(hx-4,hy+2,8,1,skinH);R(hx-5,hy+4,4,1,"#53363b");R(hx+1,hy+4,4,1,"#53363b");R(hx-4,hy+5,2,1,"#dbe8c7");R(hx+2,hy+5,2,1,"#dbe8c7");R(hx-3,hy+5,1,1,"#486759");R(hx+2,hy+5,1,1,"#486759");R(hx-2,hy+9,4,1,"#965563");}
  // Long textured side locks keep the silhouette female even on rear view.
  P([[hx-8,hy+2],[hx-5,hy],[hx-3,hy+6],[hx-6,hy+12],[hx-4,hy+19],[hx-8,hy+20],[hx-10,hy+11]],hair);
  L(hx-7,hy+5,hx-7,hy+16,hairH,1);if(!side){P([[hx+6,hy],[hx+9,hy+4],[hx+8,hy+13],[hx+10,hy+18],[hx+6,hy+20],[hx+4,hy+12]],hair);L(hx+7,hy+5,hx+7,hy+16,hairH);}
  // Crooked traveler's witch hat, asymmetric brim, band and moonstone.
  P([[hx-16,hy+1],[hx-9,hy-4],[hx-5,hy-5],[hx-3,hy-9],[hx+4,hy-7],[hx+10,hy-3],[hx+15,hy+1],[hx+12,hy+3],[hx-12,hy+3]],INK);
  P([[hx-12,hy+1],[hx-7,hy-3],[hx-4,hy-4],[hx-2,hy-7],[hx+3,hy-6],[hx+8,hy-2],[hx+12,hy+1],[hx+10,hy+2],[hx-10,hy+2]],robe);
  L(hx-5,hy-4,hx+3,hy-5,rim,2);L(hx-9,hy,hx+9,hy,"#816577",2);diamond(hx+(side?5:0),hy-1,2,GOLD);
  // One crooked wand and left casting hand. Hand, flame size and wand
  // trajectory change across wind-up, release, secondary pose, recovery.
  const gy=25+(wind?-5:stage===1?-8:stage===2?4:recover?2:k),gx=side?36:34,otherX=side?16:11,otherY=23+other+(strike?-4:0);
  L(cx+7,20,gx,gy,INK,6);L(cx+7,20,gx,gy,robe,4);R(gx-2,gy-1,5,4,rim);R(gx-1,gy+2,4,3,skin);
  L(cx-7,20,otherX,otherY,INK,6);L(cx-7,20,otherX,otherY,robe,4);R(otherX-1,otherY+1,4,4,skin);
  const wx=side?39:stage===2?39:37,wy=wind?5:stage===1?10:stage===2?20:8;
  L(wx-4,44,wx,wy+8,INK,4);L(wx-3,43,wx,wy+8,"#a78969",2);L(gx,gy+3,wx,wy+8,INK,3);L(gx,gy+3,wx,wy+8,"#a78969",2);L(wx,wy+8,wx+4,wy+2,"#7f6657",2);L(wx+4,wy+2,wx,wy-2,"#a78969",2);
  diamond(wx+3,wy+2,stage>=0?5:3,INK);diamond(wx+3,wy+2,stage>=0?4:2,magic);if(stage>=0){diamond(wx+3,wy+2,2,"#e5f5c0");R(wx-3,wy,2,2,magic);R(wx+8,wy+4,2,2,magic);}
 }
}
// Test1-only original pixel interpretations of three friends. Four
// independent cardinal poses, six locomotion frames, four attack stages.
function friendHeroModel(r,poly,l,kind,dir,frame,stage){
 const side=dir===1||dir===3,back=dir===2,k=steps[frame],other=steps[(frame+3)%6],
  wind=stage===0,release=stage===1||stage===2,recover=stage===3,bob=(frame===2||frame===5)?1:0,
  ink="#181923",skin=kind===8?"#deb89f":kind===9?"#d5a78c":"#d8ae8d",skinL=kind===8?"#f2d2b7":"#efc7a6",skinD=kind===8?"#ae8978":"#a17663",hair=kind===7?"#2d292b":"#4d352e",hairL=kind===7?"#615047":"#8d5c42";
 const R=(x,y,w,h,col)=>r(x,y+bob,w,h,col),P=(ps,col)=>poly(ps.map(([x,y])=>[x,y+bob]),col),L=(x,y,xx,yy,col,w)=>l(x,y+bob,xx,yy+bob,col,w);
 const diamond=(x,y,n,col)=>P([[x,y-n],[x+n,y],[x,y+n],[x-n,y]],col);
 // All three share ordinary human proportions and separate facial features;
 // only the animal-like Leinaid crouches on exactly four articulated limbs.
 function humanHead(hx,hy,shout=false){
  const beard=kind===7,fringe=kind===8;
  P([[hx-9,hy+1],[hx-6,hy-3],[hx+5,hy-3],[hx+9,hy+1],[hx+9,hy+8],[hx+6,hy+12],[hx-5,hy+12],[hx-9,hy+8]],ink);
  P([[hx-7,hy+2],[hx-4,hy-1],[hx+4,hy-1],[hx+7,hy+2],[hx+7,hy+8],[hx+4,hy+10],[hx-4,hy+10],[hx-7,hy+7]],back?hair:skinD);
  if(back){
   R(hx-6,hy,12,8,hair);L(hx-5,hy+1,hx+3,hy+2,hairL,1);L(hx-4,hy+3,hx+4,hy+4,hairL);
   R(hx-4,hy+8,8,2,skinD);
  }else if(side){
   P([[hx-1,hy+1],[hx+5,hy+1],[hx+7,hy+5],[hx+10,hy+6],[hx+7,hy+7],[hx+7,hy+9],[hx+4,hy+11],[hx-1,hy+9]],skin);
   R(hx+1,hy+2,4,2,skinL);R(hx+4,hy+4,4,1,"#513a35");R(hx+5,hy+5,3,1,"#eee0cc");R(hx+6,hy+5,1,1,"#342b30");R(hx+6,hy+6,2,1,skinL);
   R(hx-3,hy+5,2,3,skinD);R(hx-2,hy+5,1,2,skinL);
   if(beard){P([[hx-2,hy+7],[hx+3,hy+8],[hx+6,hy+7],[hx+8,hy+9],[hx+5,hy+12],[hx+1,hy+11],[hx-2,hy+9]],hair);R(hx+5,hy+8,3,1,"#74544c");R(hx+4,hy+9,2,1,skinL);}
   else if(shout){P([[hx+4,hy+7],[hx+8,hy+7],[hx+9,hy+10],[hx+5,hy+11],[hx+3,hy+9]],"#49272e");R(hx+5,hy+7,3,1,"#f1e0cc");R(hx+5,hy+10,2,1,"#c17e76");}
   else{R(hx+4,hy+8,4,1,"#9f625d");R(hx+4,hy+9,3,1,"#e5c4a4");}
  }else{
   P(kind===8?[[hx-6,hy+2],[hx+6,hy+2],[hx+6,hy+6],[hx+4,hy+10],[hx,hy+12],[hx-4,hy+10],[hx-6,hy+7]]:[[hx-6,hy+2],[hx+6,hy+2],[hx+7,hy+6],[hx+5,hy+9],[hx+2,hy+11],[hx-3,hy+10],[hx-7,hy+7]],skin);
   R(hx-4,hy+2,8,2,skinL);
   R(hx-6,hy+4,5,1,beard?"#3a2b29":"#765047");R(hx+1,hy+4,5,1,beard?"#3a2b29":"#765047");
   R(hx-5,hy+5,4,1,"#e9dfc9");R(hx+1,hy+5,4,1,"#e9dfc9");R(hx-3,hy+5,1,1,"#383039");R(hx+2,hy+5,1,1,"#383039");
   R(hx-1,hy+6,2,2,skinD);R(hx,hy+6,1,1,skinL);
   if(beard){P([[hx-6,hy+7],[hx-2,hy+9],[hx+2,hy+9],[hx+6,hy+7],[hx+5,hy+11],[hx,hy+13],[hx-4,hy+11]],hair);R(hx-3,hy+8,6,1,hair);R(hx-2,hy+9,4,1,"#b47965");R(hx-1,hy+11,3,1,hairL);}
   else if(shout){P([[hx-4,hy+8],[hx+4,hy+8],[hx+5,hy+10],[hx+2,hy+13],[hx-2,hy+13],[hx-5,hy+10]],"#51292e");R(hx-3,hy+8,6,1,"#f7e0ca");R(hx-2,hy+11,4,1,"#c77d75");}
   else if(kind===9){R(hx-5,hy+8,10,2,"#9a5c5b");R(hx-4,hy+8,8,1,"#f3ded0");R(hx-3,hy+10,6,1,skinL);R(hx-6,hy+7,2,1,"#c48779");R(hx+4,hy+7,2,1,"#c48779");}
   else{R(hx-2,hy+9,4,1,"#ac6b65");R(hx-1,hy+10,3,1,skinL);}
  }
  // Individually styled hair: cropped dark, swooped fringe, short brown.
  if(fringe){
   P([[hx-9,hy],[hx-8,hy-4],[hx-4,hy-6],[hx+4,hy-5],[hx+9,hy-2],[hx+10,hy+2],[hx+4,hy+4],[hx,hy+1],[hx-5,hy+3],[hx-8,hy+5]],hair);
   L(hx-6,hy-3,hx+3,hy-4,hairL,2);L(hx+2,hy-3,hx+7,hy,hairL,1);L(hx-5,hy,hx+2,hy-2,"#a36d50",1);if(back)L(hx-4,hy,hx+1,hy+5,hairL);
  }else{
   const ht=kind===7?-3:-4;
   P([[hx-8,hy+2],[hx-8,hy-1],[hx-5,hy+ht],[hx+4,hy+ht],[hx+8,hy-1],[hx+8,hy+2],[hx+4,hy+1],[hx-4,hy+1]],hair);
   R(hx-5,hy+ht,9,1,hairL);R(hx-7,hy+1,2,3,hair);if(!side)R(hx+5,hy+1,2,3,hair);
   if(kind===9){L(hx-4,hy-2,hx+2,hy-3,hairL);L(hx+2,hy-3,hx+5,hy-1,hairL);}
  }
 }
 if(kind===8){
  // Dark-fantasy arachnid hybrid: human head retained from the photo,
  // but a connected thorax, bulbous segmented abdomen and exactly four
  // long jointed chitin limbs replace the human tracksuit and shoes.
  const shell="#353344",edge="#8a748c",dark="#232430",facet="#51475d",vein="#a493ac",cx=side?24:24,
   headX=side?35:24,headY=back?10:side?11:13,step=steps[frame],alt=steps[(frame+3)%6];
  // Front and rear pairs use alternating opposing gaits. Pointed,
  // triangulated joints instead of human fingers or straight legs.
  const limbs=side?
   [[15,25,5-step*1.5,23,2-step,38,0],[20,28,10+alt*1.7,34,5+alt*1.9,45,1],
    [28,25,38+alt*1.5,23,46+alt*.5,36,2],[31,28,40-step*1.6,34,45-step,44,3]]:
   [[17,25,6-step,20,2-step,35,0],[30,25,42+alt,20,46+alt,35,1],
    [18,28,10+alt,34,4+alt,45,2],[29,28,38-step,35,44-step,45,3]];
  for(const [x,y,jx,jy,fx,fy,index] of limbs){
   const fore=index>=2,hit=release&&fore,footX=Math.max(2,Math.min(46,fx+(side&&hit?2:0))),footY=fy-(hit?(stage===1?4:8):wind&&fore?3:0),kneeY=jy-(hit?(stage===1?4:7):0),near=index%2===1;
   L(x,y,jx,kneeY,ink,7);L(jx,kneeY,footX,footY,ink,5);
   L(x,y,jx,kneeY,near?facet:shell,4);L(jx,kneeY,footX,footY,near?shell:dark,3);
   L(x+1,y,jx+1,kneeY,near?edge:"#65586f",1);L(jx+1,kneeY,footX+1,footY,near?edge:"#514859",1);
   diamond(jx,kneeY,2,near?edge:facet);
   // Hooked feet point out from the body, read as claws even at game scale.
   const sign=side?(index<2?-1:1):(index%2?-1:1);
   L(footX,footY,footX+sign*3,footY+2,"#b2a1ad",1);
  }
  // Large oval abdomen with angled chitin plates, small separate thorax,
  // narrow waist between them. No human torso/athletic jacket.
  if(side){
   P([[3,20],[7,13],[15,11],[23,15],[29,21],[25,28],[20,32],[9,30],[3,25]],ink);
   P([[5,20],[9,15],[15,13],[22,17],[26,22],[23,27],[19,30],[10,28],[5,24]],shell);
   P([[8,17],[15,14],[22,18],[22,22],[15,24],[7,22]],facet);
   L(9,17,14,15,edge,2);L(10,15,10,27,dark,2);L(17,15,18,28,dark,2);L(18,16,19,24,"#a18c9f");
   diamond(13,20,3,"#806f94");diamond(13,20,1,"#d1b7c8");R(7,25,4,1,vein);
   // Waist and thorax are visibly separate segments.
   R(23,23,6,6,ink);P([[25,19],[32,19],[36,24],[34,30],[27,33],[23,27]],ink);
   P([[27,21],[31,21],[34,24],[32,29],[27,31],[25,26]],facet);L(27,22,32,23,vein);L(30,26,29,30,dark,2);
  }else if(back){
   // Rear-facing: human hair is ahead of the much larger abdominal shell.
   P([[11,18],[19,14],[30,14],[37,20],[39,28],[35,36],[25,40],[14,36],[9,28]],ink);
   P([[13,19],[20,16],[29,16],[35,21],[37,28],[33,34],[25,38],[15,34],[11,28]],shell);
   P([[15,20],[24,17],[33,21],[35,28],[25,33],[15,28]],facet);L(19,18,18,32,dark,2);L(28,18,29,35,dark,2);L(24,18,24,35,edge);
   diamond(24,25,5,"#766387");diamond(24,25,2,"#bba8c1");R(15,28,4,2,edge);R(30,28,4,2,edge);
  }else{
   // Abdomen rises behind the head; thorax below has four visible hip sockets.
   P([[10,13],[16,8],[30,8],[38,14],[39,25],[34,32],[24,35],[13,31],[9,24]],ink);
   P([[12,14],[17,10],[29,10],[36,15],[37,24],[32,30],[24,33],[14,29],[11,23]],shell);
   L(13,14,17,11,edge,2);L(35,15,30,11,edge,2);L(13,24,17,29,facet,2);L(34,24,30,29,facet,2);
   P([[17,24],[24,22],[31,24],[34,29],[30,35],[24,37],[17,34],[14,29]],ink);
   P([[18,25],[24,24],[30,25],[32,29],[29,33],[24,35],[18,33],[16,29]],facet);
   diamond(24,30,4,"#897195");diamond(24,30,2,"#c2afc7");R(16,26,3,2,edge);R(30,26,3,2,edge);
  }
  // Human neck/face and hairstyle remain exactly the recognizable portrait.
  R(headX-3,headY+11,6,4,skinD);humanHead(headX,headY-(release?(stage===1?1:2):0),false);
  if(release){for(const xx of [side?43:6,side?38:40]){L(xx-2,34,xx-5,37,vein,1);L(xx+1,35,xx-2,39,"#d7c9c4",1);}}
  // Only the web-specific event uses this stage: raised abdomen and pale
  // paired spinnerets at the rear (not the human mouth or front claws).
  if(stage===4){
   const wx=side?6:24,wy=side?22:back?35:10;
   diamond(wx,wy,4,"#423747");diamond(wx,wy,3,"#a897b5");
   if(side){R(wx-4,wy-1,4,2,"#eee4d8");L(wx-3,wy,1,wy-3,"#e8ddd7");L(wx-3,wy+1,1,wy+4,"#c9bbc9");}
   else{R(wx-3,wy-1,6,2,"#eee4d8");const sign=back?1:-1;L(wx-2,wy,wx-5,wy+sign*5,"#dbd0d5");L(wx+2,wy,wx+5,wy+sign*5,"#dbd0d5");}
   diamond(wx,wy,1,"#fff4df");
  }
 }else{
  const cx=side?25:24,ash=kind===7,shirt=ash?"#393449":"#637581",shirtD=ash?"#242332":"#394850",edge=ash?"#9c8baf":"#a6ac9c",pants=ash?"#35323e":"#4d443e",trim=ash?"#b59a6b":"#b99b6f";
  // A sorcerer's long rune-embroidered mantle or a mounted wandering
  // bard's travel cloak. Both use open heads, not masks or hoods.
  const cloak=ash?"#30273e":"#435b65",cloakL=ash?"#675175":"#718b8e";
  P([[cx-12,16],[cx+11,16],[cx+16,29],[side?cx+7:39,43-other],[cx+3,39],[cx-8,46+k],[side?6:9,40]],ink);
  P([[cx-11,18],[cx+10,18],[cx+14,29],[side?cx+6:37,41-other],[cx+3,37],[cx-8,44+k],[side?8:11,39]],cloak);
  L(cx-10,20,side?9:13,40+k,cloakL,2);L(cx+10,20,side?cx+5:36,39-other,cloakL);L(cx-2,24,cx-3,40,"#242632",2);
  if(back){L(cx-10,19,cx+10,19,trim,2);L(cx,20,cx,41,trim,1);for(let j=0;j<3;j++){diamond(cx,26+j*5,2,ash?"#9788cc":"#bda57c");}}
  const legs=side?[[18-k*2,32+k],[27+other*2,32+other]]:[[17,32+k],[27,32+other]];
  for(const [x,y] of legs){
   P([[x-1,y],[x+5,y],[x+6,y+9],[x+8,y+12],[x-3,y+12],[x-2,y+7]],ink);
   R(x,y,5,9,pants);R(x+1,y+1,3,5,shirtD);R(x-1,y+9,7,3,"#292730");R(x-1,y+10,8,1,trim);R(x+1,y+5,4,1,edge);
  }
  const hw=side?10:14;
  P([[cx-hw,20],[cx-hw+4,16],[cx+hw-3,16],[cx+hw,20],[cx+hw-2,32],[cx-hw+2,32]],ink);
  P([[cx-hw+1,21],[cx-hw+5,18],[cx+hw-4,18],[cx+hw-1,21],[cx+hw-3,31],[cx-hw+3,31]],shirt);
  if(ash){
   // Golden geometric embroidery on open-collar violet mage's vest.
   L(cx-8,19,cx-6,31,trim,2);L(cx+8,19,cx+6,31,trim,2);
   if(!back){L(cx-5,18,cx,23,edge,2);L(cx+5,18,cx,23,edge,2);diamond(cx+(side?2:0),25,4,"#8d77ba");diamond(cx+(side?2:0),25,2,"#d2c8f2");}
   else{diamond(cx,24,5,"#766490");diamond(cx,24,2,"#b8a8de");}
   for(let j=0;j<3;j++){R(cx-6+j*5,28,2,2,trim);}
   R(cx-9,31,18,3,"#2b2535");R(cx-3,30,6,4,trim);R(cx-1,31,2,2,"#b5b4db");
   // Split robe panel below belt; sigils remain legible on all views.
   P([[cx-7,33],[cx+6,33],[cx+4,43-other],[cx,40],[cx-5,44+k]],ash?"#43344f":"#423842");L(cx-5,34,cx-4,41+k,trim);L(cx+5,34,cx+3,41-other,trim);diamond(cx,37,2,"#a9a0d4");
  }else{
   // Woven blue-green tunic with engraved leather belts, travel satchel,
   // red scarf and cloak clasp: medieval wanderer / echo bard.
   P([[cx-10,19],[cx+9,19],[cx+11,25],[cx+6,30],[cx-7,30]],"#6c5347");
   P([[cx-8,20],[cx+7,20],[cx+8,24],[cx+4,27],[cx-5,27]],"#8b745a");
   for(let j=0;j<3;j++)L(cx-7,21+j*3,cx+7,21+j*3,"#554843",1);
   if(back){L(cx-8,18,cx+7,30,"#3d3332",3);L(cx-7,19,cx+8,30,trim,1);}
   else{L(cx+7,18,cx-7,30,"#3c3131",3);L(cx+6,19,cx-6,30,trim,1);R(cx-4,25,4,4,GOLD);R(cx-3,26,2,2,"#605244");}
   P([[cx-8,17],[cx+7,17],[cx+5,21],[cx,20],[cx-6,22]],"#795258");L(cx-6,18,cx+6,18,"#b77d75",1);
   R(cx-9,30,18,3,"#523a32");R(cx-3,30,6,4,trim);R(cx-1,31,2,2,"#55483d");
   const bag=side?cx-9:cx+7;
   P([[bag-3,28],[bag+5,28],[bag+5,36],[bag-3,36]],ink);R(bag-2,29,6,6,"#94775b");R(bag-2,29,6,2,"#b29b76");R(bag,31,2,2,"#6b5543");
  }
  // Neck and distinct photo-matched face.
  R(cx-3,15,6,5,skinD);humanHead(side?cx+1:cx,5-(wind?1:0),kind===9&&release);
  for(const sign of [-1,1]){
   const ax=cx+sign*(hw-2),raised=ash?(wind?19:release?(stage===1?24:24+sign*3):recover?27:23+sign*k):(release?(stage===1?21:21+sign*2):wind?18:recover?26:24+sign*k),
    handX=side?(sign===1?35+(release?5:0):16+(release?3:0)):cx+sign*(ash&&release?17:16),handY=raised;
   L(ax,20,handX,handY,ink,7);L(ax,20,handX,handY,shirtD,5);L(ax,20,handX,handY,shirt,3);
   R(ax-2,19,4,3,ash?cloakL:"#9a8064");
   R(handX-2,handY-1,5,3,ash?trim:"#745842");R(handX-1,handY,3,1,ash?"#d1c5e0":"#bfa37a");
   R(handX-1,handY+2,4,4,skin);R(handX,handY+2,2,1,skinL);
   if(ash&&stage>=0){const xx=handX+(side?2:sign*2),yy=handY+4;diamond(xx,yy,release?(stage===1?5:4):wind?3:2,"#4f547f");diamond(xx,yy,release?(stage===1?4:3):2,sign===1?"#a4cbf3":"#b9a2f0");diamond(xx,yy,1,"#eef5ff");}
  }
  // The scream is not a weapon held in the hand; it comes from the mouth.
  if(kind===9&&release){const hx=side?cx+12:cx,hy=16;for(let j=0;j<3;j++){const z=3+j*3;L(hx+(side?z:-z),hy-2-j,hx+(side?z+2:z),hy+2+j,"#8fbac9",1);}}
 }
}
function directionalHero(kind,dir,frame,stage){
 if(kind===8&&window.ArchanitArt){const form=state==="play"&&hero===8?(window.Archanit?.stage(p)||0):0;const real=window.ArchanitArt.sprite(form,dir,frame,stage);if(real)return real;}
 if(window.HeroArtV2){const model=window.HeroArtV2.sprite(kind,dir,frame,stage);if(model)return model;}
 return artAsset("hero:"+kind+":"+dir+":"+frame+":"+stage,48,({r:pr,poly:pp,l:pl})=>{
  const t=heroThemes[kind],side=dir===1||dir===3,back=dir===2,step=steps[frame],other=steps[(frame+3)%6],bob=frame===2||frame===5?1:0,strike=stage===1||stage===2;
  const r=(x,y,w,h,col)=>pr(dir===3?48-x-w:x,y,w,h,col);
  const poly=(pts,col)=>pp(dir===3?pts.map(([x,y])=>[48-x,y]):pts,col);
  const l=(x,y,tx,ty,col,w)=>pl(dir===3?47-x:x,y,dir===3?47-tx:tx,ty,col,w);
  const addY=(x,y,w,h,col)=>r(x,y+bob,w,h,col);
  if(kind===2){huntressModel(r,poly,l,dir,frame,stage);return;}
  if(kind>=7&&kind<=9){friendHeroModel(r,poly,l,kind,dir,frame,stage);return;}
  if(kind>=4){trialHeroModel(r,poly,l,kind,dir,frame,stage);return;}
  // Capes and shoulder silhouette are drawn before legs and armor.
  if(kind!==0){
   const tail=side?8+step:11;
   poly([[14,16],[32,16],[side?29:39,37],[side?10:35,43-other],[24,40],[tail,45+step],[6,37]],INK);
   poly([[15,18],[31,17],[side?27:37,36],[side?11:34,41-other],[24,38],[tail,43+step],[8,36]],t.cape);
   l(16,19,tail,41+step,t.edge,1);l(25,21,24,39,t.shadow,2);l(32,22,33,38-other,t.dark,2);
   if(kind===3){poly([[9,18],[14,12],[23,19],[32,12],[39,18],[34,23],[24,21],[14,23]],INK);l(11,17,17,18,t.edge,2);l(32,18,37,17,t.edge,2);}
  }
  // Individually stepped armored boots and knee guards.
  const left=side?16-step*2:14, right=side?24+step*2:26;
  for(const [x,y,shade] of [[left,33+step,t.dark],[right,32+other,t.mid]]){
   r(x-1,y-1,9,13,INK);r(x,y,7,10,shade);r(x+1,y+1,5,4,kind===0?"#766354":t.light);r(x+1,y+7,6,3,kind===0?"#443a35":t.shadow);r(x-1,y+10,10,2,INK);r(x,y+9,7,2,t.trim);r(x+2,y+4,4,1,t.edge);
  }
  // Body facets; asymmetrical profile, broad shoulders for barbarian.
  const bx=side?14:12,bw=side?19:24;
  poly([[bx-4,17+bob],[bx+4,15+bob],[bx+bw-4,15+bob],[bx+bw+4,19+bob],[bx+bw,34],[bx,34]],INK);
  poly([[bx-1,18+bob],[bx+4,17+bob],[bx+bw-4,17+bob],[bx+bw+1,20+bob],[bx+bw-1,32],[bx+1,32]],t.dark);
  poly([[bx+3,19],[bx+bw-4,19],[bx+bw-3,26],[bx+bw-7,29],[bx+5,27]],t.mid);
  if(kind===0){
   // Bare engraved leather chest, scale pauldrons and a shoulder fur pelt.
   poly([[bx+4,19],[bx+bw-6,19],[bx+bw-5,25],[bx+6,29]],t.skinShadow);l(bx+5,20,bx+bw-6,21,t.skin,2);
   l(bx+3,17,bx+bw-6,31,"#54352e",4);l(bx+4,17,bx+bw-5,31,"#976740",1);
   for(let j=0;j<5;j++){r(bx-3+j*2,17+j%2,3,3,j%2?"#bba181":"#857361");r(bx+bw-7+j*2,17+(j+1)%2,3,3,j%2?"#8e7962":"#ab9274");}
   r(bx+4,28,bw-8,2,"#39272a");
  }else if(kind===1){
   poly([[bx+5,19],[bx+bw-6,19],[bx+bw-4,27],[bx+7,31]],t.mid);
   l(bx+5,19,bx+7,34,GOLD,1);l(bx+bw-5,19,bx+bw-7,34,BRASS,1);
   poly([[24,21],[28,25],[24,29],[20,25]],BRASS);poly([[24,22],[27,25],[24,28],[22,25]],"#83bfb5");r(24,24,1,2,"#e2ffd8");
   for(let j=0;j<3;j++){r(18+j*5,31,2,1,GOLD);}
  }else if(kind===2){
   for(let j=0;j<3;j++){l(bx+3,21+j*3,bx+bw-3,23+j*3,t.light,1);r(bx+4+j*4,24+j*2,2,1,t.shadow);}
   l(bx+2,18,bx+bw-4,31,"#6d5038",3);l(bx+3,18,bx+bw-3,31,GOLD,1);
   r(bx+4,19,2,2,BRASS);r(bx+bw-6,20,2,2,BRASS);
  }else{
   poly([[bx+3,19],[24,23],[bx+bw-3,19],[bx+bw-5,31],[bx+5,31]],"#35273d");
   l(bx+4,19,24,24,t.edge,2);l(bx+bw-4,19,24,24,t.edge,2);
   r(23,24,2,6,GOLD);r(22,25,4,1,GOLD);r(24,26,1,1,"#e86b87");
  }
  r(bx+1,31,bw-2,4,INK);r(bx+1,31,bw-2,2,"#644933");r(22,30,5,5,BRASS);r(23,31,3,3,t.shadow);r(24,31,1,2,GOLD);
  // Quiver and ritual harnesses are visible from the back and profiles.
  if(kind===2&&(back||side)){r(side?9:13,12,6,21,INK);r(side?10:14,13,4,18,"#5a3f32");for(let j=0;j<3;j++){l((side?10:14)+j,10+j%2,(side?7:11)+j,4+j*2,"#d4ba86");r((side?7:11)+j,4+j*2,2,2,"#a6ab9a");}}
  // Head: front and back are genuine separate designs, profile has a single eye/nose.
  const hx=side?19:15,hw=side?17:18,hy=5+bob;
  if(kind===0){
   poly([[hx-4,hy+4],[hx,hy],[hx+hw-3,hy],[hx+hw+3,hy+5],[hx+hw,hy+16],[hx+2,hy+16]],INK);
   poly([[hx-2,hy+4],[hx+2,hy+1],[hx+hw-3,hy+1],[hx+hw+1,hy+6],[hx+hw-1,hy+14],[hx+1,hy+14]],back?t.hair:t.skinShadow);
   if(!back){r(hx+4,hy+5,hw-6,8,t.skin);r(hx+5,hy+5,hw-9,2,"#edd0a3");r(hx+3,hy+5,3,4,t.hair);r(hx+hw-4,hy+5,3,4,t.hair);
    if(side){r(hx+hw-1,hy+8,3,3,t.skin);r(hx+hw-5,hy+6,3,2,t.eye);}else{r(hx+4,hy+7,4,2,"#58382c");r(hx+hw-7,hy+7,4,2,"#58382c");r(hx+5,hy+8,2,1,t.eye);r(hx+hw-6,hy+8,2,1,t.eye);}
    poly([[hx+2,hy+10],[hx+hw-1,hy+10],[hx+hw-3,hy+16],[hx+hw/2,hy+19],[hx+3,hy+16]],t.hair);l(hx+hw/2,hy+12,hx+hw/2,hy+17,"#9f653d",2);r(hx+hw/2-1,hy+16,3,2,GOLD);
   }else{for(let j=0;j<4;j++)l(hx+3+j*4,hy+2,hx+3+j*4,hy+11,j%2?"#8d5035":"#a96d45");}
  }else{
   poly([[hx-5,hy+7],[hx-3,hy+2],[hx+3,hy-2],[hx+hw-3,hy-2],[hx+hw+3,hy+3],[hx+hw+4,hy+11],[hx+hw,hy+15],[hx,hy+15]],INK);
   poly([[hx-3,hy+7],[hx-1,hy+3],[hx+4,hy],[hx+hw-4,hy],[hx+hw+2,hy+5],[hx+hw+2,hy+10],[hx+hw-2,hy+14],[hx+1,hy+13]],kind===3?t.hair:t.mid);
   l(hx+4,hy,hx+hw-4,hy,t.light,2);l(hx-1,hy+4,hx+1,hy+12,t.shadow,2);
   if(back){l(hx+5,hy+3,hx+5,hy+12,t.light);l(hx+hw-5,hy+2,hx+hw-5,hy+12,t.shadow);r(hx+hw/2,hy+11,2,3,t.trim);}
   else{
    const fx=side?hx+8:hx+3,fw=side?11:hw-5;
    poly([[fx,hy+4],[fx+fw-2,hy+4],[fx+fw,hy+9],[fx+fw-2,hy+14],[fx+2,hy+14],[fx,hy+10]],kind===1?"#211c2b":t.skinShadow);
    if(kind!==1){r(fx+1,hy+6,fw-2,7,t.skin);r(fx+2,hy+6,fw-3,2,kind===2?"#f6d4a0":"#eee5d4");}
    if(side){r(fx+fw-4,hy+7,3,2,t.eye);r(fx+fw-3,hy+7,1,1,"#fff1c8");}
    else{r(fx+2,hy+7,3,2,t.eye);r(fx+fw-5,hy+7,3,2,t.eye);r(fx+3,hy+7,1,1,"#fff1c8");r(fx+fw-4,hy+7,1,1,"#fff1c8");}
    if(kind===1){r(fx+fw/2-2,hy+11,4,2,"#8d87a8");r(fx+1,hy+13,fw-1,1,GOLD);}
    if(kind===2){r(fx,hy+11,fw,4,t.dark);l(fx+1,hy+12,fx+fw-1,hy+12,t.light);}
    if(kind===3){r(fx+fw/2-3,hy+12,6,2,"#743248");r(fx+fw/2-3,hy+13,1,2,"#fff0d3");r(fx+fw/2+2,hy+13,1,2,"#fff0d3");}
   }
  }
  // Sculpted cuffs and bracers visible from all four angles.
  const handY=25+bob+(stage===0?-3:strike?2:stage===3?3:step);
  for(const [x,yy] of [[side?12:7,23+other],[side?31:34,handY]]){
   r(x-1,yy-3,8,11,INK);r(x,yy-2,6,7,t.dark);r(x,yy-1,5,3,kind===0?IRON:t.light);r(x+1,yy+1,4,1,GOLD);r(x,yy+5,6,4,t.skinShadow);r(x+1,yy+5,4,2,t.skin);r(x+4,yy+6,1,2,t.shadow);
  }
  // Actual directional weapon poses use distinct windup, strike 1, strike 2 and recovery.
  const wx=side?(kind===0?(stage===0?29:stage===1?34:stage===2?37:35):36):(kind===0?(strike?21+stage*5:36):(strike?24+stage:37));
  const wy=back&&strike?2+stage:stage===0?3:stage===1?(side?15:24):stage===2?(side?18:26):stage===3?12:8;
  drawWeapon(r,l,poly,kind,kind===3?(side?36:32):wx,kind===3?handY:wy,stage,side,back);
 });
}
const bossThemes=[
 ["#625d55","#e2d5b7","#c19a6f"],["#365c71","#b9e8ef","#78d3e2"],["#692d38","#f69a5e","#e44838"],["#424d61","#c3d0d5","#b46b82"],
 ["#624a3d","#d3b58a","#e66457"],["#6d4838","#e2bf86","#c99452"],["#4d386b","#d8c4ed","#ad8de2"]
];
function animatedEnemySprite(type,frame,action){
 if(type>6)return EnemyTypes.get(type)?.sprite?.(frame,action>0)||skeleton(frame);
 return artAsset("mob:"+type+":"+frame+":"+action,48,({r,poly,l})=>{
  const k=steps[frame],b=frame%2,attack=action>0,t=bossThemes[type],metal=t[1],gl=t[2];
  if(type===0){
   // Weathered skeletal anatomy: articulated ribs, jaw, ruined breastplate, chipped scimitar.
   l(16,30,13-k,40,INK,5);l(32,30,35+k,40,INK,5);l(16,30,13-k,40,"#9f9982",3);l(32,30,35+k,40,"#d1c7a8",3);r(10-k,40,7,3,"#d8ceb4");r(32+k,40,8,3,"#d1c7a8");
   l(24,16,24,32,INK,7);l(24,16,24,32,"#b8ad94",3);
   for(let j=0;j<4;j++){poly([[12,17+j*3],[20,19+j*3],[24,18+j*3],[28,19+j*3],[36,17+j*3],[33,21+j*3],[24,21+j*3],[15,21+j*3]],"#aea58d");r(16,18+j*3,5,1,"#e4d7ba");r(27,18+j*3,5,1,"#e4d7ba");}
   poly([[14,28],[23,31],[34,28],[30,35],[18,35]],"#8b8170");r(21,29,6,3,BRASS);
   l(14,17,7,22,INK,6);l(7,22,5,31,INK,4);l(14,17,7,22,"#d5c7aa",3);l(7,22,5,31,"#b8ad95",2);
   l(33,17,37,24,INK,6);l(37,24,attack?44:38,attack?20:31,INK,4);l(33,17,37,24,"#c9bda2",3);l(37,24,attack?44:38,attack?20:31,"#bdb39b",2);
   poly([[12,9],[15,4],[32,4],[36,9],[34,19],[29,23],[19,23],[14,19]],INK);
   poly([[14,9],[18,6],[31,6],[34,10],[32,17],[28,20],[20,20],[16,17]],"#b6ab8e");r(19,6,10,3,"#e6d9bb");r(15,9,3,4,"#d9cdb0");r(19,12,5,5,"#30252a");r(27,12,5,5,"#282129");r(20,13,2,2,"#f26b65");r(29,13,2,2,"#f26b65");r(24,16,3,2,"#68584c");r(20,19+b,10,3,"#d2c4a4");
   for(let j=0;j<4;j++)r(21+j*2,20+b,1,1,"#5a5146");
   l(37,attack?24:29,attack?47:38,attack?13:7,INK,4);l(37,attack?23:28,attack?47:38,attack?12:6,"#8e9ba8",2);l(38,attack?22:27,attack?46:37,attack?13:7,"#d9cbb3",1);r(34,attack?23:28,7,2,BRASS);
  }else if(type===1){
   // Floating hooded wraith with translucent ragged tails and skeletal spectral mask.
   const wave=k*2;
   poly([[13,7],[20,2],[30,3],[37,11],[39,24],[44,34+wave],[32,31],[34,43-wave],[22,36],[16,45+wave],[11,35],[4,39-wave],[9,27],[8,15]],"#203a4c");
   poly([[15,8],[21,4],[29,5],[35,12],[36,23],[41,33+wave],[30,29],[32,40-wave],[22,33],[16,42+wave],[13,33],[7,36-wave],[11,25],[11,15]],"#568697");poly([[18,8],[28,7],[32,13],[32,25],[24,31],[16,28],[14,17]],"#89b8bb");
   poly([[18,10],[29,10],[32,14],[30,22],[24,25],[18,22],[15,15]],"#284352");r(19,15,4,5,"#b6f5eb");r(26,15,4,5,"#d0fff2");r(20,15,1,2,"#ebfff4");r(27,15,1,2,"#f9ffff");r(23,21,3,2,"#82bdbd");l(16,13,15,26,"#b6e0d7");l(31,11,34,25,"#b5dfd9");l(12,26,17,35+wave,"#76acb6");l(27,27,32,35-wave,"#c5e1d4");
   for(let i=0;i<3;i++){const y=24+i*4;r(attack?2+i:7-i,y,6,2,"#84bbc4");r(attack?40-i:35+i,y,6,2,"#92c4c6");}
  }else if(type===2){
   // Furnace demon; volcanic skin, hinged bat wings, hooked horns and long glowing claws.
   const flap=k*2;
   poly([[20,18],[10,10+flap],[1,8+flap],[5,26],[8,22],[12,36],[20,30]],INK);poly([[18,20],[10,12+flap],[3,10+flap],[6,24],[9,20],[13,33],[19,28]],"#712f3e");l(5,13+flap,12,31,"#ab4445",2);l(9,15+flap,16,31,"#c45b50");
   poly([[28,18],[38,10-flap],[47,8-flap],[43,26],[40,22],[36,36],[28,30]],INK);poly([[30,20],[38,12-flap],[45,10-flap],[42,24],[39,20],[35,33],[29,28]],"#742e3b");l(43,14-flap,36,31,"#ad4745",2);l(39,15-flap,32,31,"#c45b50");
   poly([[15,18],[22,15],[33,18],[36,31],[30,36],[18,36],[12,30]],INK);poly([[17,19],[23,17],[31,19],[34,29],[29,34],[19,34],[14,29]],"#98503b");poly([[20,19],[29,19],[31,23],[26,30],[21,30],[17,24]],"#c34d37");poly([[23,20],[28,23],[26,29],[21,28],[20,24]],"#e8733e");r(23,23,3,3,"#ffe3a2");
   l(18,34,13-k,43,INK,7);l(30,34,35+k,43,INK,7);l(18,34,14-k,42,"#a84437",4);l(30,34,34+k,42,"#a84437",4);r(11-k,42,7,2,"#d4ad81");r(32+k,42,7,2,"#d9b281");
   poly([[14,8],[17,6],[18,1],[9,3],[8,12],[13,17]],INK);poly([[10,4],[16,3],[14,8],[13,13],[11,12]],"#b29b7a");poly([[34,8],[31,6],[30,1],[39,3],[40,12],[35,17]],INK);poly([[38,4],[32,3],[34,8],[35,13],[37,12]],"#ad9579");
   poly([[14,10],[19,6],[29,6],[35,11],[33,20],[27,23],[20,23],[15,19]],INK);poly([[16,11],[20,8],[29,8],[33,12],[31,19],[26,21],[21,21],[17,18]],"#b7483d");r(20,9,8,3,"#e16e4b");l(18,14,22,15,"#4a242c",3);l(27,15,31,14,"#4a242c",3);r(20,14,2,1,"#ffdd8e");r(27,14,2,1,"#ffdd8e");r(20,19,8,2,"#412128");r(20,19,2,3,"#ded2ad");r(26,19,2,3,"#ded2ad");
   for(const [x,side] of [[6,-1],[37,1]]){r(x,25,5,8,INK);r(x+1,25,4,7,"#d46143");for(let j=0;j<3;j++)l(x+j*2,31,x+j*2+side*(attack?4:1),attack?38:35,"#f1b17f");}
  }else if(type===3){
   // Gothic plate revenant, full-face visor, torn crimson mantle, crenellated shield.
   poly([[13,16],[31,15],[39,36],[30,42],[20,39],[10,43],[6,35]],"#312735");poly([[14,17],[30,17],[35,35],[29,39],[19,35],[9,40],[8,34]],"#633942");
   for(const [x,y] of [[14,33+k],[26,33-k]]){r(x,y,9,11,INK);r(x+1,y+1,7,8,IRON);r(x+2,y+2,5,2,IRON_L);r(x,y+8,10,2,"#646d75");}
   poly([[10,17],[17,13],[30,13],[38,17],[37,27],[33,35],[14,35],[10,27]],INK);poly([[13,18],[17,15],[30,15],[35,18],[34,28],[30,33],[17,33],[13,27]],"#4c596b");poly([[17,17],[31,17],[33,24],[26,29],[21,29],[15,24]],"#82919d");l(18,18,29,18,IRON_H);l(24,20,24,27,"#832d45",2);r(22,23,5,2,"#ba5468");r(16,31,17,3,"#48404a");r(22,31,5,3,BRASS);r(11,17,6,7,IRON);r(32,17,6,7,IRON_L);
   poly([[13,8],[16,3],[31,3],[36,8],[35,19],[29,23],[20,23],[14,18]],INK);poly([[15,9],[18,5],[29,5],[33,9],[32,18],[28,21],[21,21],[16,17]],IRON);r(19,5,9,3,IRON_L);r(17,12,14,4,"#242637");l(18,12,30,12,"#d9a4a8");r(21,13,2,2,"#f46073");r(27,13,2,2,"#f46073");l(24,16,24,21,"#aab8bc");r(13,5,2,8,BRASS);r(33,5,2,8,BRASS);
   const sh=attack?11:25;poly([[2,sh],[12,sh-2],[19,sh],[17,sh+15],[11,sh+20],[4,sh+15]],INK);poly([[4,sh+1],[12,sh],[17,sh+1],[15,sh+14],[11,sh+17],[6,sh+13]],"#697789");l(7,sh+2,12,sh+1,IRON_H);l(11,sh+3,11,sh+13,"#b45d67",3);r(7,sh+6,9,2,"#a9555e");
   l(37,28,attack?46:39,attack?12:5,INK,5);l(37,28,attack?46:39,attack?12:5,IRON_L,3);l(38,26,attack?45:39,attack?12:6,IRON_H);r(34,27,8,3,BRASS);
  }else if(type===4){
   // Forest martyr; twisted antlers and root-feet, bone mask surrounding a living amber core.
   poly([[13,18],[22,15],[32,16],[38,25],[37,39],[30,42],[24,39],[17,44],[9,38],[10,26]],INK);
   poly([[15,19],[23,17],[31,18],[35,25],[34,38],[29,40],[23,36],[17,42],[12,36],[12,26]],"#694838");
   for(let i=0;i<5;i++){const x=14+i*4;l(x,23,x+(i%2?2:-2),37+k*(i%2?1:-1),i%2?"#aa7e52":"#51362d",2);}
   poly([[13,7],[19,5],[30,5],[35,10],[32,19],[26,25],[21,25],[15,19]],INK);poly([[15,8],[20,7],[29,7],[33,11],[30,18],[26,23],[22,23],[17,18]],"#b7a17c");r(21,8,8,3,"#e0cba3");r(18,13,5,5,"#352323");r(27,13,5,5,"#352323");r(20,14,2,2,"#f89d66");r(28,14,2,2,"#f89d66");l(24,19,24,23,"#6b503d");r(23,21,3,2,"#d4b28a");
   for(const sign of [-1,1]){const x=24+sign*10;l(x,9,x+sign*6,2,INK,4);l(x,9,x+sign*6,2,"#ad805b",2);l(x+sign*3,6,x+sign*7,8,metal,2);l(x+sign*5,4,x+sign*9,0,metal,2);l(x+sign*2,8,x+sign*8,12,"#956644",2);}
   poly([[18,27],[24,24],[30,27],[27,34],[21,34]],"#3f2729");poly([[21,28],[24,26],[27,29],[25,32],[22,31]],attack?"#f59e55":"#ae533c");r(24,28,1,2,"#ffe6b4");
   l(12,23,4,30,INK,6);l(4,30,2,39,INK,4);l(12,23,4,30,"#a38460",3);l(4,30,2,39,"#8a6a4b",2);l(35,23,42,30,INK,6);l(42,30,46,39,INK,4);l(35,23,42,30,"#a38460",3);l(42,30,46,39,"#8a6a4b",2);
  }else if(type===5){
   // Ragged ash raider: carved horn bow, split cowl and wrist guards, a distinct ranged silhouette.
   poly([[10,15],[27,14],[35,22],[36,36],[26,42],[19,38],[9,42],[5,32]],"#291f23");poly([[11,17],[26,16],[32,23],[32,35],[25,39],[19,36],[10,40],[7,31]],"#694c3b");
   r(9,9,7,24,INK);r(10,11,5,19,"#805438");for(let j=0;j<4;j++){l(11+j,12,7+j*2,4+j%2,"#d4c29b");r(7+j*2,4+j%2,2,2,"#b38265");}
   for(const [x,y] of [[15,33+k],[26,33-k]]){r(x,y,7,11,INK);r(x+1,y+1,5,8,"#756048");r(x+1,y+6,6,2,"#a68a64");r(x,y+9,8,2,"#403334");}
   poly([[11,17],[19,15],[30,15],[35,20],[31,34],[15,34]],INK);poly([[14,19],[20,17],[29,17],[32,21],[29,32],[17,32]],"#9a764b");l(15,19,29,31,"#614639",3);l(15,19,29,31,"#c7a469");r(20,30,7,4,"#544033");r(22,30,3,2,BRASS);
   poly([[12,10],[16,4],[30,4],[36,12],[34,21],[15,21]],INK);poly([[14,10],[18,6],[30,6],[34,12],[32,19],[17,19]],"#614338");poly([[18,10],[29,10],[31,18],[19,19]],"#31242a");r(20,13,3,2,"#dfb275");r(27,13,3,2,"#dfb275");r(20,16,10,2,"#a2724e");l(15,10,17,18,"#af8352",1);l(31,10,33,18,"#ae895d");
   l(29,23,36,attack?20:26,INK,7);l(29,23,36,attack?20:26,"#c29762",4);
   const bx=35,by=attack===1?10:12;drawWeapon(r,l,poly,2,bx,by,attack===1?0:attack===2?2:-1,true,false);
  }else{
   // Ward oracle: gilded violet ritual vestment, faceted mask and large seal scepter.
   const wob=k*2;
   poly([[10,15],[21,11],[31,12],[36,22],[40,42-wob],[27,40],[21,44+wob],[7,42-wob],[10,30]],INK);poly([[12,17],[21,13],[30,14],[34,22],[37,40-wob],[27,38],[21,42+wob],[10,40-wob],[12,28]],"#56436e");
   poly([[17,18],[30,18],[32,36],[24,40],[16,36]],"#76628f");l(17,18,16,36,"#bea2cb",2);l(30,18,32,36,"#af9bbb");l(24,22,24,34,GOLD,2);for(let i=0;i<3;i++){r(15+i*8,35,3,1,"#dfc4db");}
   poly([[12,6],[17,2],[31,2],[36,8],[34,20],[14,20]],INK);poly([[14,7],[18,4],[30,4],[34,9],[32,18],[16,18]],"#725d8c");poly([[18,8],[30,8],[32,15],[29,19],[20,19],[17,15]],"#322a48");r(20,12,3,3,"#a8e9e9");r(27,12,3,3,"#c2fff0");r(21,12,1,1,"#ffffed");r(28,12,1,1,"#ffffed");l(16,6,17,16,GOLD);l(31,6,32,16,GOLD);r(23,6,3,2,"#d8bf72");
   l(12,24,6,28,INK,7);l(12,24,6,28,"#bcabcc",4);r(4,28,4,4,"#d7c6ba");l(34,21,40,28,INK,6);l(34,21,40,28,"#a99cb9",3);
   drawWeapon(r,l,poly,1,40,6+wob,attack?1:-1,true,false);
   if(attack){poly([[6,12+wob],[10,16+wob],[6,20+wob],[2,16+wob]],"#a482ce");poly([[6,13+wob],[8,16+wob],[6,19+wob],[4,16+wob]],"#e0caf4");l(6,10+wob,6,22+wob,"#cbb0ed");}
  }
 });
}
// Four-view colossal boss atlas. Each direction has its own anatomy: an
// uncovered front, profile silhouette and genuinely rear-facing armor/robes.
// The left profile is reflected at asset construction, not at screen position.
const bossStride=[0,3,5,0,-3,-5],bossFlight=[-5,-2,3,7,3,-2];
function detailedBossSprite(type,phase,frame,action,dir=0){
 return artAsset("boss:"+type+":"+phase+":"+frame+":"+action+":"+dir,64,({r:pr,poly:pp,l:pl})=>{
  const t=bossThemes[type]||["#572c48","#e1bdba","#e76b8b"],dark=t[0],metal=t[1],gl=t[2],charge=Math.max(1,Math.min(3,phase));
  const side=dir===1||dir===3,back=dir===2,air=type===1||type===2||type===6||type===7;
  const k=bossStride[frame],flap=bossFlight[frame],bob=air?0:Math.abs(k)>3?1:0,bodyX=side?34:32;
  const r=(x,y,w,h,col)=>pr(dir===3?64-x-w:x,y,w,h,col);
  const poly=(ps,col)=>pp(dir===3?ps.map(([x,y])=>[64-x,y]):ps,col);
  const l=(x,y,xx,yy,col,w)=>pl(dir===3?63-x:x,y,dir===3?63-xx:xx,yy,col,w);
  const D=(x,y,rad,col)=>poly([[x,y-rad],[x+rad,y],[x,y+rad],[x-rad,y]],col);
  // Capes, ghostly vestments, and wing membranes are behind the torso.
  if(type===2||(type===7&&charge===3)){
   const wide=type===7?29:27,wing=type===7?"#542039":"#682c36",highlight=type===7?"#a84e72":"#bd4a3b";
   for(const sign of [-1,1]){
    const s=side?sign===1?.60:1:1,root=bodyX+sign*10,x=d=>root+sign*d*s;
    const lift=flap*(side&&sign===1?.65:1),top=12+lift;
    poly([[root,22],[x(13),top+3],[x(wide-9),top-7],[x(wide-4),top+9],[x(wide-8),38+lift],[x(13),31+lift],[x(11),49+lift],[root,42]],INK);
    poly([[root+sign,23],[x(13),top+5],[x(wide-10),top-4],[x(wide-6),top+10],[x(wide-10),35+lift],[x(13),29+lift],[x(10),45+lift],[root+sign,39]],wing);
    poly([[root+sign,24],[x(13),top+5],[x(wide-10),top-4],[x(15),top+12],[x(9),34]],highlight);
    l(root,25,x(wide-10),top-4,metal,1);l(root,27,x(wide-10),35+lift,highlight,2);l(root,29,x(10),45+lift,highlight,1);
   }
  }else if(type===1||type===6||type===7){
   const end=type===1?52:57,trail=type===1?flap:Math.round(flap*.65);
   poly([[bodyX-15,17],[bodyX+14,17],[bodyX+20,36],[side?bodyX+10:56,end-trail],[bodyX+7,51],[bodyX-2,end+trail],[bodyX-7,50],[side?5:9,end-trail],[bodyX-20,35]],INK);
   poly([[bodyX-14,19],[bodyX+13,19],[bodyX+18,36],[side?bodyX+8:53,end-trail-2],[bodyX+6,49],[bodyX-2,end+trail-2],[bodyX-7,47],[side?8:12,end-trail-2],[bodyX-18,34]],dark);
   l(bodyX-14,22,side?9:13,end-trail-3,metal,2);l(bodyX-6,32,bodyX-2,end+trail-4,gl);l(bodyX+13,24,side?bodyX+6:49,end-trail-5,metal,2);
  }else{
   // Short heraldic cloak clears both boots in all six walking frames.
   poly([[bodyX-19,19],[bodyX+17,19],[bodyX+17,43],[bodyX+12,49-k],[bodyX,45],[bodyX-15,50+k],[bodyX-21,40]],INK);
   poly([[bodyX-17,21],[bodyX+15,21],[bodyX+15,42],[bodyX+11,46-k],[bodyX,43],[bodyX-14,47+k],[bodyX-19,39]],dark);
   l(bodyX-15,23,bodyX-14,44+k,metal,2);l(bodyX+14,25,bodyX+12,43-k,gl);
  }
  // Anatomical feet with independently swinging thighs and articulated knees.
  if(!air){
   const legs=side?[[bodyX-5-k, k],[bodyX+3+k,-k]]:[[bodyX-9,k],[bodyX+9,-k]];
   for(let j=0;j<2;j++){
    const [x,o]=legs[j],footY=59-Math.max(0,o)*.8,kneeY=49-Math.abs(o)*.35,toe=side?4:0;
    l(bodyX+(j?5:-5),40,x,kneeY,INK,type===0?10:12);
    l(x,kneeY,x+(side?-o*.4:0),footY,INK,type===0?8:11);
    l(bodyX+(j?5:-5),40,x,kneeY,dark,type===0?5:8);
    l(x,kneeY,x+(side?-o*.4:0),footY,type===0?metal:dark, type===0?4:8);
    r(x-3,kneeY,7,4,metal);r(x-2,kneeY+1,4,2,gl);
    r(x-4,footY-1,10+toe,4,INK);r(x-3,footY,8+toe,2,metal);r(x-2,footY,5,1,gl);
   }
  }else if(type===2){ // talons tucked beneath the airborne demon
   for(const sign of [-1,1]){const x=bodyX+sign*7;l(x,46,x+sign*flap*.2,52+Math.abs(flap)*.35,INK,5);l(x,46,x+sign*flap*.2,52+Math.abs(flap)*.35,metal,2);r(x-2,52,5,2,gl);}
  }
  // Torso, pauldrons and accumulated phase regalia.
  const w=side?(type===1?11:13):(type===1?15:19),top=20+bob,xx=bodyX;
  poly([[xx-w-4,top+2],[xx-w+2,top-5],[xx+w-4,top-5],[xx+w+5,top+3],[xx+w-1,44],[xx-w+1,44]],INK);
  poly([[xx-w-2,top+3],[xx-w+3,top-3],[xx+w-5,top-3],[xx+w+3,top+4],[xx+w-3,42],[xx-w+3,42]],dark);
  if(type===0){
   for(let j=0;j<4;j++){const y=top+4+j*4;
    if(back){r(xx-2,y,4,3,metal);l(xx-4,y,xx-w+4,y-2,metal,2);l(xx+4,y,xx+w-4,y-2,metal,2);}
    else if(side){l(xx-5,y,xx+9,y+1,metal,3);r(xx+3,y,4,1,"#e8dbc1");}
    else{l(xx-w+4,y,xx,y+3,metal,3);l(xx,y+3,xx+w-4,y,metal,3);}
   }
  }else if(type===1||type===6){
   if(back){l(xx,top,xx,44,metal,2);for(let j=0;j<charge;j++)D(xx,top+7+j*6,3,gl);}
   else{l(xx-w+5,top,xx-w+7,43,metal,2);l(xx+w-6,top,xx+w-8,43,metal,2);D(xx+(side?5:0),top+12,6,gl);D(xx+(side?5:0),top+12,3,metal);}
   for(let j=0;j<3;j++)r(xx-8+j*7,39,4,2,gl);
  }else if(type===2){
   for(let j=0;j<4;j++){l(xx-w+5,top+j*5,xx-3,top+4+j*4,gl,2);l(xx+w-5,top+j*5,xx+3,top+4+j*4,gl,2);}
   D(xx+(side?5:0),30,back?4:7,gl);D(xx+(side?5:0),30,3,"#ffe2a2");
  }else if(type===4){
   for(let j=0;j<4;j++){l(xx-w+4+j*6,top,xx-w+8+j*4,42,metal,2);l(xx-w+4+j*6,top+2,xx-w+8+j*4,35,gl);}
   if(!back)D(xx+(side?5:0),32,5,gl);
  }else{
   if(back){poly([[xx-w+3,top+2],[xx+w-4,top+2],[xx+8,40],[xx-8,40]],dark);l(xx,top+2,xx,39,metal,2);for(let j=0;j<charge;j++)D(xx,top+4+j*6,3,gl);}
   else{poly([[xx-w+6,top+2],[xx+w-5,top+2],[xx+w-7,34],[xx,39],[xx-w+7,34]],metal);poly([[xx-w+8,top+4],[xx+w-7,top+4],[xx+w-9,33],[xx,36],[xx-w+9,33]],dark);D(xx+(side?5:0),30,4+charge,gl);D(xx+(side?5:0),30,2,metal);}
  }
  r(xx-w+4,42,w*2-8,3,INK);r(xx-w+5,42,w*2-10,1,metal);D(xx,43,3,gl);
  // Species-specific shoulder ornaments and arm swing, not front-facing flips.
  for(const sign of [-1,1]){
   const x=xx+sign*(w-1),a=action===1?-5:action===2?6:sign*k,b=side?sign*k:0,handX=x+sign*3+b,handY=36+a;
   poly([[x-5,top-1],[x+5,top-3],[x+6,top+6],[x,top+11],[x-6,top+6]],INK);
   poly([[x-4,top],[x+4,top-1],[x+4,top+5],[x,top+8],[x-4,top+5]],type===1?dark:metal);
   l(x,top+4,handX,handY,INK,8);l(x,top+4,handX,handY,dark,5);r(handX-2,handY-2,6,5,metal);
   if(type===0||type===4){l(x,top-1,x+sign*6,top-10,INK,4);l(x,top-1,x+sign*6,top-10,metal,2);}
   if(type===2){for(let j=0;j<3;j++)l(handX-2+j*2,handY,handX-3+j*3,handY+6,gl,1);}
  }
  // Separate directional head with hidden face on rear and one eye in profile.
  const hx=xx,hy=10+bob;
  if(type===1||type===6||type===5){
   poly([[hx-13,hy+3],[hx-8,hy-8],[hx+6,hy-9],[hx+13,hy],[hx+14,hy+12],[hx-13,hy+12]],INK);
   poly([[hx-11,hy+3],[hx-7,hy-6],[hx+5,hy-7],[hx+11,hy+1],[hx+12,hy+10],[hx-11,hy+10]],dark);
   l(hx-8,hy-5,hx+4,hy-6,metal,2);
  }else{
   poly([[hx-12,hy-3],[hx-8,hy-7],[hx+8,hy-7],[hx+13,hy-2],[hx+13,hy+8],[hx+8,hy+13],[hx-8,hy+13],[hx-12,hy+7]],INK);
   poly([[hx-10,hy-3],[hx-7,hy-5],[hx+7,hy-5],[hx+11,hy-1],[hx+11,hy+7],[hx+7,hy+11],[hx-7,hy+11],[hx-10,hy+6]],dark);
   if(type===2||type===4){for(const sign of [-1,1]){l(hx+sign*8,hy-2,hx+sign*14,hy-9,INK,5);l(hx+sign*8,hy-2,hx+sign*14,hy-9,metal,2);if(type===4)l(hx+sign*12,hy-6,hx+sign*17,hy-3,metal,2);}}
  }
  if(back){l(hx,hy-4,hx,hy+10,metal,2);l(hx-8,hy+2,hx-6,hy+9,gl);l(hx+8,hy+2,hx+6,hy+9,gl);r(hx-4,hy+9,8,2,dark);}
  else if(side){
   const fc=type===7?"#d3a6a4":type===0?"#c8bca1":type===2?"#b15440":type===4?"#9f785c":type===3?metal:"#312b43";
   poly([[hx,hy-2],[hx+9,hy-1],[hx+12,hy+4],[hx+15,hy+6],[hx+11,hy+7],[hx+10,hy+11],[hx+4,hy+12],[hx,hy+8]],fc);
   r(hx+7,hy+3,4,3,INK);r(hx+9,hy+4,2,1,gl);r(hx+9,hy+8,3,1,INK);
   if(type===0||type===7)r(hx+10,hy+9,1,2,"#f3d9bb");
   l(hx-7,hy-2,hx-3,hy+8,metal,2);
  }else{
   const fc=type===7?"#d3a6a4":type===0?"#c8bca1":type===2?"#b15440":type===4?"#9f785c":type===3?metal:"#312b43";
   poly([[hx-9,hy-2],[hx+9,hy-2],[hx+10,hy+5],[hx+6,hy+11],[hx-6,hy+11],[hx-10,hy+5]],fc);
   for(const sign of [-1,1]){const x=hx+sign*5;r(x-3,hy+2,6,4,INK);r(x-1,hy+3,3,2,gl);}
   r(hx-2,hy+6,4,2,INK);r(hx-5,hy+9,10,2,INK);if(type===0||type===7)for(let j=0;j<3;j++)r(hx-4+j*4,hy+9,2,2,"#e6d3bc");
  }
  // Crown stripe is maintained through all phases; phase II/III add crests,
  // gemstones and taller spikes rather than relying on a color swap.
  if(type===0||type===3){
   // Royal bone and iron crowns, raised by phase without leaving atlas bounds.
   for(let j=0;j<charge+2;j++){const x=hx-8+j*16/(charge+1),h=j===1?5+charge:3+charge,y=Math.max(1,hy-3-h);l(x,hy-3,x,y,INK,4);l(x,hy-3,x,y,metal,2);r(x,hy-4,2,1,gl);}
   r(hx-9,hy-4,18,2,metal);D(hx+(side?6:0),hy-4,charge+1,gl);
   if(type===3&&!back){const vx=side?hx+2:hx-9,vw=side?10:18;r(vx,hy+1,vw,4,INK);r(vx+1,hy+2,vw-2,1,gl);l(hx+3,hy+6,hx+3,hy+10,dark,2);}
  }else if(type===1||type===6){
   // Abbot's spectral cowl and seal mage's orbiting crystals.
   l(hx-10,hy-4,hx-6,1,gl,1);l(hx-6,1,hx+6,1,metal,1);l(hx+6,1,hx+10,hy-4,gl,1);
   for(let j=0;j<charge;j++)D(hx-7+j*7,hy-3,2,gl);
   if(type===6){D(hx-15,hy-3,2+charge,gl);D(hx+15,hy-3,2+charge,gl);}
  }else if(type===2||type===4){
   // Infernal swept horns or a forest of forked antlers.
   for(const sign of [-1,1]){const xx2=hx+sign*9,lx=hx+sign*(14+charge*2);l(xx2,hy-3,lx,Math.max(1,hy-7-charge),INK,4);l(xx2,hy-3,lx,Math.max(1,hy-7-charge),metal,2);
    if(type===4){l(lx,hy-4,lx+sign*4,hy-8,metal,2);l(lx,hy-8,lx-sign*4,1,metal,1);}
    if(charge>=2)r(lx-1,Math.max(1,hy-7-charge),2,2,gl);
   }
   D(hx,hy-3,charge+1,gl);
  }else if(type===5){
   // Hunter's hood stays intact; feather trophies replace the royal crown.
   for(let j=0;j<charge;j++){l(hx-8+j*3,hy-4,hx-13+j*3,Math.max(1,hy-9),metal,2);r(hx-13+j*3,Math.max(1,hy-9),2,2,gl);}
   l(hx-7,hy-5,hx+6,hy-5,metal,1);
  }else{
   // A vampire widow's peak, swept hair and crimson diadem, not a helmet.
   if(!back){poly([[hx-9,hy-2],[hx-7,hy-5],[hx+7,hy-5],[hx+11,hy-2],[hx+(side?3:0),hy+1],[hx-7,hy-1],[hx-9,hy+5]],"#302033");l(hx-6,hy-4,hx+6,hy-4,dark,2);}
   for(let j=0;j<charge;j++)D(hx-5+j*5,hy-5,2,gl);
  }
  for(let j=0;j<charge;j++)D(xx-w+8+j*6,41,2,gl);
  if(type===3){
   // Shield carried toward each facing direction, crest on front, straps on rear.
   const sh=side?xx+13:xx-21,yy=action===1?19:action===2?26:24+k*.35;
   poly([[sh-7,yy],[sh+8,yy],[sh+9,yy+15],[sh+1,yy+23],[sh-7,yy+16]],INK);
   poly([[sh-5,yy+2],[sh+6,yy+2],[sh+7,yy+14],[sh+1,yy+20],[sh-5,yy+15]],metal);
   poly([[sh-3,yy+4],[sh+4,yy+4],[sh+5,yy+13],[sh+1,yy+17],[sh-3,yy+13]],dark);
   l(sh+1,yy+5,sh+1,yy+15,gl,2);l(sh-3,yy+9,sh+5,yy+9,gl,2);
  }else if(type===5){
   const qx=side?13:back?46:10; r(qx,14,7,29,INK);r(qx+1,16,5,25,dark);
   for(let j=0;j<4;j++)l(qx+j,18,qx+j-2,5+j*2,metal,2);
   drawWeapon(r,l,poly,2,side?50:47,action===1?17:action===2?25:20,action?1:-1,side,back);
  }else if(type===6){
   const wx=side?51:50;drawWeapon(r,l,poly,1,wx,action?11:15,action?1:-1,side,back);D(wx,8,charge+1,gl);
  }else if(type===0||type===4){
   const wx=side?50:49,wy=action===2?34:16;
   l(wx,wy+8,wx-3,57,INK,5);l(wx,wy+8,wx-3,57,metal,2);
   poly([[wx-4,wy+9],[wx+2,wy],[wx+7,wy-8],[wx+9,wy+8],[wx+2,wy+16]],INK);
   poly([[wx-2,wy+9],[wx+3,wy],[wx+6,wy-5],[wx+7,wy+7],[wx+2,wy+13]],metal);l(wx+3,wy+1,wx+6,wy+6,gl,2);
  }else if(type===7){for(let j=0;j<3;j++){const x=side?47+j*2:46+j*2,y=action?29:37;l(x,y,x+1,y+5,metal);}}
  if(charge>=2){for(let j=0;j<2;j++){D(xx-w+5+j*(w*2-10),top+2,3,gl);}}
  if(charge>=3){D(xx+(side?6:0),34,5,gl);D(xx+(side?6:0),34,2,metal);}
 });
}
// Morbius projectiles are readable in flight: wide bat wings, pointed ears,
// compact torso and a short scalloped membrane. No trailing body/tail.
function morbiusBatSprite(frame,evolved){
 const raster=window.HeroArtV2?.batSprite(frame,evolved,false);if(raster)return raster;
 return artAsset("bat:"+frame+":"+evolved,40,({r,poly,l})=>{
  const lift=[-4,-1,3,6,4,0][frame],spread=[0,1,2,3,2,1][frame];
  const deep=evolved?"#603454":"#352738",lit=evolved?"#b76d97":"#73506d",vein=evolved?"#d18fa6":"#805063";
  for(const sign of [-1,1]){
   const x=d=>20+sign*d;
   // Broad vampire-bat membranes, each with articulated finger bones and 3 scallops.
   poly([[x(2),17],[x(6),12],[x(12),6+lift],[x(18-spread),4+lift],[x(19-spread),19+lift],[x(14-spread),16+lift],[x(13),26+lift],[x(9),21+lift],[x(7),28],[x(4),22]],INK);
   poly([[x(3),17],[x(7),13],[x(12),8+lift],[x(17-spread),6+lift],[x(17-spread),17+lift],[x(13-spread),14+lift],[x(12),23+lift],[x(8),19+lift],[x(7),25],[x(4),21]],deep);
   poly([[x(4),18],[x(8),14],[x(16-spread),8+lift],[x(11),16+lift],[x(8),20+lift]],lit);
   l(x(5),17,x(17-spread),7+lift,vein);l(x(7),17,x(12),23+lift,vein);l(x(5),19,x(7),24,vein);
  }
  // Familiar forward-facing bat: two large spear ears, tiny round head, short torso.
  poly([[13,17],[14,8],[18,13],[22,13],[26,8],[27,17],[25,23],[23,28],[20,30],[17,28],[15,23]],INK);
  poly([[15,16],[15,10],[18,14],[22,14],[25,10],[25,16],[24,22],[22,27],[20,28],[18,27],[16,22]],"#59374d");
  poly([[17,15],[23,15],[25,19],[23,22],[17,22],[15,19]],"#89617d");
  r(16,12,1,4,"#bf788d");r(23,12,1,4,"#bf788d");
  r(17,18,2,1,"#ff7b82");r(21,18,2,1,"#ff7b82");
  r(19,20,2,2,INK);r(18,21,1,1,"#d4c8b7");r(21,21,1,1,"#d4c8b7");
 });
}
window.drawMorbiusBat=(frame,evo)=>{
 const sprite=morbiusBatSprite(((frame%6)+6)%6,!!evo),size=evo?36:31;
 c.imageSmoothingEnabled=!!window.HeroArtV2?.batSprite;c.drawImage(sprite,-size/2,-size/2,size,size);
};
const enemyPhases=new WeakMap();
function enemyFrame(e,speed){
 if(!e)return Math.floor(anim*speed)%6;
 let offset=enemyPhases.get(e);if(offset===undefined){offset=Math.abs(Math.sin(e.x*.07+e.y*.019+e.type*2))*7;enemyPhases.set(e,offset);}
 return Math.floor((anim+offset)*speed)%6;
}
// Direction and gait are inferred only from the actual simulated trajectory.
const bossPoseMemo=new WeakMap();
function bossPose(e,type){
 const cardinal=(dx,dy)=>Math.abs(dx)>=Math.abs(dy)?(dx>=0?1:3):(dy>=0?0:2);
 let q=bossPoseMemo.get(e);
 if(!q){q={x:e.x,y:e.y,last:anim,gait:0,dir:cardinal(p.x-e.x,p.y-e.y),moving:false,frame:0};bossPoseMemo.set(e,q);}
 const vx=e.x-q.x,vy=e.y-q.y,d=Math.hypot(vx,vy),air=type===1||type===2||type===6||type===7;
 if(d>.03){q.moving=true;q.dir=cardinal(vx,vy);q.gait=(q.gait+Math.min(d,40))%48;}
 else if(anim>q.last)q.moving=false;
 q.x=e.x;q.y=e.y;q.last=anim;
 const aiming=type===7?(e.mWarn>0||e.mAnim>0||e.mMove>0):(e.warn>0||e.attackAnim>0||e.specialActive>0),angle=type===7?e.mDashAngle:e.specialAngle;
 if(aiming&&Number.isFinite(angle))q.dir=cardinal(Math.cos(angle),Math.sin(angle));
 q.frame=e.frozen>0?0:air?Math.floor(anim*(type===2||type===7&&e.phase===3?10:5))%6:q.moving?Math.floor(q.gait/8)%6:0;
 return q;
}
window.drawMorbiusBossSprite=(e,x,y)=>{
 if(typeof BossArtV2!=="undefined"&&BossArtV2.draw(e,x,y))return;
 const q=bossPose(e,7),phase=e.phase||1,action=e.mWarn>0?1:e.mAnim>0?2:0,
  sprite=detailedBossSprite(7,phase,q.frame,action,q.dir),bob=-5+Math.sin(anim*(phase===3?7:4))*3;
 drawShadow(x,y,2);c.save();c.imageSmoothingEnabled=false;
 const size=phase===3?100:83;c.drawImage(sprite,Math.round(x-size/2),Math.round(y-size+10+bob),size,size);c.restore();
};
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
 }else if(kind===4){
  const rr=24+progress*16;
  for(const sign of [-1,1]){c.strokeStyle=sign<0?"#d44e3d":"#ffd08d";c.lineWidth=sign<0?2.5:3.5;c.beginPath();c.arc(0,0,rr+sign*3,-.88+sign*.25+progress*.5,.92+sign*.25+progress*.5);c.stroke();}
  for(let i=0;i<3;i++)line(rr-5,-9+i*9,rr+4,-13+i*11,"#efab72",1.3);
 }else if(kind===5){
  const rr=31+progress*17;c.strokeStyle="#86c7b9";c.lineWidth=4;c.beginPath();c.arc(0,0,rr,-1.2+progress*.4,1.15+progress*.4);c.stroke();
  c.strokeStyle="#d6e5d7";c.lineWidth=1.2;c.beginPath();c.arc(0,0,rr+3,-1+progress*.45,1.05+progress*.45);c.stroke();
  for(let i=0;i<3;i++){const a=(i-1)*.52;line(Math.cos(a)*(rr-5),Math.sin(a)*(rr-5),Math.cos(a)*(rr+3),Math.sin(a)*(rr+3),"#a7f4d0",1.2);}
 }else if(kind===6){
  const z=8+progress*22;c.strokeStyle="#a5d19c";c.lineWidth=1.7;c.beginPath();c.arc(z,0,6+3*progress,0,Math.PI*2);c.stroke();
  c.strokeStyle="#dcb4ec";c.beginPath();c.moveTo(z,-7);c.lineTo(z+7,4);c.lineTo(z-7,4);c.closePath();c.stroke();
  for(let i=0;i<3;i++)line(z-4-i*5,Math.sin(i+progress*7)*4,z-i*5,0,"#a87fc1",1.2);
 }else if(kind===7){
  for(const sign of [-1,1]){const xx=8+progress*12,yy=sign*(7+progress*3);c.strokeStyle=sign<0?"#c5a9ee":"#91c7fa";c.lineWidth=1.8;c.beginPath();c.arc(xx,yy,4+progress*3,0,Math.PI*2);c.stroke();line(xx-5,yy,xx+5,yy,sign<0?"#dbc9ff":"#d4efff",1);}
 }else if(kind===8){
  for(let j=0;j<3;j++){const a=(j-1)*.52+progress*.18;c.strokeStyle=j===1?"#e2dac7":"#9eaeb1";c.lineWidth=j===1?2.4:1.5;c.beginPath();c.arc(0,0,17+progress*13,a-.18,a+.24);c.stroke();}
 }else if(kind===9){
  // Visible mouth-origin pressure wave; the exact radius is drawn by cast event.
  for(let j=0;j<3;j++){const xx=8+j*6+progress*9;c.strokeStyle=j===0?"#d1e7e8":"#8fbac9";c.lineWidth=1.4;c.beginPath();c.moveTo(xx-3,-5-j*2);c.quadraticCurveTo(xx+3,0,xx-3,5+j*2);c.stroke();}
 }else{
  // Actual raster bat projectiles/cast cues carry the wing silhouettes.
  // Just two close-to-hand dark blood wisps, not a second fake flying flock.
  c.strokeStyle="#8d454f";c.lineWidth=.85;for(const sign of [-1,1]){const u=8+progress*8,v=sign*3;c.beginPath();c.moveTo(3,v);c.quadraticCurveTo(u-4,v+sign*3,u,v);c.stroke();}
 }
 c.restore();
}

// Seven unmistakable dash signatures. Effects derive exclusively from the
// dash event and real sampled positions. No simulation or random calls.
const dashPalette=[["#836049","#d1a069"],["#533a78","#d1a4f5"],["#456a52","#bdd4a0"],["#6d304f","#e99a9d"],["#8b302f","#ff9a61"],["#40545b","#9fe6d4"],["#5a3d6c","#b2daac"],["#555b97","#c6cefc"],["#56676b","#e1e4d5"],["#48727e","#c2e0e5"]];
function dashTrail(d,scale){
 if(!d||state!=="play"||window.gameSettings?.particles===false)return;
 const low=window.gameSettings?.graphics==="low",color=dashPalette[d.kind]||dashPalette[0];
 for(let i=0;i<d.points.length;i++){
  const q=d.points[i],t=Math.max(0,anim-q.born)/.43;if(t>=1)continue;
  const x=X(q.x),y=Y(q.y),fade=1-t,dir=q.direction;
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale,scale);c.globalAlpha=fade*.6;
  if(d.kind===0){
   // Iron charge: disturbed earth and a heavy, forward leaning axe echo.
   c.strokeStyle=color[0];c.lineWidth=2;c.beginPath();c.ellipse(0,1,7+14*t,3+6*t,0,0,Math.PI*2);c.stroke();
   if(!low){c.globalAlpha=fade*.2;c.drawImage(directionalHero(0,dir,2,1),-18,-31,36,32);}
   for(let j=0;j<(low?2:4);j++){const u=(j-1.5)*(5+t*9);c.fillStyle=j%2?color[0]:color[1];c.fillRect(Math.round(u),Math.round(-2-Math.sin(t*Math.PI)*(5+j*3)),2+j%2,2);}
  }else if(d.kind===1){
   // Ritual phase: concentric floor seals and evaporating spectral pieces.
   const r=6+14*t;c.strokeStyle=color[0];c.lineWidth=1.5;c.beginPath();c.ellipse(0,0,r,r*.44,0,0,Math.PI*2);c.stroke();
   c.strokeStyle=color[1];c.lineWidth=1;
   for(let j=0;j<(low?3:6);j++){const a=j*Math.PI/3+t*2;c.beginPath();c.moveTo(Math.cos(a)*r*.8,Math.sin(a)*r*.38);c.lineTo(Math.cos(a)*r,Math.sin(a)*r*.44);c.stroke();}
   if(!low){c.globalAlpha=fade*.3;c.drawImage(directionalHero(1,dir,q.frame,-1),-17,-32-8*t,34,32);}
   c.fillStyle=color[1];c.globalAlpha=fade*.7;c.fillRect(-2,-14-13*t,2,5);c.fillRect(4,-11-17*t,2,3);
  }else if(d.kind===2){
   // Distinct cloak traces and successive stretched green archer silhouettes.
   const a=dir===0?Math.PI/2:dir===2?-Math.PI/2:dir===3?Math.PI:0;
   c.save();c.translate(0,-14);c.rotate(a);
   c.fillStyle=color[0];c.beginPath();c.moveTo(3,-5);c.quadraticCurveTo(-12,-7-t*7,-20-t*14,0);c.lineTo(-8,2);c.quadraticCurveTo(-15,8,-27-t*13,8);c.lineTo(3,4);c.closePath();c.fill();
   c.strokeStyle=color[1];c.lineWidth=1;c.beginPath();c.moveTo(1,-5);c.quadraticCurveTo(-12,-8,-24-t*14,0);c.stroke();c.restore();
   if(!low||i%2===0){c.globalAlpha=fade*.30;c.drawImage(directionalHero(2,dir,q.frame,-1),-18,-33,36,36);}
  }else if(d.kind===4){
   // Berserker's frenzied charge scatters sparks and red axe silhouettes.
   c.globalAlpha=fade*.35;c.drawImage(directionalHero(4,dir,q.frame,1),-19,-33,38,36);
   const a=dir===0?Math.PI/2:dir===2?-Math.PI/2:dir===3?Math.PI:0;c.rotate(a);
   c.globalAlpha=fade*.75;for(const sign of [-1,1]){c.strokeStyle=sign<0?color[0]:color[1];c.lineWidth=2;c.beginPath();c.moveTo(3,sign*10);c.lineTo(-8-t*13,sign*6);c.lineTo(-18,sign*12);c.stroke();}
  }else if(d.kind===5){
   // Plate-clad rush leaves shield emblems and a chain of cursed sparks.
   c.globalAlpha=fade*.3;c.drawImage(directionalHero(5,dir,q.frame,1),-19,-34,38,36);
   c.globalAlpha=fade*.85;c.strokeStyle=color[1];c.lineWidth=1.2;c.beginPath();c.moveTo(-7,-8);c.lineTo(7,-8);c.lineTo(7,3);c.lineTo(0,10);c.lineTo(-7,3);c.closePath();c.stroke();
   for(let j=0;j<(low?2:4);j++){const a=j*Math.PI/2+t*2;c.fillStyle=color[j%2];c.fillRect(Math.cos(a)*(7+10*t),Math.sin(a)*(5+7*t),2,2);}
  }else if(d.kind===6){
   // Witch dissolves into a serpentine plume and occult glyphs.
   c.globalAlpha=fade*.25;c.drawImage(directionalHero(6,dir,q.frame,-1),-18,-36,36,36);
   const a=dir===0?Math.PI/2:dir===2?-Math.PI/2:dir===3?Math.PI:0;c.save();c.translate(0,-14);c.rotate(a);
   c.globalAlpha=fade*.7;c.strokeStyle=color[1];c.lineWidth=1.5;c.beginPath();c.moveTo(3,0);c.bezierCurveTo(-4,-12,-15,11,-24-10*t,0);c.stroke();
   c.strokeStyle=color[0];c.beginPath();c.moveTo(3,3);c.bezierCurveTo(-6,13,-16,-11,-30-8*t,2);c.stroke();c.restore();
   c.strokeStyle=color[1];c.lineWidth=1;c.beginPath();c.arc(0,0,6+8*t,0,Math.PI*2);c.stroke();
  }else if(d.kind===7){
   // Two arcane hand lights separate and leave paired blue-violet trails.
   if(!low)c.drawImage(directionalHero(7,dir,q.frame,1),-18,-33,36,36);
   const a=dir===0?Math.PI/2:dir===2?-Math.PI/2:dir===3?Math.PI:0;c.rotate(a);
   for(const sign of [-1,1]){c.globalAlpha=fade*.72;c.strokeStyle=sign<0?"#c3a5ec":"#98c9f8";c.lineWidth=1.5;c.beginPath();c.moveTo(0,sign*8);c.quadraticCurveTo(-9,-sign*(4+7*t),-22-9*t,sign*12);c.stroke();}
  }else if(d.kind===8){
   // Feral low quadrupedal rush with four alternating ground scuffs.
   const dim=window.Archanit?.size(p)||41;c.globalAlpha=fade*.32;c.drawImage(directionalHero(8,dir,q.frame,-1),-dim/2,-dim+3,dim,dim);
   c.globalAlpha=fade*.68;c.fillStyle=color[1];for(let j=0;j<4;j++)c.fillRect((j%2?7:-7)+Math.sin(q.frame+j)*2,Math.floor(j/2)*4-2,3,2);
  }else if(d.kind===9){
   // Human sprint leaves rippled air rings, not magical weapons.
   if(!low){c.globalAlpha=fade*.24;c.drawImage(directionalHero(9,dir,q.frame,-1),-18,-33,36,36);}
   c.globalAlpha=fade*.75;c.strokeStyle=color[1];c.lineWidth=1.1;for(let j=0;j<2;j++){const r=5+11*t+j*4;c.beginPath();c.ellipse(0,-12,r,r*.75,0,0,Math.PI*2);c.stroke();}
  }else{
   // Vampire leaves a fading wing-beat echo and a few small red-black bats.
   c.globalAlpha=fade*.37;c.drawImage(morbiusBatSprite(q.frame,true),-23,-39,46,46);
   if(!low){c.globalAlpha=fade*.6;for(let j=0;j<2;j++){const f=(q.frame+j+1)%6;const xx=(j?1:-1)*(8+13*t),yy=-11-10*t-j*5;c.drawImage(morbiusBatSprite(f,false),xx-8,yy-8,16,16);}}
  }
  c.restore();
 }
}
function drawDashPlayer(d,sprite,x,y,scale){
 if(!d||state!=="play")return false;
 const active=d.active&&p.burst>0,after=d.end>=0?anim-d.end:0;
 if(!active&&(d.end<0||after>.14))return false;
 const age=Math.max(0,anim-d.born),f=Math.floor(age*36)%6,dir=d.direction;
 const recovery=active?0:Math.min(1,after/.14);
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale,scale);c.imageSmoothingEnabled=([0,1,2,3,8,9].includes(d.kind))&&artDensity>1;
 const color=dashPalette[d.kind]||dashPalette[0];
 if(d.kind===3){
  // The hero really becomes a large bat for every frame of actual burst;
  // the normal sprite returns only once burst ends, via a red-black dissolve.
  const a=active?1:1-recovery,size=active?59:59-18*recovery;
  c.save();c.globalAlpha=a;c.translate(0,-21-Math.sin(age*40)*2.5);
  c.rotate(d.dx*.24);c.drawImage(morbiusBatSprite(f,true),-size/2,-size/2,size,size);c.restore();
  if(!active){c.globalAlpha=recovery;c.drawImage(sprite,-18,-33,36,36);}
  if(window.gameSettings?.particles!==false){
   c.globalAlpha=(active?.7:1-recovery)*.8;c.strokeStyle=color[1];c.lineWidth=1.2;c.beginPath();c.ellipse(0,-9,10+12*recovery,5+7*recovery,0,0,Math.PI*2);c.stroke();
  }
 }else{
  c.rotate((1-recovery)*d.dx*(d.kind===0?.37:d.kind===2?.22:.06));
  if(d.kind===0){
   c.scale(1+(1-recovery)*.12,1-(1-recovery)*.08);
   c.drawImage(directionalHero(0,dir,(f%3)+1,1),-18,-33,36,36);
  }else if(d.kind===1){
   c.globalAlpha=.58+.42*recovery;c.drawImage(directionalHero(1,dir,f,4),-18,-35,36,36);
   c.globalAlpha=.32*(1-recovery);c.strokeStyle=color[1];c.lineWidth=1;for(let j=0;j<3;j++){c.beginPath();c.moveTo(-12+j*4,-30);c.lineTo(-6+j*4,-7);c.stroke();}
  }else if(d.kind===4){
   c.rotate((1-recovery)*d.dx*.27);c.scale(1+(1-recovery)*.13,1-(1-recovery)*.12);c.drawImage(directionalHero(4,dir,f,1+f%2),-19,-33,38,36);
  }else if(d.kind===5){
   c.rotate((1-recovery)*d.dx*.21);c.scale(1+(1-recovery)*.09,1-(1-recovery)*.05);c.drawImage(directionalHero(5,dir,f,1),-19,-33,38,36);
   c.strokeStyle=color[1];c.lineWidth=1.6;c.globalAlpha=(1-recovery)*.7;c.beginPath();c.moveTo(-9,-16);c.lineTo(9,-16);c.lineTo(9,0);c.lineTo(0,6);c.lineTo(-9,0);c.closePath();c.stroke();
  }else if(d.kind===6){
   c.globalAlpha=.68+.32*recovery;c.drawImage(directionalHero(6,dir,f,0),-18,-35,36,36);c.globalAlpha=(1-recovery)*.7;c.strokeStyle=color[1];c.lineWidth=1.4;c.beginPath();c.arc(0,-14,9,age*18,age*18+Math.PI*1.6);c.stroke();
  }else if(d.kind===7){
   c.rotate((1-recovery)*d.dx*.14);c.drawImage(directionalHero(7,dir,f,1),-18,-33,36,36);
   c.globalAlpha=.55*(1-recovery);c.strokeStyle=color[1];c.lineWidth=1.2;c.beginPath();c.ellipse(0,-14,8,7,0,0,Math.PI*2);c.stroke();
  }else if(d.kind===8){
   // Every burst frame remains on the human's four limbs.
   const dim=window.Archanit?.size(p)||41;c.scale(1+(1-recovery)*.14,1-(1-recovery)*.12);c.drawImage(directionalHero(8,dir,f,1),-dim/2,-dim+3-(p.burst>0?Math.sin((1-recovery)*Math.PI)*6:0),dim,dim);
  }else if(d.kind===9){
   c.rotate((1-recovery)*d.dx*.20);c.drawImage(directionalHero(9,dir,f,4),-18,-33,36,36);
   c.globalAlpha=.6*(1-recovery);c.strokeStyle=color[1];c.lineWidth=1.2;c.beginPath();c.ellipse(0,-23,10,7,0,0,Math.PI*2);c.stroke();
  }else{
   c.scale(1+(1-recovery)*.09,1-(1-recovery)*.07);
   c.drawImage(directionalHero(2,dir,f,-1),-18,-33,36,36);
  }
  if(!active){c.globalAlpha=recovery;c.drawImage(sprite,-18,-33,36,36);}
 }
 c.restore();return true;
}
// Frame-local physical hero stencil for the renderer’s additive light pass.
window.physicalHeroTintMask=null;
function drawActor(x,y,type,color,scale=1,e){
 let sprite, bob=0, direction=1, sx=scale, sy=scale;
 if(type===-1){
  const moving=AnimationState.moving, progress=AnimationState.attackProgress;
  const web=hero===8?AnimationState.webVisual:-1;
  const nativeStage=progress>=0&&progress<1?Math.min(3,Math.floor(progress*4)):web>=0?4:-1;
  // Herald's manually committed shout/ultimate has its own longer windup
  // than the basic auto-echo. The actual engine's visual state drives his
  // human shouting pose throughout the release, without altering timing.
  const shout=hero===9&&state==="play"?window.HeraldShouts?.visualState():null;
  const stage=shout?(shout.wind?(time-shout.at>(shout.end-shout.at)*.5?1:0):time-shout.born<.4?2:3):nativeStage;
  const frame=moving?Math.floor(anim*([9,7,11,8,11,6,8,8,13,8][hero]||8)%6):0;
  const whirl=hero===0&&p.ultimateState?.kind==="berserk";
  sprite=whirl?directionalHero(0,Math.floor((time-p.ultimateState.started)*7)%4,Math.floor(anim*18)%6,2):directionalHero(hero,stage===4?web:AnimationState.direction,frame,stage);
  if(moving){bob=hero===1?Math.sin(anim*8)*1.1:hero===3?Math.sin(anim*10)*1.4:Math.round(Math.sin(anim*9));}
  if(hero===1)glow(x+AnimationState.dx*10,y-23,18,"#aa65ff");
  if(hero===3)glow(x+AnimationState.dx*9,y-22,22,"#b64c72");
  if(hero===4&&p.hp<p.max*.5)glow(x,y-18,20,"#b74938");
  if(hero===5)glow(x+AnimationState.dx*9,y-18,15,"#5ba997");
  if(hero===6)glow(x+AnimationState.dx*10,y-23,19,"#87b18c");
  if(hero===7&&progress>=0){glow(x-7,y-14,13,"#a18ce2");glow(x+7,y-14,13,"#8ac3f1");}
 }else{
  direction=x<W/2?1:-1;
  const speed=[7,5,10,5,4,9,6][type]||7;
  const pose=e?.big?bossPose(e,type):null;
  const frame=pose?pose.frame:e?.frozen>0?0:enemyFrame(e,speed);
  const near=!!e&&Math.hypot(e.x-p.x,e.y-p.y)<(e.big?40:19);
  let action=e?.big?(e.warn>0?1:e.attackAnim>0?2:0):type===5?(e?.shootWarn>0?1:e?.shootCD>2.42?2:0):type===6?(e?.shieldTarget&&!e.shieldTarget.dead?1:0):(near?1:0);
  sprite=e?.big?detailedBossSprite(type,e.phase||1,frame,action,pose.dir):animatedEnemySprite(type,frame,action);
  if(pose)direction=1;
  if(type===0)bob=steps[frame]*.7;
  if(type===1){bob=-3+Math.sin(anim*3+x*.03)*3;sx*=1+Math.sin(anim*4+x*.03)*.04;sy*=1+Math.cos(anim*4+x*.03)*.07;}
  if(type===2){bob=Math.sin(anim*9+x*.025)*1.7;if(action)sx*=1.08;glow(x,y-12,12,"#d53935");}
  if(type===3)bob=Math.max(0,steps[frame])*0.8;
  if(type===4)bob=Math.sin(anim*3+x*.015)*1.9;
  if(type===5)glow(x+direction*12,y-17,13,"#d88b48");
  if(type===6){bob=-2+Math.sin(anim*4+x*.015)*2;glow(x+direction*10,y-19,19,"#a66be8");}
  if(e?.big){bob=type===1?-6+Math.sin(anim*3)*3:type===2?-6+Math.sin(anim*10)*1.5:type===6?-5+Math.sin(anim*4)*2:pose.moving?-Math.abs(bossStride[frame])*.45:0;sx*=.82;sy*=.82;const phase=e.phase||1;c.save();c.globalAlpha*=.38+.12*Math.sin(anim*3);c.strokeStyle=e.specialColor||bossThemes[type]?.[2]||"#d68765";c.lineWidth=1.2;c.beginPath();c.ellipse(x,y+3,22+phase*3,8+phase*2,0,0,Math.PI*2);c.stroke();c.restore();}
 }
 const dash=type===-1?AnimationState.dashVisual:null;
 if(dash)dashTrail(dash,scale);
 drawShadow(x,y,scale);
 const dashDrawn=type===-1&&drawDashPlayer(dash,sprite,x,y,scale);
 if(!dashDrawn){c.save();c.translate(Math.round(x),Math.round(y+bob));c.scale(direction*sx,sy);const realHero=type===-1&&[0,1,2,3,8,9].includes(hero);c.imageSmoothingEnabled=realHero;if(realHero)c.imageSmoothingQuality="high";
 const displayed=type===-1?(hero===8?(window.Archanit?.size(p)||41):36):e?.big?48:34;
 c.drawImage(sprite,-displayed/2,-displayed+3,displayed,displayed);
 // Keep exact lit sprite geometry; do not mask dash, spectral or hit fades.
 if(realHero&&p.inv<=0&&c.globalAlpha===1&&sprite)window.physicalHeroTintMask={sprite,x:Math.round(x),y:Math.round(y+bob),sx:direction*sx,sy,displayed};
 c.restore();}
 if(type===-1){
  // A small brass facing chevron shows the exact (including diagonal) attack heading.
  if(state==="play"){const dx=AnimationState.dx,dy=AnimationState.dy*.72;c.save();c.translate(x+dx*18,y+dy*18+2);c.rotate(Math.atan2(dy,dx));c.strokeStyle="#aa9069b8";c.lineWidth=1.3;c.beginPath();c.moveTo(-4,-3);c.lineTo(1,0);c.lineTo(-4,3);c.stroke();c.restore();}
  if(!dashDrawn&&!(hero===0&&p.ultimateState?.kind==="berserk"))drawAttackFx(hero,x,y,scale);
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

const biomeDecor=[
 ["deadwood","fern","grave","mushroom","roots","stone"],
 ["caveChips","caveFungi","mineralVein","oldBones","wetStone","droppedPicks"],
 ["bloodSmear","brokenBoards","ragCloth","villageBones","discardedBricks","deadWeeds"]
];
function decorSprite(kind,variant){
 return artAsset("decor:"+kind+":"+variant,64,({r,poly,l})=>{
  const k=variant*3,stone="#686b70",shadow="#3b414a",hi="#93918c";
  if(kind==="caveChips"||kind==="wetStone"){
   const wet=kind==="wetStone";for(let j=0;j<4;j++){const x=11+j*11,y=53-(j%2)*5;poly([[x-4,y],[x,y-8-k%3],[x+7,y-11],[x+13,y-4],[x+11,y+4]],"#25353c");poly([[x-3,y],[x+1,y-7],[x+7,y-9],[x+11,y-3],[x+8,y+2]],wet?"#49656a":"#43535b");l(x+1,y-7,x+7,y-9,wet?"#8ca9a8":"#697e80");if(wet)r(x+1,y-4,5,1,"#607d82");}
  }else if(kind==="caveFungi"){
   for(let j=0;j<4;j++){const x=14+j*11,y=53-j%2*4;poly([[x-5,y-3],[x-3,y-9],[x+2,y-11-k%4],[x+7,y-6],[x+7,y-3]],"#263b3b");poly([[x-4,y-4],[x-2,y-8],[x+2,y-9-k%4],[x+5,y-5]],"#688e81");r(x-1,y-3,3,7,"#adb6a2");r(x,y-2,1,6,"#d1d2b7");}
  }else if(kind==="mineralVein"){
   for(let j=0;j<4;j++){const x=9+j*12,y=54-j%2*7;l(x,y,x+7,y-9,"#324247",4);l(x+1,y-1,x+6,y-8,j%2?"#82a3aa":"#5f7c88",2);r(x+4,y-7,2,2,"#a2b9ba");}
  }else if(kind==="oldBones"||kind==="villageBones"){
   const blood=kind==="villageBones";poly([[12,53],[22,46],[42,47],[51,55]],blood?"#572535":"#303b3c");l(18,53,43,43,blood?"#8e7665":"#a8a899",3);l(20,52,43,43,"#c0b9a2",1);r(17,50,5,5,"#aaa594");r(42,41,4,5,"#aaa594");
   poly([[26,42],[30,37],[36,36],[42,42],[39,48],[29,48]],"#aca28d");r(29,42,3,2,"#433a39");r(36,42,3,2,"#433a39");r(31,46,6,2,blood?"#7a4d49":"#77776d");
  }else if(kind==="droppedPicks"){
   l(16,54,38,34,"#715d48",3);l(17,53,38,34,"#a1875e");poly([[29,29],[35,26],[47,34],[49,39],[39,35],[35,31]],"#697476");l(30,29,35,27,"#adad98");r(16,52,4,2,"#a58a62");l(24,56,35,46,"#5f5354",2);
  }else if(kind==="bloodSmear"){
   poly([[9,53],[17,46],[28,49],[35,42],[49,47],[54,55],[39,59],[14,57]],"#4c2430");poly([[16,52],[25,48],[36,46],[46,49],[50,54],[34,56]],"#773544");r(23,51,7,1,"#a65659");r(9,43,4,2,"#552936");r(52,41,3,2,"#6b303c");
  }else if(kind==="brokenBoards"){
   for(let j=0;j<3;j++){const x=13+j*11,y=53-j%2*7;poly([[x-4,y],[x+3,y-15-k%3],[x+8,y-11],[x+2,y+5]],"#3a2a2a");poly([[x-2,y],[x+3,y-13-k%3],[x+6,y-10],[x+1,y+3]],"#73564c");l(x,y,x+4,y-10,"#a18068");r(x+2,y-3,1,1,"#3d3332");}
  }else if(kind==="ragCloth"){
   poly([[12,54],[18,44],[31,42],[40,47],[52,49],[42,58],[27,55]],"#35262d");poly([[16,52],[20,45],[31,44],[40,49],[48,50],[40,55],[26,53]],"#6c4a4b");l(21,46,29,52,"#987071");l(34,45,38,53,"#422b32");r(41,49,6,1,"#a07871");
  }else if(kind==="discardedBricks"){
   for(let j=0;j<5;j++){const x=12+j*8,y=53-(j%2)*5;r(x,y,10,5,"#3b2b30");r(x+1,y,8,4,"#765457");r(x+2,y,6,1,"#98716d");}
  }else if(kind==="deadWeeds"){
   for(let j=0;j<5;j++){const x=19+j*6,y=53;l(x,y,x+(j-2)*3,y-17+j%2*4,"#665448",2);l(x+(j-2)*2,y-10,x-5,y-14,"#7f6553");}r(14,53,34,2,"#503f39");
  }else if(kind==="deadwood"||kind==="ashTree"){
   const ash=kind==="ashTree",bark=ash?"#4d3834":"#64483a",edge=ash?"#876b52":"#a07e54",dark="#302a2c";
   poly([[21,43],[25,32],[22-k,20],[14-k,15],[11-k,4],[17-k,9],[20-k,15],[27,21],[32,5],[34,17],[31,22],[38+k,16],[42+k,8],[43+k,16],[39+k,21],[34,26],[37,46],[48,55],[38,55],[30,51],[18,57],[9,55]],dark);
   poly([[24,42],[28,31],[25-k,20],[17-k,15],[13-k,6],[19-k,12],[22-k,17],[29,23],[32,9],[33,18],[30,25],[40+k,17],[42+k,11],[42+k,17],[38+k,22],[32,27],[34,45],[44,54],[36,53],[29,49],[20,54],[14,54]],bark);
   l(29,31,26,48,edge,2);l(28,32,31,45,dark,2);l(29,21,32,12,edge,1);l(28,24,17-k,16,edge,1);l(32,26,40+k,17,edge,1);l(24,46,16,53,edge,1);
   if(!ash){r(21,46,4,3,"#6e7848");r(32,45,5,4,"#536044");r(14,53,7,2,"#7f7851");r(24,39,2,6,"#4f6348");}
   else{l(31,35,34,48,"#a16c49",1);r(26,42,2,4,"#ae764b");r(32,27,1,6,"#9d573c");}
  }else if(kind==="fern"){
   for(let j=0;j<7;j++){const a=(j-3)*.52,k1=16+variant*3,tx=32+Math.sin(a)*k1,ty=54-Math.cos(a)*(18+j%3*3);l(32,55,tx,ty,"#506d4f",2);for(let z=1;z<5;z++){const x=32+(tx-32)*z/5,y=55+(ty-55)*z/5;l(x,y,x-5,y-3,"#73936a");l(x,y,x+5,y-2,"#46684e");}}r(27,54,10,3,"#45563a");
  }else if(kind==="grave"||kind==="tomb"){
   poly([[15,52],[18,39],[25,32],[27,24],[33,22],[39,27],[43,32],[46,53],[50,57],[12,57]],shadow);poly([[18,51],[21,39],[27,34],[28,27],[33,25],[37,29],[41,34],[43,51],[47,55],[15,55]],stone);l(22,39,25,33,hi,2);l(24,52,24,43,hi);l(37,34,40,44,"#484954",2);l(29,32,34,36,"#494a52",1);r(28,38,10,10,"#444851");r(32,34,2,14,hi);r(29,39,8,2,hi);r(19,53,22,2,"#8e8d81");r(17,54,6,2,"#6b7556");
   if(kind==="tomb"){r(8,49,47,7,shadow);poly([[11,46],[48,46],[55,52],[49,56],[8,56],[8,52]],stone);l(12,48,48,48,hi,2);r(19,51,24,2,"#424752");}
  }else if(kind==="mushroom"){
   for(let j=0;j<3;j++){const x=18+j*12,y=52-j%2*4-variant;poly([[x-8,y-3],[x-5,y-9],[x+2,y-13],[x+7,y-7],[x+8,y-3]],"#322a45");poly([[x-6,y-4],[x-3,y-8],[x+2,y-10],[x+6,y-6],[x+6,y-4]],"#8b67a5");r(x-2,y-8,3,2,"#c49bbc");r(x-1,y-3,3,7,"#a8a697");r(x,y-2,1,6,"#d1c9b0");}
  }else if(kind==="roots"){
   for(let j=0;j<6;j++){const a=j*Math.PI/3,dx=Math.cos(a),dy=Math.sin(a)*.5;l(32,51,32+dx*18,51+dy*20,"#3c322e",3);l(32,50,32+dx*15,50+dy*17,"#8e6949",1);l(32+dx*9,51+dy*10,32+dx*15+dy*4,51+dy*17,"#67523d");}r(27,47,10,6,"#6a543c");r(29,48,8,2,"#a28a62");
  }else if(kind==="arch"){
   const x=12;poly([[5,56],[5,26],[10,15],[18,7],[32,5],[46,8],[55,21],[58,56],[45,56],[45,30],[41,22],[32,18],[24,22],[19,31],[19,56]],shadow);
   poly([[8,54],[8,27],[13,17],[21,10],[32,8],[44,11],[52,22],[55,54],[47,54],[47,29],[42,20],[32,15],[23,19],[17,28],[17,54]],stone);
   l(10,27,12,53,hi,2);l(50,27,52,52,hi,1);l(14,20,23,11,hi,2);l(39,12,49,21,"#a8a5a0",1);
   for(let j=0;j<4;j++){r(9,30+j*6,7,1,shadow);r(48,29+j*6,7,1,shadow);}l(23,11,25,18,shadow,2);l(33,8,33,16,shadow,2);l(43,13,39,20,shadow,2);r(5,54,16,3,shadow);r(43,54,16,3,shadow);r(11,37,3,7,"#7d8267");r(48,47,3,5,"#76775d");
  }else if(kind==="pillar"||kind==="statue"){
   const x=32,top=kind==="statue"?18:8+k;
   poly([[16,57],[20,51],[23,48],[23,top],[19,top-5],[24,top-7],[39,top-7],[44,top-5],[40,top],[40,48],[44,51],[49,57]],shadow);
   r(18,53,28,3,stone);r(20,51,24,3,hi);r(25,top,13,37,stone);r(25,top,2,38,hi);r(30,top+2,2,33,"#50545e");r(35,top+1,2,34,hi);r(22,top-4,19,4,stone);r(23,top-4,17,1,hi);l(27,top+9,33,top+14,shadow);l(33,top+14,29,top+19,shadow);
   if(kind==="statue"){poly([[24,17],[27,6],[34,5],[40,10],[39,18]],shadow);poly([[26,15],[28,8],[34,7],[38,11],[37,17]],hi);r(31,10,5,5,stone);r(32,12,2,1,shadow);r(25,18,14,2,stone);}
  }else if(kind==="ivy"){
   for(let j=0;j<5;j++){const x=16+j*7;l(32,53,x,30-j%2*6,"#66725a",1);for(let z=0;z<4;z++){const xx=x+(32-x)*z/4,yy=30+(53-30)*z/4;r(xx-3,yy,5,3,"#56664c");r(xx-2,yy,3,1,"#8b9468");}}
  }else if(kind==="obsidian"||kind==="spikes"){
   const n=kind==="obsidian"?4:6;for(let j=0;j<n;j++){const x=10+j*(40/n),h=10+(j*7+variant*6)%22;
   poly([[x-4,54],[x-4,54-h*.56],[x+2,54-h],[x+7,53-h*.4],[x+7,55]],"#2e292f");poly([[x-2,54],[x-1,54-h*.56],[x+2,54-h+2],[x+5,53-h*.4],[x+5,54]],"#584c4c");l(x+2,54-h+3,x+4,53,"#84716a",1);l(x-1,49,x+1,44,"#a08c7a");}
  }else if(kind==="cinders"){
   for(let j=0;j<9;j++){const x=14+(j*23+variant*7)%34,y=44+(j*11+variant*4)%11,w=3+j%3;r(x,y+2,w+2,2,"#362b2d");r(x+1,y,w,2,"#645044");r(x+1,y,2,1,j%3===0?"#a77249":"#83705d");}
  }else if(kind==="ashBones"){
   r(16,49,31,6,"#463834");l(19,52,43,44,"#a5947d",3);l(20,51,42,43,"#c0aa8c",1);r(17,49,4,5,"#aa977e");r(41,42,4,5,"#aa977e");poly([[25,42],[30,38],[38,39],[42,44],[37,50],[28,49]],"#8d7a68");r(29,43,3,2,"#443336");r(36,43,3,2,"#443336");
  }else{
   const n=kind==="basalt"?4:3;
   for(let j=0;j<n;j++){const x=12+j*12,y=52-(j%2)*5;poly([[x-3,y],[x,y-8-k%3],[x+9,y-12],[x+16,y-5],[x+13,y+4],[x+1,y+4]],shadow);poly([[x-1,y-1],[x+2,y-7-k%3],[x+9,y-10],[x+14,y-5],[x+9,y+1]],kind==="basalt"?"#665851":stone);l(x+2,y-7,x+9,y-10,kind==="basalt"?"#9b8170":hi);
    if(kind==="stone"){r(x+1,y-5,6,2,"#77805c");r(x+4,y-6,5,1,"#91986d");r(x+7,y-3,4,1,"#526547");}
    if(kind==="rubble"){r(x+3,y-5,8,2,"#b1aa9a");l(x+4,y-5,x+9,y-1,"#56515a");r(x+11,y-1,4,1,"#9f9890");}
   }
  }
 });
}
function drawWorldOverlay(){
 if(map>=3)return;
 AnimationState.updateMovement();
 const b=map===1?1:map===2?2:0,types=biomeDecor[b],quality=window.gameSettings?.graphics||"high",step=quality==="low"?100:quality==="medium"?88:78;
 const density=quality==="low"?.44:quality==="medium"?.60:.72;
 for(let i=Math.floor((p.x-W/2-70)/step);i<(p.x+W/2+70)/step;i++){
  for(let j=Math.floor((p.y-H-80)/step);j<(p.y+H+80)/step;j++){
   const h=hash(i+70*b+17,j+31);if(h>density)continue;
   const wx=i*step+hash(i,j+13)*(step-24)+12,wy=j*step+hash(i+9,j)*(step-24)+12;
   const x=X(wx),y=Y(wy);if(x<-65||x>W+65||y<-50||y>H+70)continue;
   const idx=Math.min(types.length-1,Math.floor(hash(i+33,j+19*b)*types.length)),kind=types[idx],variant=Math.floor(hash(i,j+67)*3);
   // Large solid-looking scenery now comes exclusively from LocationGeometry.
   // Tiny ground details remain walkable and cannot be mistaken for barriers.
   if(["deadwood","ashTree","arch","pillar","statue","obsidian","spikes","tomb"].includes(kind))continue;
   if(LocationGeometry.blocked(map,wx,wy,5))continue;
   const cave=b===1&&window.gameSettings?.worldStyle!=="painted"?window.CaveBitmapArt?.props:null;
   if(cave?.width)continue; // cached ground relief is owned by LocationVisuals
   const wild=b===0&&window.gameSettings?.worldStyle!=="painted"?window.ForestBitmapArt?.["props-wild"]:null;
   if(wild?.width){
    // Relief plates are rendered by LocationVisuals, using larger coherent
    // clusters. No tiny repetitive false upright graves in open combat space.
    if(kind!=="fern"&&kind!=="stone"&&kind!=="roots")continue;
    const id=kind==="fern"?7:6,size=kind==="fern"?26:20;
    c.save();c.imageSmoothingEnabled=true;c.globalAlpha=.72;
    c.drawImage(wild,id%3*256,Math.floor(id/3)*256,256,256,x-size/2,y-size*.5,size,size*.62);c.restore();continue;
   }
   const photo=b===0?window.ForestBitmapArt?.props:null;
   if(photo?.width){
    // Ground scraps and half-sunken slabs only; upright scenery is collidable
    // and is drawn by the environment module.
    if(kind!=="stone"&&kind!=="grave"&&kind!=="roots")continue;
    const size=kind==="grave"?30:kind==="roots"?23:22,id=kind==="grave"?5:kind==="roots"?2:3;
    c.save();c.imageSmoothingEnabled=true;c.globalAlpha=.84;
    c.drawImage(photo,id%3*256,Math.floor(id/3)*256,256,256,Math.round(x-size/2),Math.round(y-size+3),size,size);c.restore();continue;
   }
   const asset=decorSprite(kind,variant);
   c.save();c.globalAlpha=.73;
   const size=kind==="fern"||kind==="stone"||kind==="rubble"||kind==="cinders"?24:29;
   c.drawImage(asset,Math.round(x-size/2),Math.round(y-size+3),size,size);c.restore();
   if(window.gameSettings?.lighting!==false&&quality!=="low"&&((idx===3&&b===0)||(idx===1&&b===1)))glow(x,y-6,13,b===1?"#547e7b":"#816b92");
  }
 }
 AnimationState.drawDeaths();
 if(window.gameSettings?.particles!==false){
  const count=quality==="low"?5:quality==="medium"?12:22;
  for(let i=0;i<count;i++){
   const x=(hash(i,19)*W+Math.sin(anim*.6+i)*12+W)%W,y=((hash(i,51)*H-anim*(3+i%6))%H+H)%H;
   c.save();c.globalAlpha=.12+Math.abs(Math.sin(anim*1.4+i))*.25;
   rect(x,y,b===1?2:1,1,b===2?(i%3===0?"#ad5965":"#75535b"):b===1?"#8099a1":i%3===0?"#b0946d":"#84937e");
   c.restore();
  }
 }
}

// ==========================================
// АНИМАЦИЯ АТАКИ
// ==========================================

GraphicsPacks.register("dark-pixel", {
 actor:drawActor, world:drawWorldOverlay, heroSprite:directionalHero,
 deathSprite(type,big=false,phase=1){
  return big?detailedBossSprite(type,phase,0,0):type===7?directionalHero(3,0,0,-1):animatedEnemySprite(type,0,0);
 }
});
GraphicsPacks.select("dark-pixel");

// ==========================================
// ПРОВЕРКА ЗАГРУЗКИ ГРАФИКИ
// ==========================================

window.graphicsLoaded=true;

console.log(
 "GRIMBORN 0.4.7 — DARK ATLAS LOADED"
);


})();
