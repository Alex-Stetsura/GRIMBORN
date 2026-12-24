// GRIMBORN | DARK ATLAS — deterministic, cached hand-painted terrain biomes
(()=>{
"use strict";
const SIZE=128,cache=new Map();
// Souls-like nocturnal grades: smoke-green woods, wet slate cavern, blood-dark village.
// Highlights stay understated so pickup gems, characters and danger shapes read in low light.
const BIOMES=[
 {base:"#25312b",patch:["#25352c","#29382f","#2d392f","#202e28","#343a2e","#2e352c"],dark:"#1c2824",light:"#3c4739",edge:"#3e372d",road:"#443a31",roadDark:"#302b29",roadLight:"#51473a",stone:"#53594f",stoneD:"#343b32",stoneL:"#6c7165",moss:"#374c38",leaf:"#66513b",water:"#24363c",waterL:"#3e5658",accent:"#675569"},
 {base:"#1c272d",patch:["#222d32","#253039","#212c32","#29343a","#26333a","#202a30"],dark:"#141d24",light:"#39464c",edge:"#304249",road:"#303c42",roadDark:"#202a30",roadLight:"#43535a",stone:"#415158",stoneD:"#28373d",stoneL:"#65777a",moss:"#293e3b",leaf:"#384048",water:"#1b3035",waterL:"#426469",accent:"#65758c"},
 {base:"#312327",patch:["#322629","#382a2a","#372a2d","#2c2327","#3c2c2d","#312429"],dark:"#21171d",light:"#4e3638",edge:"#4b3336",road:"#46393a",roadDark:"#32262a",roadLight:"#65504c",stone:"#5e5151",stoneD:"#3f3034",stoneL:"#766361",moss:"#4a3b37",leaf:"#60433b",water:"#371a24",waterL:"#6a303e",accent:"#773646"}
];
function seed(x,y,s=0){let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,144269);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
function roadCenter(x,a){return Math.sin(x*.004)*85+Math.sin(x*.011)*24+95+(a===1?Math.sin(x*.001)*25:a===2?Math.sin(x*.006)*20:0);}
function roadOffset(x,y,a){const v=roadCenter(x,a),period=a===1?350:420;return y-v-Math.round((y-v)/period)*period;}
function createChunk(cx,cy,area,quality){
 if(area>=3&&area<=7)return createNightChunk(cx,cy,area,quality);
 const tile=document.createElement("canvas");tile.width=tile.height=SIZE;
 const g=tile.getContext("2d");g.imageSmoothingEnabled=false;
 const a=BIOMES[area]?area:0,P=BIOMES[a],ox=cx*SIZE,oy=cy*SIZE,q=quality==="low"?1:quality==="medium"?2:3;
 const r=(x,y,w,h,col)=>{if(w<=0||h<=0)return;g.fillStyle=col;g.fillRect(Math.floor(x),Math.floor(y),Math.floor(w),Math.floor(h));};
 const rnd=(i,s)=>seed(cx*327+i,cy*573+s,a+42);
 const path=(x,y)=>Math.abs(roadOffset(ox+x,oy+y,a))<(a===1?20:15);
 const line=(x,y,tx,ty,col,width=1)=>{const n=Math.max(Math.abs(tx-x),Math.abs(ty-y),1);for(let i=0;i<=n;i+=2)r(x+(tx-x)*i/n,y+(ty-y)*i/n,width,width,col);};
 r(0,0,SIZE,SIZE,P.base);
 // world-coordinate irregular paint swatches (continuous shadows, no tile seams).
 for(let yy=0;yy<SIZE;yy+=8)for(let xx=0;xx<SIZE;xx+=8){
  const wx=Math.floor((ox+xx)/8),wy=Math.floor((oy+yy)/8),sl=seed(wx,wy,a+15),b=seed(Math.floor(wx/3),Math.floor(wy/3),a+35);
  const c=P.patch[Math.floor((sl*.42+b*.58)*P.patch.length)%P.patch.length];
  r(xx,yy,8,8,c);if(sl>.65){r(xx+1,yy+1,5,3,c);r(xx+7,yy+4,2,3,c);}
 }
 // Forest: coarse dirt and moss, root veins and decomposing foliage.
 if(a===0){
  for(let i=0;i<24*q;i++){const x=rnd(i,1)*128,y=rnd(i,2)*128;if(path(x,y))continue;const w=3+Math.floor(rnd(i,3)*18),h=2+Math.floor(rnd(i,4)*10);const c=rnd(i,5)>.5?P.dark:P.moss;
   r(x,y,w,h,c);r(x+3,y-2,Math.max(3,w-6),2,c);r(x+2,y+h,Math.max(1,w-5),2,c);if(q>1){r(x+2,y+2,Math.max(1,w*.52),1,P.light);r(x+w-4,y+h-2,2,2,P.leaf);}
  }
 }else if(a===1){
  // Natural underground limestone: uneven layered strata, chips and wet
  // mineral ribbons. No artificial marble or outdoor vegetation.
  for(let i=0;i<30*q;i++){
   const x=rnd(i,1)*128,y=rnd(i,2)*128;if(path(x,y))continue;
   const w=5+Math.floor(rnd(i,3)*20),h=2+Math.floor(rnd(i,4)*10),tone=P.patch[Math.floor(rnd(i,5)*P.patch.length)];
   r(x-1,y+2,w+1,h,P.dark);r(x,y,w,h,tone);r(x+3,y-2,w*.55,2,P.stoneD);r(x+2,y+1,w*.52,1,P.light);
   if(rnd(i,6)>.65){line(x+2,y+h,x+w*.6,y+h+5,P.dark);line(x+w*.6,y+h+5,x+w,y+h+2,P.stoneD);}
  }
  for(let i=0;i<3*q;i++){const x=rnd(i,70)*128,y=rnd(i,71)*128;if(path(x,y))continue;line(x,y,x+12,y+4,P.stoneD,2);line(x+12,y+4,x+21,y+2,P.waterL,1);}
 }else{
  // Blood-soaked village: cracked mud, caked footprints, old brick scraps,
  // red stains, rotten boards and intermittent stone paving.
  for(let i=0;i<24*q;i++){
   const x=rnd(i,1)*128,y=rnd(i,2)*128;if(path(x,y))continue;const w=3+Math.floor(rnd(i,3)*16),h=3+Math.floor(rnd(i,4)*8);
   r(x-1,y+1,w+2,h,P.dark);r(x,y,w,h,P.patch[Math.floor(rnd(i,5)*P.patch.length)]);
   if(rnd(i,6)>.60){r(x+1,y+1,w*.7,2,P.accent);r(x+w*.5,y+h,2,2,P.water);}else{r(x+1,y-1,w*.65,2,P.edge);r(x+2,y+1,w*.6,1,P.light);}
  }
  if(seed(cx,cy,72)>.4){
   const x=18+Math.floor(rnd(22,72)*50),y=18+Math.floor(rnd(23,73)*67);
   if(!path(x,y)){r(x,y,28,12,P.water);r(x+5,y-3,16,19,P.water);r(x+9,y+2,12,4,P.accent);r(x-4,y+11,9,3,P.water);r(x+27,y+13,3,2,P.accent);}
  }
 }
 // Continuous softly winding roads/old paving connect everything visually.
 for(let x=0;x<SIZE;x+=2){
  const wx=ox+x,period=a===1?350:420,center=roadCenter(wx,a),band=Math.round((oy+64-center)/period),mid=center+band*period-oy,rough=seed(wx,band,a+117),w=(a===1?18:a===2?13:14)+Math.floor(rough*5);
  if(mid<-24||mid>SIZE+24)continue;
  r(x,mid-w-1,2,w*2+2,P.roadDark);r(x,mid-w,2,w*2,P.road);r(x,mid-w+1,2,1,P.roadLight);r(x,mid+w-2,2,2,P.edge);
  if(rough>.55)r(x,mid+rough*11-6,2,1,P.roadLight);
 }
 // Characteristic material detail in the actual road surface, not a generic texture.
 for(let i=0;i<65*q;i++){
  const x=Math.floor(rnd(i,11)*SIZE),y=Math.floor(rnd(i,12)*SIZE);if(!path(x,y))continue;
  const w=2+Math.floor(rnd(i,13)*(a===2?7:4));
  if(a===2){r(x,y+1,w,3,P.roadDark);r(x,y,w,2,P.stone);r(x+1,y,w-1,1,P.roadLight);if(rnd(i,14)>.78)r(x+1,y+1,2,1,P.water);}
  else if(a===1){r(x,y,w,1,P.roadLight);if(rnd(i,14)>.7)r(x+1,y+1,2,1,P.stoneD);}
  else{r(x,y,w,1,P.roadLight);if(rnd(i,14)>.72){r(x,y+1,2,1,P.stoneD);r(x+1,y,2,1,P.stone);}}
 }
 // Small low-contrast detail stays underneath actor silhouettes and bright attack zones.
 for(let i=0;i<45*q;i++){
  const x=rnd(i,20)*SIZE,y=rnd(i,21)*SIZE,t=rnd(i,22);if(path(x,y))continue;
  if(a===0){
   if(t<.4){r(x,y,1,3,P.dark);r(x+1,y-2,1,4,P.moss);r(x+2,y,1,2,P.light);}
   else if(t<.64){r(x,y+1,4,2,P.stoneD);r(x,y,3,2,P.stone);r(x+1,y,1,1,P.stoneL);}
   else if(t<.88){r(x,y,2,1,P.leaf);r(x+1,y+1,3,1,P.edge);}
   else{r(x,y,1,3,P.moss);r(x-1,y,3,1,P.accent);}
  }else if(a===1){
   if(t<.38){r(x,y+1,5,2,P.stoneD);r(x,y,4,2,P.stone);r(x+1,y,2,1,P.stoneL);}
   else if(t<.69){r(x,y,3,1,P.dark);r(x+2,y+1,2,2,P.dark);}
   else if(t<.87){r(x,y,3,2,P.moss);r(x+1,y-1,1,2,P.light);}
   else{r(x,y,2,1,P.accent);}
  }else{
   if(t<.48){r(x,y,3,2,P.stoneD);r(x+1,y,2,1,P.stone);r(x+1,y-1,1,1,P.stoneL);}
   else if(t<.8){r(x,y,4,1,P.light);r(x+2,y+1,3,1,P.patch[2]);}
   else{r(x,y,2,1,P.dark);if(q>1)r(x+1,y,1,1,P.accent);}
  }
 }
 // Reflective forest puddles, cavern seepage and village blood pools.
 if(rnd(44,50)>.47){
  const x=12+Math.floor(rnd(45,51)*90),y=12+Math.floor(rnd(46,52)*95);if(!path(x,y)){
   r(x-1,y+1,20,6,P.dark);r(x+3,y-2,13,10,P.dark);r(x+1,y+1,17,5,P.water);r(x+4,y-1,10,7,P.water);r(x+4,y+1,7,1,P.waterL);r(x+11,y+4,4,1,P.waterL);
   if(q>1)r(x+7,y-1,3,1,P.roadLight);
  }
 }
 return tile;
}
// New biomes have their own tile grammar, not village recolors.
function createNightChunk(cx,cy,a,quality){
 const tile=document.createElement("canvas");tile.width=tile.height=SIZE;const g=tile.getContext("2d");g.imageSmoothingEnabled=false;
 const q=quality==="low"?1:quality==="medium"?2:3,ox=cx*SIZE,oy=cy*SIZE;
 const P=[
  ["#25332d","#293a30","#182923","#39463a","#4a5542","#203a38"],
  ["#322c2c","#3c3330","#211e24","#4d4038","#625043","#7b5037"],
  ["#262933","#2e303c","#1c2028","#41434a","#575762","#514353"],
  ["#302e2d","#3a3731","#211f23","#4b473d","#615846","#514b36"],
  ["#252333","#302a3c","#151521","#3a3149","#51415d","#604263"]
 ][a-3];
 const r=(x,y,w,h,col)=>{if(w<=0||h<=0)return;g.fillStyle=col;g.fillRect(Math.floor(x),Math.floor(y),Math.floor(w),Math.floor(h));};
 const rnd=(i,k)=>seed(cx*537+i,cy*331+k,a+71);
 const line=(x,y,xx,yy,col,w=1)=>{const n=Math.max(Math.abs(xx-x),Math.abs(yy-y),1);for(let i=0;i<=n;i+=2)r(x+(xx-x)*i/n,y+(yy-y)*i/n,w,w,col);};
 r(0,0,SIZE,SIZE,P[0]);for(let y=0;y<SIZE;y+=8)for(let x=0;x<SIZE;x+=8)if(seed((ox+x)/8,(oy+y)/8,a)>.46)r(x,y,8,8,P[1]);
 if(a===3){
  for(let i=0;i<20*q;i++){let x=rnd(i,1)*128,y=rnd(i,2)*128,w=7+rnd(i,3)*27,h=3+rnd(i,4)*10;r(x,y,w,h,P[2]);r(x+3,y-2,w*.65,h+3,P[5]);r(x+4,y+h*.35,w*.4,1,P[3]);if(rnd(i,5)>.5){line(x+1,y+h,x-3,y-3,P[4]);line(x+5,y+h,x+10,y-4,P[3]);}}
 }else{
  // Flagstones: direction/size and ornament differ by biome.
  const tw=a===4?24:a===5?32:a===6?40:32,th=a===4?14:a===5?28:a===6?20:32;
  for(let wy=Math.floor(oy/th)*th;wy<oy+SIZE;wy+=th){const row=Math.floor(wy/th),shift=(a===4||a===6)?(row%2)*tw/2:0;
   for(let wx=Math.floor((ox-shift)/tw)*tw+shift;wx<ox+SIZE;wx+=tw){const x=wx-ox,y=wy-oy,f=seed(wx,wy,a);r(x,y,tw-1,th-1,f>.52?P[1]:P[0]);r(x,y,tw-1,1,P[3]);r(x,y+th-2,tw-1,1,P[2]);if(a===5){line(x+2,y+2,x+tw-4,y+th-4,P[3]);line(x+tw-4,y+2,x+2,y+th-4,P[3]);if(f>.8)r(x+tw/2-2,y+th/2-2,4,4,P[5]);}
    if(a===6&&f>.6){r(x+4,y+4,tw-8,1,P[4]);r(x+6,y+7,2,6,P[3]);r(x+tw-8,y+7,2,6,P[3]);}
    if(a===7){line(x,y+2,x+tw/2,y+th/2,P[2],2);line(x+tw/2,y+th/2,x+tw-2,y+th-3,P[5]);}
   }}
  for(let i=0;i<14*q;i++){let x=rnd(i,10)*128,y=rnd(i,11)*128;line(x,y,x+8+rnd(i,12)*12,y+5,P[2]);line(x+8,y+5,x+15,y+2,P[2]);if(a===4&&rnd(i,13)>.60)r(x+5,y+5,3,2,P[5]);}
 }
 for(let i=0;i<28*q;i++){let x=rnd(i,20)*128,y=rnd(i,21)*128;const n=rnd(i,22);if(a===3){r(x,y,2,1,P[4]);r(x+3,y+1,1,2,P[3]);}else if(a===4){r(x,y,4,2,P[2]);r(x+2,y-1,2,1,n>.75?P[5]:P[3]);}else if(a===5){r(x,y,2,2,P[3]);if(n>.9)r(x+2,y+1,2,1,P[5]);}else if(a===6){r(x,y,3,1,P[4]);r(x+1,y-1,1,3,P[3]);}else{r(x,y,2,1,P[5]);if(n>.85)r(x+1,y-1,1,2,P[4]);}}
 return tile;
}
function getChunk(x,y,area,quality){
 const key=x+":"+y+":"+area+":"+quality;
 if(cache.has(key)){const hit=cache.get(key);cache.delete(key);cache.set(key,hit);return hit;}
 const tile=createChunk(x,y,area,quality);cache.set(key,tile);
 const limit=quality==="low"?54:quality==="medium"?72:90;
 while(cache.size>limit)cache.delete(cache.keys().next().value);
 return tile;
}
function drawTerrain(){
 const quality=window.gameSettings?.graphics||"high",area=typeof map==="number"?map:0;
 const left=Math.floor((p.x-W/2)/SIZE),right=Math.floor((p.x+W/2)/SIZE),top=Math.floor((p.y*.72-H/2)/SIZE),bottom=Math.floor((p.y*.72+H/2)/SIZE);
 c.save();c.imageSmoothingEnabled=false;
 for(let x=left;x<=right;x++)for(let y=top;y<=bottom;y++){const tile=getChunk(x,y,area,quality);c.drawImage(tile,Math.round(W/2+x*SIZE-p.x),Math.round(H/2+y*SIZE-p.y*.72));}
 c.restore();
}
window.drawTerrain=drawTerrain;
window.clearTerrainCache=()=>cache.clear();
window.terrainLoaded=true;
console.log("GRIMBORN — DARK ATLAS TERRAIN LOADED");
})();
