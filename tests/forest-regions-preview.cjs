/* Integration screenshot and real raster asset validation at phone viewport.
   Native Canvas approximation, NOT a physical phone frame-rate metric. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{createCanvas,loadImage}=require("@napi-rs/canvas"),root=path.resolve(__dirname,"..");
(async()=>{
const files=["assets/realforest/ravine-stream.webp","assets/realforest/ground-regions.webp","assets/realforest/props-regions.webp","assets/realforest/bridge-stone.webp","assets/realforest/landmarks-stains.webp","assets/realforest/landmarks-props.webp","assets/realforest/landmarks-scenes.webp","assets/realforest/landmarks-arena.webp","assets/realcave/ground.webp","assets/realcave/props.webp","assets/realforest/ground-wild.webp","assets/realforest/props-wild.webp","assets/realforest/bridge-ew.webp","assets/realforest/ground-depth.webp","assets/realforest/props-depth.webp","assets/realforest/ground.webp","assets/realforest/props.webp","assets/real-art/heavenly-hammer.webp","assets/real-art/hammer-slam.webp","assets/bosses/forest.webp","assets/bosses/marshal.webp",...["skeleton","wraith","archer","shaman"].map(k=>"src/mobs-raster/"+k+".webp")];
const loaded={};for(const file of files)loaded[file]=await loadImage(path.join(root,file));
function NativeImage(){const cv=createCanvas(1,1);Object.defineProperty(cv,"src",{set(value){const im=loaded[value];if(!im)return;cv.width=im.width;cv.height=im.height;cv.naturalWidth=im.width;cv.naturalHeight=im.height;cv.complete=true;cv.getContext("2d").drawImage(im,0,0);cv.onload?.();}});return cv;}
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storySceneCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace("document:doc,console:","document:doc,Image:NativeImage,console:");
const load=new Function("require","__dirname","createCanvas","NativeImage",h+";return load")(require,__dirname,createCanvas,NativeImage);
const baseline=process.argv[2]||path.resolve(root,"../grimborn-107-forest-integration"),a=load(root,[390,844]),old=load(baseline,[390,844]),r=a.run;
assert.equal(r("canvas.width"),390);assert.equal(r("canvas.height"),844);
assert.equal(r('ForestBitmapArt["ground-regions"].width'),1024);
assert.equal(r('ForestBitmapArt["props-regions"].width'),768);
assert.equal(r('ForestBitmapArt["bridge-stone"].width'),512);assert(r('ForestBitmapArt["ravine-stream"].width>0'));
const scenes=[
 [0,"ДРЕВНИЙ ЛЕС",[260,345]],
 [1,"ГОТИЧЕСКИЕ РУИНЫ",[2130,-1220]],
 [2,"СТАРОЕ КЛАДБИЩЕ",[250,2770]],
 [3,"СКАЛИСТЫЙ ОВРАГ",[-2000,400]]
];
const sheet=createCanvas(780,scenes.length*864),g=sheet.getContext("2d");g.fillStyle="#151419";g.fillRect(0,0,780,sheet.height);
for(const [row,label,position] of scenes){
 assert.equal(r("ForestRegions.id("+position.join(",")+")"),row,label+" real regional field");
 for(const [app,col,ver] of [[old,0,"0.8.6"],[a,1,"REGION"]]){
  const rr=app.run;rr("main();hero=0;map=0;level=0;setWorldArtStyle('depth');start();p.x="+position[0]+";p.y="+position[1]+";time=20;anim=2.4;spawnCD=nextBoss=99999;enemies.length=0;gems.length=0;fx.length=0;WeatherState.reset(map,12345);");
  if(row===1)for(const [i,id] of [0,1,5,6].entries())for(let j=0;j<2;j++)rr(`enemies.push({type:${id},x:p.x-12+(${j}-.5)*58,y:p.y+${i}*42-64,hp:5000,max:5000,attackAnim:${j%3===0?.28:0},dead:false,flankLane:${j},speed:0,damage:0})`);
  const state='JSON.stringify({enemies,p,time,state,altar,funeralCamp,sideQuest,sideSecret,challengeDiscovery,randomEncounter,portal,morbiusFight})',before=rr(state);
  rr("render()");assert.equal(rr(state),before,"art does not alter game state");
  g.drawImage(app.get("game"),0,0,390,844,col*390,row*864+20,390,844);
  g.fillStyle="#e1c99b";g.font="bold 12px sans-serif";g.fillText(ver+" · "+label,col*390+10,row*864+15);
 }
}
fs.writeFileSync("/tmp/grimborn-forest-regions.png",sheet.toBuffer("image/png"));
assert.equal(fs.readFileSync(path.join(root,"src/location-geometry.js"),"utf8"),fs.readFileSync(path.join(baseline,"src/location-geometry.js"),"utf8"));
assert(r("LocationVisuals.regionCacheSize()>0&&LocationVisuals.regionCacheSize()<=48"));
r("for(let i=0;i<80;i++)LocationVisuals.draw({map:0,kind:'tree',x:-1800,y:500,w:35+i*2,h:32,variant:i%4})");
assert(r("LocationVisuals.regionCacheSize()===48"),"bounded sprite LRU under 80 variant sizes");
const bridge=JSON.parse(r('JSON.stringify(LocationGeometry.cell(0,-3,0).objects.find(o=>o.kind==="bridge"))'));
assert.equal(r(`ForestRegions.id(${bridge.x+bridge.w/2},${bridge.y+bridge.h/2})`),3);
const mx=bridge.x+bridge.w/2,my=bridge.y+bridge.h/2;
for(const radius of [12,24])for(const sign of [-1,1]){
 const cross=r(`(()=>{const q={x:${mx+sign*50},y:${my}};LocationGeometry.move(0,q,${-sign*100},0,${radius});return Math.abs(q.x-(${mx-sign*50}))<.01})()`);
 assert(cross,"stone bridge east-west both directions");
 const hit=r(`(()=>{const q={x:${mx},y:${my}};LocationGeometry.move(0,q,0,${sign*100},${radius});return !LocationGeometry.blocked(0,q.x,q.y,${radius})&&Math.abs(q.y-(${my}))<65})()`);
 assert(hit,"stone bridge north/south rails remain blocked");
}
console.log("PASS actual 390x844 four forest districts, region classification, real raster assets, immutable actor state, byte-identical geometry, 48-cache and stone bridge crossing radii 12/24");
})().catch(e=>{console.error(e);process.exit(1)});
