/* Integration screenshot and real raster asset validation at phone viewport.
   Native Canvas approximation, NOT a physical phone frame-rate metric. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{createCanvas,loadImage}=require("@napi-rs/canvas"),root=path.resolve(__dirname,"..");
(async()=>{
const files=["assets/realforest/landmarks-stains.webp","assets/realforest/landmarks-props.webp","assets/realforest/landmarks-scenes.webp","assets/realforest/landmarks-arena.webp","assets/realcave/ground.webp","assets/realcave/props.webp","assets/realforest/ground-wild.webp","assets/realforest/props-wild.webp","assets/realforest/bridge-ew.webp","assets/realforest/ground-depth.webp","assets/realforest/props-depth.webp","assets/realforest/ground.webp","assets/realforest/props.webp","assets/real-art/heavenly-hammer.webp","assets/real-art/hammer-slam.webp","assets/bosses/forest.webp","assets/bosses/marshal.webp",...["skeleton","wraith","archer","shaman"].map(k=>"src/mobs-raster/"+k+".webp")];
const loaded={};for(const file of files)loaded[file]=await loadImage(path.join(root,file));
function NativeImage(){const cv=createCanvas(1,1);Object.defineProperty(cv,"src",{set(value){const im=loaded[value];if(!im)return;cv.width=im.width;cv.height=im.height;cv.naturalWidth=im.width;cv.naturalHeight=im.height;cv.complete=true;cv.getContext("2d").drawImage(im,0,0);cv.onload?.();}});return cv;}
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storySceneCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace("document:doc,console:","document:doc,Image:NativeImage,console:");
const load=new Function("require","__dirname","createCanvas","NativeImage",h+";return load")(require,__dirname,createCanvas,NativeImage);
const baseline=process.argv[2]||path.resolve(root,"../grimborn-105-cave-mobs-stage"),a=load(root,[390,844]),old=load(baseline,[390,844]),r=a.run;
assert.equal(r("canvas.width"),390);assert.equal(r("canvas.height"),844);
assert.deepEqual(JSON.parse(r("JSON.stringify(ForestLandmarks.stats().assets)")),{props:true,scenes:true,arena:true,stains:true});
const scenes=[
 ["ПОГРЕБАЛЬНЫЙ ОГОНЬ", "startNormalRun();updateRunIntroduction(1.23);anim=2.4;"],
 ["АЛТАРЬ / ЗНАМЯ / ТАЙНИК", "start();p.x=0;p.y=0;Object.assign(sideQuest,LocationGeometry.free(0,p.x-45,p.y-100,30));sideQuest.discovered=true;Object.assign(sideSecret,LocationGeometry.free(0,p.x+50,p.y+113,25));sideSecret.discovered=true;altar={...LocationGeometry.free(0,p.x+48,p.y-40,30),used:false};"],
 ["ЛАГЕРЬ БЕЖЕНЦЕВ", "start();p.x=0;p.y=0;placeRandomEncounter(0,p.x+40,p.y-70);"],
 ["МОРБИУС · СЮЖЕТНАЯ ТОЧКА", "save.morbiusHero=false;start();p.x=morbiusPoint.x+34;p.y=morbiusPoint.y+20;"],
 ["МОРБИУС · ДУЭЛЬ", "save.morbiusHero=false;start();p.x=morbiusPoint.x+140;p.y=morbiusPoint.y+70;startMorbiusEncounter();"],
 ["ИСПЫТАНИЕ / ПОРТАЛ", "start();p.x=120;p.y=120;challengeDiscovery={...LocationGeometry.free(0,p.x-48,p.y-66,30),enemy:null,defeated:false};portal={x:p.x+48,y:p.y+80};"],
 ["ХРАНИТЕЛЬ · КРАЙ АРЕНЫ", "start();time=1800;spawnFinalGuardian();p.x=GuardianArena.snapshot().x+430;p.y=GuardianArena.snapshot().y;"]
];
const sheet=createCanvas(780,scenes.length*864),g=sheet.getContext("2d");g.fillStyle="#151419";g.fillRect(0,0,780,sheet.height);
for(const [row,[label,setup]] of scenes.entries()){
 for(const [app,col,ver] of [[old,0,"0.8.5"],[a,1,"LANDMARKS"]]){
  const rr=app.run;rr("main();hero=0;map=0;level=0;setWorldArtStyle('depth');"+setup);
  rr("time=state==='intro'?0:20;anim=2.4;spawnCD=nextBoss=99999;gems.length=0;fx.length=0;WeatherState.reset(map,12345);");
  const state='JSON.stringify({enemies,p,time,state,altar,funeralCamp,runIntroduction,sideQuest,sideSecret,challengeDiscovery,randomEncounter,portal,morbiusFight})',before=rr(state);
  rr("render()");assert.equal(rr(state),before,"art does not alter game state");
  g.drawImage(app.get("game"),0,0,390,844,col*390,row*864+20,390,844);
  g.fillStyle="#e1c99b";g.font="bold 12px sans-serif";g.fillText(ver+" · "+label,col*390+10,row*864+15);
 }
}
fs.writeFileSync("/tmp/grimborn-forest-landmarks.png",sheet.toBuffer("image/png"));
assert.equal(fs.readFileSync(path.join(root,"src/location-geometry.js"),"utf8"),fs.readFileSync(path.join(baseline,"src/location-geometry.js"),"utf8"));
assert(r("ForestLandmarks.stats().size>0&&ForestLandmarks.stats().size<=32"));
r("for(let i=0;i<80;i++)ForestLandmarks.fire(50,50,1,16+i)");
assert(r("ForestLandmarks.stats().size===32"),"bounded sprite LRU under 80 variant sizes");
for(let m=1;m<8;m++){r("map="+m);assert(!r("ForestLandmarks.ready()"));}
r("map=0;setWorldArtStyle('painted')");assert(!r("ForestLandmarks.ready()"));r("setWorldArtStyle('depth')");assert(r("ForestLandmarks.ready()"));
console.log("PASS actual 390x844 forest landmark scenes, real raster assets, visual-only immutable state, all geometry byte-identical, 32-cache, maps 2-8 and painted mode unchanged");
})().catch(e=>{console.error(e);process.exit(1)});
