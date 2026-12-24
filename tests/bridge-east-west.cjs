/* Integration screenshot and real raster asset validation at phone viewport.
   Native Canvas approximation, NOT a physical phone frame-rate metric. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{createCanvas,loadImage}=require("@napi-rs/canvas"),root=path.resolve(__dirname,"..");
(async()=>{
const files=["assets/realforest/bridge-ew.webp","assets/realforest/ground-depth.webp","assets/realforest/props-depth.webp","assets/realforest/ground.webp","assets/realforest/props.webp","assets/real-art/heavenly-hammer.webp","assets/real-art/hammer-slam.webp","assets/bosses/forest.webp","assets/bosses/marshal.webp",...["skeleton","wraith","archer","shaman"].map(k=>"src/mobs-raster/"+k+".webp")];
const loaded={};for(const file of files)loaded[file]=await loadImage(path.join(root,file));
function NativeImage(){const cv=createCanvas(1,1);Object.defineProperty(cv,"src",{set(value){const im=loaded[value];if(!im)return;cv.width=im.width;cv.height=im.height;cv.naturalWidth=im.width;cv.naturalHeight=im.height;cv.complete=true;cv.getContext("2d").drawImage(im,0,0);cv.onload?.();}});return cv;}
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storySceneCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace("document:doc,console:","document:doc,Image:NativeImage,console:");
const load=new Function("require","__dirname","createCanvas","NativeImage",h+";return load")(require,__dirname,createCanvas,NativeImage);
const baseline=process.argv[2]||path.resolve(root,"../grimborn-096-gothic-sync-stage"),a=load(root,[390,844]),old=load(baseline,[390,844]),r=a.run;
assert.equal(r("canvas.width"),390);assert.equal(r("canvas.height"),844);
assert(r('ForestBitmapArt["bridge-ew"].width>0'));
for(let m=1;m<8;m++)assert.equal(r(`JSON.stringify(LocationGeometry.cell(${m},1,1))`),old.run(`JSON.stringify(LocationGeometry.cell(${m},1,1))`));
const b=JSON.parse(r('JSON.stringify(LocationGeometry.cell(0,0,0).objects.find(o=>o.kind==="bridge"))'));
const mx=b.x+b.w/2,my=b.y+b.h/2;
assert(r('LocationGeometry.cell(0,0,0).blocks.filter(o=>o.kind==="bridgeRail").length===2'));
for(const dx of [-50,50])for(const dy of [-70,70])assert(r(`LocationGeometry.blocked(0,${mx+dx},${my+dy},12)`),"bank rail extension is solid");
// Both player and full boss radius can move horizontally across the entire crossing.
// Adjacent streams prohibit moving vertically through each rail.
for(const radius of [12,24]){
 for(const sign of [-1,1]){
  const cross=r(`(()=>{const q={x:${mx+sign*80},y:${my}};LocationGeometry.move(0,q,${-sign*160},0,${radius});return Math.abs(q.x-${mx-sign*80})<.01})()`);
  assert(cross,"east-west crossing both directions radius "+radius);
  const hits=r(`(()=>{const q={x:${mx},y:${my}};LocationGeometry.move(0,q,0,${sign*100},${radius});return !LocationGeometry.blocked(0,q.x,q.y,${radius})&&Math.abs(q.y-${my})<65})()`);
  assert(hits,"north/south rail backed by blocked stream");
 }
}
const sheet=createCanvas(780,864),g=sheet.getContext("2d");g.fillStyle="#151419";g.fillRect(0,0,780,864);
for(const [app,col,label] of [[old,0,"0.8.3 BEFORE"],[a,1,"EAST-WEST BRIDGE"]]){
 app.run(`hero=0;map=0;level=0;start();map=0;time=20;anim=2.4;spawnCD=nextBoss=99999;enemies.length=0;gems.length=0;fx.length=0;WeatherState.reset(map,12345);setWorldArtStyle("depth");p.x=${mx};p.y=${my};render()`);
 g.drawImage(app.get("game"),0,0,390,844,col*390,20,390,844);
 g.fillStyle="#e1c99b";g.font="bold 14px sans-serif";g.fillText(label,col*390+10,16);
}
fs.writeFileSync("/tmp/grimborn-bridge-east-west.png",sheet.toBuffer("image/png"));
console.log("PASS actual 390x844 renderer, both crossing directions radii 12/24, both rails backed by colliders, other seven maps byte-identical");
})().catch(e=>{console.error(e);process.exit(1)});
