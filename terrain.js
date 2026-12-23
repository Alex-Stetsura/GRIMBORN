// GRIMBORN | DARK ATLAS — deterministic, cached hand-painted terrain biomes
(()=>{
"use strict";
const SIZE=128,cache=new Map();
// Souls-like nocturnal grades: smoke-green woods, cold slate ruins, charcoal ash.
// Highlights stay understated so pickup gems, characters and danger shapes read in low light.
const BIOMES=[
 {base:"#25312b",patch:["#25352c","#29382f","#2d392f","#202e28","#343a2e","#2e352c"],dark:"#1c2824",light:"#3c4739",edge:"#3e372d",road:"#443a31",roadDark:"#302b29",roadLight:"#51473a",stone:"#53594f",stoneD:"#343b32",stoneL:"#6c7165",moss:"#374c38",leaf:"#66513b",water:"#24363c",waterL:"#3e5658",accent:"#675569"},
 {base:"#2a2b35",patch:["#31323c","#37353d","#2f343d","#36333b","#33343e","#292e37"],dark:"#20242e",light:"#44464e",edge:"#35323a",road:"#414149",roadDark:"#30313a",roadLight:"#5b5c62",stone:"#595b63",stoneD:"#383943",stoneL:"#727578",moss:"#41483d",leaf:"#5c503f",water:"#29323f",waterL:"#495769",accent:"#6b607f"},
 {base:"#2b292a",patch:["#37302e","#302c2e","#3b322f","#292529","#413831","#322c2e"],dark:"#211f25",light:"#4a403b",edge:"#3b302d",road:"#463a33",roadDark:"#322b2a",roadLight:"#5a4940",stone:"#5b5048",stoneD:"#3b3334",stoneL:"#74645a",moss:"#433b33",leaf:"#7a5c43",water:"#2c262a",waterL:"#593f38",accent:"#76503d"}
];
function seed(x,y,s=0){let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,144269);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
function roadCenter(x,a){return Math.sin(x*.004)*85+Math.sin(x*.011)*24+95+(a===1?Math.sin(x*.001)*25:a===2?Math.sin(x*.006)*20:0);}
function roadOffset(x,y,a){const v=roadCenter(x,a),period=a===1?350:420;return y-v-Math.round((y-v)/period)*period;}
function createChunk(cx,cy,area,quality){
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
  // Forgotten ruins: slate flagstones with staggered joints, corner breaks and engraved trim.
  for(let yy=Math.floor(oy/13)*13-oy;yy<140;yy+=13){const row=Math.floor((oy+yy)/13),offset=Math.abs(row%2)?9:0;for(let xx=Math.floor((ox-offset)/22)*22+offset-ox;xx<144;xx+=22){
   if(path(xx+10,yy+5))continue;const col=P.patch[Math.floor(seed(Math.floor((ox+xx)/22),row,53)*P.patch.length)];r(xx,yy,21,12,P.dark);r(xx+1,yy+1,19,10,col);r(xx+1,yy+1,19,1,P.roadLight);r(xx+1,yy+2,1,7,P.light);r(xx+3,yy+10,17,1,P.roadDark);
   if(seed(ox+xx,oy+yy,56)>.74){line(xx+10,yy+1,xx+14,yy+7,P.dark);line(xx+14,yy+7,xx+15,yy+10,P.dark);}
  }}
  // Rectangular decorative inlays from an old temple court, worn and non-colliding.
  if(seed(cx,cy,72)>.52){const x=22,y=24;g.globalAlpha=.43;r(x,y,84,78,P.dark);r(x+2,y+2,80,74,P.roadDark);
   for(let j=0;j<4;j++){r(x+7+j*18,y+6,3,66,P.stone);r(x+8,y+7+j*18,64,3,P.stone);}
   r(x+32,y+25,20,20,P.stone);r(x+35,y+28,14,14,P.dark);r(x+40,y+32,4,6,P.accent);g.globalAlpha=1;
  }
 }else{
  // Ashlands: cooled basalt slabs and quiet charcoal fissures; muted embers are scenic only.
  for(let i=0;i<17*q;i++){const x=rnd(i,1)*128,y=rnd(i,2)*128;if(path(x,y))continue;const w=5+Math.floor(rnd(i,3)*14),h=3+Math.floor(rnd(i,4)*8);
   r(x-1,y+2,w+2,h,P.dark);r(x,y,w,h,P.patch[Math.floor(rnd(i,5)*P.patch.length)]);r(x+1,y-2,Math.max(2,w-3),2,P.stoneD);r(x+2,y+1,Math.max(2,w-4),1,P.light);
   if(rnd(i,6)>.64){line(x+w*.6,y+h,x+w*.35,y+h+5,P.dark);if(q>1)line(x+w*.55,y+h+1,x+w*.3,y+h+5,"#603e35");}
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
  const w=2+Math.floor(rnd(i,13)*(a===1?7:4));
  if(a===1){r(x,y+1,w,3,P.roadDark);r(x,y,w,2,P.stone);r(x+1,y,w-1,1,P.roadLight);}
  else if(a===2){r(x,y,w,1,P.roadLight);if(rnd(i,14)>.7)r(x+1,y+1,2,1,"#574337");}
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
 // Reflective puddles, cracked flooded marble, or cooled cinder field.
 if(rnd(44,50)>.47){
  const x=12+Math.floor(rnd(45,51)*90),y=12+Math.floor(rnd(46,52)*95);if(!path(x,y)){
   r(x-1,y+1,20,6,P.dark);r(x+3,y-2,13,10,P.dark);r(x+1,y+1,17,5,P.water);r(x+4,y-1,10,7,P.water);r(x+4,y+1,7,1,P.waterL);r(x+11,y+4,4,1,P.waterL);
   if(q>1)r(x+7,y-1,3,1,P.roadLight);
  }
 }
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
