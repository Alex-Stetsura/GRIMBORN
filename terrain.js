// CHAOSBOUND ALPHA 0.3.3
// LIVING WORLD — TERRAIN

(()=>{
"use strict";

const SIZE=128;
const cache=new Map();

const palettes=[
{
 grass:"#344533",
 grassLight:"#536044",
 grassDark:"#26382b",
 dirt:"#493b30",
 dirtLight:"#65513c",
 mud:"#352c28",
 stone:"#55545a",
 stoneLight:"#77736c",
 stoneDark:"#343439",
 moss:"#455439",
 leaf:"#795033",
 water:"#304348",
 reflection:"#60777a",
 flower:"#97739a"
},
{
 grass:"#343831",
 grassLight:"#585844",
 grassDark:"#292d29",
 dirt:"#49403c",
 dirtLight:"#645951",
 mud:"#352f30",
 stone:"#605c60",
 stoneLight:"#827979",
 stoneDark:"#39363d",
 moss:"#454837",
 leaf:"#704539",
 water:"#353e49",
 reflection:"#646d80",
 flower:"#995258"
}
];

// Детерминированная генерация

function seed(x,y,s=0){

 let n=Math.imul(x,374761393)
      +Math.imul(y,668265263)
      +Math.imul(s,144269);

 n=Math.imul(n^(n>>>13),1274126177);

 return ((n^(n>>>16))>>>0)/4294967296;

}

function roadCenter(x){

 return Math.sin(x*.004)*85
      +Math.sin(x*.011)*24
      +95;

}

// Создание участка поверхности

function createChunk(cx,cy,area,quality){

 const tile=document.createElement("canvas");

 tile.width=SIZE;
 tile.height=SIZE;

 const g=tile.getContext("2d");

 g.imageSmoothingEnabled=false;

 const P=palettes[area]||palettes[0];

 const ox=cx*SIZE;
 const oy=cy*SIZE;

 const count=
 quality==="low"?55:
 quality==="medium"?95:145;

 function r(x,y,w,h,color){

  g.fillStyle=color;

  g.fillRect(
   Math.floor(x),
   Math.floor(y),
   w,h
  );

 }

 function random(i,s){

  return seed(
   cx*327+i,
   cy*573+s,
   area+42
  );

 }

 // Пятна травы и земли

 g.globalAlpha=.28;

 for(let i=0;i<22;i++){

  let x=random(i,1)*SIZE;
  let y=random(i,2)*SIZE;

  let w=5+Math.floor(random(i,3)*17);
  let h=3+Math.floor(random(i,4)*8);

  let color=random(i,5)>.5?
  P.grassDark:P.mud;

  r(x,y,w,h,color);
  r(x+3,y-2,w-4,2,color);
  r(x+2,y+h,w-3,2,color);

 }

 g.globalAlpha=1;

 // Извилистые дороги

 for(let x=0;x<SIZE;x+=2){

  const wx=ox+x;

  const center=roadCenter(wx);

  const band=Math.round(
   (oy+SIZE/2-center)/420
  );

  const middle=center+band*420-oy;

  const rough=seed(wx,band,11);

  const width=13+Math.floor(rough*5);

  if(middle<-24||middle>SIZE+24)
   continue;

  g.globalAlpha=.65;

  r(
   x,
   middle-width,
   2,
   width*2,
   P.dirt
  );

  g.globalAlpha=.45;

  r(
   x,
   middle-width-2,
   2,
   3,
   P.mud
  );

  r(
   x,
   middle+width,
   2,
   2,
   P.mud
  );

  g.globalAlpha=1;

  if(rough>.6){

   r(
    x,
    middle+rough*16-8,
    2,
    1,
    P.dirtLight
   );

  }

 }

 // Разрушенная брусчатка

 for(let i=0;i<95;i++){

  let x=Math.floor(random(i,8)*SIZE);
  let y=Math.floor(random(i,9)*SIZE);

  let wx=ox+x;
  let wy=oy+y;

  let center=roadCenter(wx);

  let nearest=center+
  Math.round((wy-center)/420)*420;

  if(Math.abs(wy-nearest)>12)
   continue;

  let w=3+Math.floor(random(i,10)*5);

  g.globalAlpha=area===1?.8:.48;

  r(x,y+1,w,3,P.stoneDark);
  r(x,y,w,2,P.stone);
  r(x+1,y,w-2,1,P.stoneLight);

 }

 g.globalAlpha=1;

 // Мелкие детали

 for(let i=0;i<count;i++){

  let x=Math.floor(random(i,20)*SIZE);
  let y=Math.floor(random(i,21)*SIZE);

  let t=random(i,22);

  const wx=ox+x;
  const wy=oy+y;

  let center=roadCenter(wx);

  let nearest=center+
  Math.round((wy-center)/420)*420;

  let onRoad=Math.abs(wy-nearest)<15;

  if(onRoad){

   r(x,y,2,1,P.dirtLight);
   continue;

  }

  // Травинки

  if(t<.32){

   r(x,y,1,2,P.grass);
   r(x+1,y-1,1,3,P.grassLight);
   r(x+2,y+1,1,1,P.grassDark);

  }

  // Мелкие камни

  else if(t<.49){

   r(x,y+1,4,2,P.stoneDark);
   r(x+1,y,3,2,P.stone);
   r(x+1,y,2,1,P.stoneLight);

  }

  // Мох

  else if(t<.61){

   r(x,y,5,2,P.grassDark);
   r(x+1,y-1,3,2,P.moss);
   r(x+4,y,2,1,P.grass);

  }

  // Листья

  else if(t<.73){

   r(x,y,2,1,P.leaf);
   r(x+2,y+1,1,1,P.leaf);

  }

  // Трещины

  else if(t<.79){

   r(x,y,3,1,P.mud);
   r(x+2,y+1,2,1,P.mud);
   r(x+3,y+2,1,2,P.mud);
   r(x+4,y+3,2,1,P.mud);

  }

  // Цветы

  else if(t<.84){

   r(x,y,1,3,P.grass);
   r(x-1,y,3,1,P.flower);
   r(x,y-1,1,1,P.flower);

  }

  // Мелкий гравий

  else{

   r(x,y,1,1,P.stone);

  }

 }

 // Небольшие лужи

 if(random(44,50)>.58){

  let x=12+Math.floor(random(45,51)*90);
  let y=12+Math.floor(random(46,52)*95);

  g.globalAlpha=.65;

  r(x,y,18,5,P.mud);
  r(x+3,y-2,11,9,P.mud);

  r(x+1,y,16,4,P.water);
  r(x+4,y-1,10,6,P.water);

  r(x+3,y+1,5,1,P.reflection);
  r(x+11,y+3,3,1,P.reflection);

  g.globalAlpha=1;

 }

 return tile;

}

// Кэширование

function getChunk(x,y,area,quality){

 const id=
 x+":"+y+":"+area+":"+quality;

 if(cache.has(id)){
  const tile=cache.get(id);cache.delete(id);cache.set(id,tile);return tile;
 }

 const tile=createChunk(
  x,y,area,quality
 );

 cache.set(id,tile);

 if(cache.size>90){

  const first=cache.keys().next().value;

  cache.delete(first);

 }

 return tile;

}

// Отрисовка видимой поверхности

function drawTerrain(){

 const quality=
 window.gameSettings?.graphics||"high";

 const area=typeof map==="number"?map:0;

 const left=Math.floor(
  (p.x-W/2)/SIZE
 );

 const right=Math.floor(
  (p.x+W/2)/SIZE
 );

 const top=Math.floor(
  (p.y*.72-H/2)/SIZE
 );

 const bottom=Math.floor(
  (p.y*.72+H/2)/SIZE
 );

 c.save();

 c.imageSmoothingEnabled=false;

 for(let x=left;x<=right;x++){

  for(let y=top;y<=bottom;y++){

   const tile=getChunk(
    x,y,area,quality
   );

   const sx=Math.round(
    W/2+x*SIZE-p.x
   );

   const sy=Math.round(
    H/2+y*SIZE-p.y*.72
   );

   c.drawImage(tile,sx,sy);

  }

 }

 c.restore();

}

window.drawTerrain=drawTerrain;

window.clearTerrainCache=()=>{

 cache.clear();

};

window.terrainLoaded=true;

console.log(
 "CHAOSBOUND 0.3.3 TERRAIN LOADED"
);

})();
