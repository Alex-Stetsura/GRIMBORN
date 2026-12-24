/* Native Canvas audit of the actual terrain/landmark modules used in world().
   No browser/UI or physical-device performance claim. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto");
const {createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),reference=process.argv[2]||path.resolve(root,"../grimborn-083-coop-motion-release"),hasBaseline=fs.existsSync(reference),baseline=hasBaseline?reference:root,W=432,H=300;
const titles=["ЛЕС ПРОКЛЯТЫХ · CURSED WOOD","ПЕЩЕРА · CAVERN","КРОВАВАЯ ДЕРЕВНЯ · BLOOD VILLAGE","МЁРТВЫЕ ТОПИ · DEAD MARSH","ПЕПЕЛЬНАЯ КРЕПОСТЬ · ASH FORT","СОБОР БЕЗМОЛВИЯ · SILENT CATHEDRAL","НЕКРОПОЛЬ · NECROPOLIS","БЕЗДНА · ABYSS"];
function load(dir){
 const frame=createCanvas(W,H),c=frame.getContext("2d"),window={gameSettings:{graphics:"high",lighting:true}};
 const context=vm.createContext({document:{createElement:()=>createCanvas(1,1)},window,c,console:{log(){}},W,H,anim:0,p:{x:400,y:400},map:0,rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);},glow(){}});
 vm.runInContext("const X=x=>Math.round(W/2+x-p.x),Y=y=>Math.round(H/2+(y-p.y)*.72);",context);
 for(const f of ["src/location-geometry.js","src/location-visuals.js","terrain.js","src/visual-polish.js"]){
   let s=fs.readFileSync(path.join(dir,f),"utf8");if(f==="terrain.js")s=s.replace("window.terrainLoaded=true;","window.terrainTest={createChunk,getChunk,cache};window.terrainLoaded=true;");
   vm.runInContext(s,context,{filename:f});
 }
 const run=s=>vm.runInContext(s,context);
 const render=(m,position=[400,400],quality="high")=>{
  context.map=m;context.p.x=position[0];context.p.y=position[1];window.gameSettings.graphics=quality;
  c.clearRect(0,0,W,H);run("window.drawTerrain();LocationVisuals.world();VisualPolish.ground()");
  // Same ambient composition as engine (lighting mask), with a center
  // lantern-shaped visible aperture and fixed nighttime/cave grade.
  const sky=run("VisualPolish.ambient({r:5,g:7,b:19,a:.73})"),mask=createCanvas(W,H),d=mask.getContext("2d");
  d.fillStyle="rgba("+[sky.r,sky.g,sky.b,sky.a].join(",")+")";d.fillRect(0,0,W,H);
  d.globalCompositeOperation="destination-out";const v=d.createRadialGradient(W/2,H/2,18,W/2,H/2,142);v.addColorStop(0,"#000");v.addColorStop(.7,"#0008");v.addColorStop(1,"#0000");
  d.fillStyle=v;d.fillRect(0,0,W,H);c.drawImage(mask,0,0);
  return frame;
 };
 return {run,render,frame,window};
}
const old=load(baseline),now=load(root),sheet=createCanvas(W*2+30,8*(H+32)+18),g=sheet.getContext("2d");
g.fillStyle="#16151a";g.fillRect(0,0,sheet.width,sheet.height);g.font="bold 14px sans-serif";g.textBaseline="top";
for(let m=0;m<8;m++){
 const y=18+m*(H+32);
 g.fillStyle="#caad7d";g.fillText(titles[m]+(hasBaseline?"  BEFORE":"  REFERENCE"),8,y);g.fillText("NOCTURNE  ·  AFTER",W+20,y);
 g.drawImage(old.render(m),8,y+22);g.drawImage(now.render(m),W+20,y+22);
}
const out=process.env.MAP_PREVIEW||"/tmp/grimborn-nocturne-maps.png";fs.writeFileSync(out,sheet.toBuffer("image/png"));
const digest=cv=>crypto.createHash("sha256").update(cv.toBuffer("image/png")).digest("hex");
const test=now.window.terrainTest;
for(const quality of ["low","medium","high"]){
 const keys=[];
 for(let m=0;m<8;m++){
  const a=test.createChunk(-2,3,m,quality),b=test.createChunk(-2,3,m,quality);
  assert.equal(digest(a),digest(b),"deterministic raster");assert.equal(a.width,128);
  keys.push(digest(a));
 }
 assert.equal(new Set(keys).size,8,"different chapter floor materials");
}
const warmStart=performance.now();for(let i=0;i<48;i++)now.render(i%8);const warmMs=performance.now()-warmStart;
now.run("window.clearTerrainCache();LocationVisuals.clearCache()");
const coldStart=performance.now();now.render(0);const coldMs=performance.now()-coldStart;
const t0=performance.now();for(let i=0;i<60;i++)now.render(0);const t1=performance.now();
for(let i=0;i<100;i++)test.getChunk(i,0,i%8,"low");assert(test.cache.size<=54);
for(let m=0;m<8;m++)for(let x=0;x<6;x++)now.render(m,[x*800+400,400],"medium");
assert(now.run("LocationVisuals.cacheSize()")<=116);
now.run("window.clearTerrainCache()");
for(let i=0;i<13;i++)now.render(0,[385+i,400]);
for(let row=1;row<=3;row++)assert(test.cache.has("5:"+row+":0:high"),"next moving border row prewarmed "+row);
if(hasBaseline)assert.equal(fs.readFileSync(path.join(root,"src/location-geometry.js"),"utf8"),fs.readFileSync(path.join(baseline,"src/location-geometry.js"),"utf8"));
console.log("PASS native raster all 8 map materials ×3 grades, deterministic negative coords, bounded chunk/landmark caches, scroll-ahead cache; "+(hasBaseline?"geometry byte-identical; ":"baseline not provided; ")+"preview "+out);
console.log("Native CPU render with grade, mask & props:",(warmMs/48).toFixed(1)+"ms/map alternating; "+coldMs.toFixed(1)+"ms cold; "+((t1-t0)/60).toFixed(1)+"ms/frame warm. Not phone FPS.");
