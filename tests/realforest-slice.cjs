/* Integration screenshot and real raster asset validation at phone viewport.
   Native Canvas approximation, NOT a physical phone frame-rate metric. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{createCanvas,loadImage}=require("@napi-rs/canvas"),root=path.resolve(__dirname,"..");
(async()=>{
const files=["assets/realforest/ground.webp","assets/realforest/props.webp","assets/real-art/heavenly-hammer.webp","assets/real-art/hammer-slam.webp","assets/bosses/forest.webp","assets/bosses/marshal.webp",...["skeleton","wraith","archer","shaman"].map(k=>"src/mobs-raster/"+k+".webp")];
const loaded={};for(const file of files)loaded[file]=await loadImage(path.join(root,file));
function NativeImage(){const cv=createCanvas(1,1);Object.defineProperty(cv,"src",{set(value){const im=loaded[value];if(!im)return;cv.width=im.width;cv.height=im.height;cv.naturalWidth=im.width;cv.naturalHeight=im.height;cv.complete=true;cv.getContext("2d").drawImage(im,0,0);cv.onload?.();}});return cv;}
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storySceneCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace("document:doc,console:","document:doc,Image:NativeImage,console:");
const a=new Function("require","__dirname","createCanvas","NativeImage",h+";return load")(require,__dirname,createCanvas,NativeImage)(root,[390,844]),r=a.run;
assert.equal(r("canvas.width"),390);assert.equal(r("canvas.height"),844);
assert.equal(r("ForestBitmapArt.ground.width"),512);assert.equal(r("ForestBitmapArt.props.width"),768);
assert.deepEqual(JSON.parse(r("JSON.stringify(MobArtV2.rasterLoaded())")),[0,1,5,6]);assert(r('BossArtV2.paintedReady("forest")&&BossArtV2.paintedReady(0)'));
assert.deepEqual(JSON.parse(r("JSON.stringify(HeroArtV2.stats().realHeroIds)")),[0,2]);
const sheet=createCanvas(780,1728),g=sheet.getContext("2d");g.fillStyle="#151419";g.fillRect(0,0,780,880);
async function snapshot(label,col,row){r("render()");const cv=a.get("game"),bytes=cv.toBuffer("image/png");assert(bytes.length>25000);const frozen=await loadImage(bytes);g.drawImage(frozen,0,0,390,844,col*390,row*864+20,390,844);g.fillStyle="#e1c99b";g.font="bold 14px sans-serif";g.fillText(label,col*390+10,row*864+16);}
r('hero=0;map=0;level=0;start();map=0;p.x=350;p.y=350;time=20;anim=2.4;spawnCD=nextBoss=99999;enemies.length=0;gems.length=0;fx.length=0;WeatherState.reset(map,12345);');
for(const [i,id] of [0,1,5,6].entries())for(let j=0;j<2;j++)r(`enemies.push({type:${id},x:p.x+(${j}-.5)*68,y:p.y+${i}*42-64,hp:5000,max:5000,attackAnim:${j%3===0?.28:0},dead:false,flankLane:${j},speed:0,damage:0})`);
const before=r("JSON.stringify({enemies,p})");await snapshot("01 · Painted forest, heroes & enemies",0,0);assert.equal(r("JSON.stringify({enemies,p})"),before);
r('p.hammer=5;p.giantRank=3;evolveRunWeapon("hammer");weaponDefinitions.get("hammer").fire(enemies[4]);updateWeaponZones(.32);anim+=.32;');await snapshot("02 · Hammer descending",1,0);
r("updateWeaponZones(.12);anim+=.25;");await snapshot("03 · Real slam and debris",0,1);
r("weaponZones.length=0;enemies.length=0;clearEffects();anim+=2;enemies.push({type:0,finalGuardian:true,guardianId:'forest',big:true,x:p.x+18,y:p.y-52,hp:5000,max:5000,phase:2,dead:false,guardianPhase:2,guardianName:'Древнее древо',guardianTitle:'Хранитель',name:'Древнее древо'});");await snapshot("04 · First guardian",1,1);
fs.writeFileSync(process.env.REALFOREST_SLICE_PREVIEW||"/tmp/grimborn-realforest-slice.png",sheet.toBuffer("image/png"));
if(process.env.REALFOREST_STRESS){
 r("enemies.length=0;weaponZones.length=0;clearEffects();for(let i=0;i<120;i++){const a=i*2.39996323,d=15+Math.sqrt(i)*6;enemies.push({type:[0,1,5,6][i%4],x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,hp:500,max:500,attackAnim:i%8===0?.28:0,dead:false,flankLane:i%4,speed:0,damage:0});}");
 for(const q of ["medium","high","low","high"]){
  r("gameSettings.graphics="+JSON.stringify(q)+";resetArtDensity();render();");
  const samples=[];for(let i=0;i<25;i++){const t=performance.now();r("anim+=.017;render()");samples.push(performance.now()-t);}
  samples.sort((a,b)=>a-b);console.log("native stress",q,"120 enemies, ms/frame median",samples[12].toFixed(2),"p95",samples[23].toFixed(2),"canvas",r("canvas.width+'x'+canvas.height"));
 }
}
console.log("PASS actual integrated 390x844 raster renderer: 10 image resources + 24 hero source poses; fall and slam; real forest and first guardian; no state mutation");
})().catch(e=>{console.error(e);process.exit(1)});
