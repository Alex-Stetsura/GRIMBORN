/* Native software raster timing of actual production entry scripts.
 * Separate process per configuration, real native Image (not a canvas proxy).
 * This is not a physical phone frame rate. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{createCanvas,Image}=require("@napi-rs/canvas");
const root=path.resolve(process.argv[2]||path.resolve(__dirname,"..")),quality=process.argv[3]||"medium",count=Number(process.argv[4]||30),n=Number(process.argv[5]||18);
const setter=Object.getOwnPropertyDescriptor(Image.prototype,"src").set,assets=[],contexts=new WeakMap();
let allocationCount=0;
const instrument=process.env.FOREST_PROFILE==="1";
function NativeImage(){const im=new Image();Object.defineProperty(im,"src",{set(value){const f=path.join(root,String(value));if(fs.existsSync(f)){assets.push(String(value));setter.call(im,fs.readFileSync(f));}}});return im;}
function trackedCanvas(){const cv=createCanvas(1,1);allocationCount++;return cv;}
let h=fs.readFileSync(path.join(root,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storySceneCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace("document:doc,console:","document:doc,Image:NativeImage,perfNow:()=>performance.now(),console:");
if(instrument)h=h.replace("  run(code);",`  if(src&&src[1].split('?')[0]==='src/renderer.js'){
   code=code.replace('const renderEnemies=useDepth?enemies.slice().sort((a,b)=>a.y-b.y):enemies;','const sortStart=perfNow();const renderEnemies=useDepth?enemies.slice().sort((a,b)=>a.y-b.y):enemies;perfRec.sort+=perfNow()-sortStart;');
   code=code.replace('MobArtV2.draw(e,x,y)','profileMob(e,x,y)');
   code=code.replace('LocationVisuals.world();','{const at=perfNow();LocationVisuals.world();perfRec.land+=perfNow()-at;}');
  }run(code);`);
const load=new Function("require","__dirname","createCanvas","NativeImage",h+";return load")(require,path.join(root,"tests"),trackedCanvas,NativeImage);
const stat=a=>{a=[...a].sort((a,b)=>a-b);return {median:+(a.length%2?a[(a.length-1)/2]:(a[a.length/2]+a[a.length/2-1])/2).toFixed(3),p95:+a[Math.ceil(.95*a.length)-1].toFixed(3),max:+a.at(-1).toFixed(3),samples:a.length};};
const memory=()=>{const m=process.memoryUsage();return Object.fromEntries(Object.entries(m).map(([k,v])=>[k,+((v/1048576).toFixed(2))]));};
(async()=>{
const a=load(root,[390,844]),r=a.run;
await new Promise(resolve=>setTimeout(resolve,80));
assert(r("ForestBitmapArt['ground-wild']?.width===1024&&ForestBitmapArt['props-wild']?.width>0"));
assert.equal(r("MobArtV2.rasterLoaded().length"),7);
r(`hero=0;map=0;level=0;start();map=0;time=20;anim=2.4;spawnCD=nextBoss=99999;enemies.length=0;gems.length=0;fx.length=0;WeatherState.reset(map,12345);setWorldArtStyle("depth");p.x=540;p.y=530;gameSettings.graphics="${quality}";resetArtDensity();`);
r(`for(let i=0;i<${count};i++){const angle=i*2.39996323,d=15+Math.sqrt(i)*6;enemies.push({type:[0,1,2,3,4,5,6][i%7],x:p.x+Math.cos(angle)*d,y:p.y+Math.sin(angle)*d,hp:500,max:500,attackAnim:i%8===0?.28:0,dead:false,flankLane:i%4,speed:0,damage:0});}`);
r('const perfRec={world:0,terrain:0,lighting:0,sort:0,mob:0,land:0};function profileMob(e,x,y){const at=perfNow();const result=MobArtV2.draw(e,x,y);perfRec.mob+=perfNow()-at;return result;}const perfWorld=world,perfTerrain=window.drawTerrain,perfLight=lighting;world=function(){let s=perfNow();perfWorld();perfRec.world+=perfNow()-s;};window.drawTerrain=function(){let s=perfNow();perfTerrain();perfRec.terrain+=perfNow()-s;};lighting=function(){let s=perfNow();perfLight();perfRec.lighting+=perfNow()-s;};');
const take=()=>{r('perfRec.world=perfRec.terrain=perfRec.lighting=perfRec.sort=perfRec.mob=perfRec.land=0;anim+=.017;');const start=performance.now();r('render()');const end=performance.now();const rec=JSON.parse(r('JSON.stringify(perfRec)'));return {total:end-start,...rec,lights:r('lights.length'),alloc:allocationCount};};
const scene=JSON.parse(r('JSON.stringify({W,H,w:canvas.width,h:canvas.height,artDensity,count:enemies.length,asset:MobArtV2.rasterLoaded(),light:LightAtlas.stats()})'));
const mem={start:memory()},cold=[],warm=[],scroll=[];for(let i=0;i<3;i++){r('clearTerrainCache()');cold.push(take());}mem.cold=memory();
for(let i=0;i<3;i++)take();
for(let i=0;i<n;i++)warm.push(take());mem.warm=memory();
for(let i=0;i<n;i++){r('p.x+=16;p.y+=5;');scroll.push(take());}mem.scroll=memory();
const summarize=rows=>Object.fromEntries((instrument?['total','world','terrain','lighting','sort','mob','land']:['total','world','terrain','lighting']).map(k=>[k,stat(rows.map(a=>a[k]))]));
console.log(JSON.stringify({root,quality,count,scene,assets:assets.length,cold:summarize(cold),warm:summarize(warm),scroll:summarize(scroll),mem,allocations:allocationCount,lightMax:Math.max(...cold.concat(warm,scroll).map(a=>a.lights)),lightAtlas:r('JSON.stringify(LightAtlas.stats())'),cacheMob:r('MobArtV2.cacheSize()'),cacheLand:r('LocationVisuals.cacheSize()'),nativeSoftwareRaster:true},null,2));
})().catch(e=>{console.error(e);process.exit(1);});
