/* Integration screenshot and real raster asset validation at phone viewport.
   Native Canvas approximation, NOT a physical phone frame-rate metric. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{createCanvas,loadImage}=require("@napi-rs/canvas"),root=path.resolve(__dirname,"..");
(async()=>{
const files=["assets/realcave/ground.webp","assets/realcave/props.webp","assets/realforest/ground-wild.webp","assets/realforest/props-wild.webp","assets/realforest/bridge-ew.webp","assets/realforest/ground-depth.webp","assets/realforest/props-depth.webp","assets/realforest/ground.webp","assets/realforest/props.webp","assets/real-art/heavenly-hammer.webp","assets/real-art/hammer-slam.webp","assets/bosses/forest.webp","assets/bosses/marshal.webp",...["skeleton","wraith","archer","shaman"].map(k=>"src/mobs-raster/"+k+".webp")];
const loaded={};for(const file of files)loaded[file]=await loadImage(path.join(root,file));
function NativeImage(){const cv=createCanvas(1,1);Object.defineProperty(cv,"src",{set(value){const im=loaded[value];if(!im)return;cv.width=im.width;cv.height=im.height;cv.naturalWidth=im.width;cv.naturalHeight=im.height;cv.complete=true;cv.getContext("2d").drawImage(im,0,0);cv.onload?.();}});return cv;}
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storySceneCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace("document:doc,console:","document:doc,Image:NativeImage,console:");
const load=new Function("require","__dirname","createCanvas","NativeImage",h+";return load")(require,__dirname,createCanvas,NativeImage);
const baseline=process.argv[2]||path.resolve(root,"../grimborn-101-hero-labels"),a=load(root,[390,844]),old=load(baseline,[390,844]),r=a.run;
assert.equal(r("canvas.width"),390);assert.equal(r("canvas.height"),844);
assert.equal(r('CaveBitmapArt.ground.width'),1024);assert.equal(r('CaveBitmapArt.props.width'),768);
const sheet=createCanvas(780,3*864),g=sheet.getContext("2d");g.fillStyle="#151419";g.fillRect(0,0,780,sheet.height);
for(const [row,position] of [[0,[400,365]],[1,[555,300]],[2,[275,420]]]){
 for(const [app,col,label] of [[old,0,"0.8.4 CAVERN"],[a,1,"REAL CAVERN DEPTH"]]){
  const rr=app.run;rr(`hero=0;map=1;level=0;start();map=1;time=20;anim=2.4;spawnCD=nextBoss=99999;enemies.length=0;gems.length=0;fx.length=0;WeatherState.reset(map,12345);setWorldArtStyle("depth");p.x=${position[0]};p.y=${position[1]};`);
  if(row===1)for(const [i,id] of [0,1,5,6].entries())for(let j=0;j<2;j++)rr(`enemies.push({type:${id},x:p.x-12+(${j}-.5)*58,y:p.y+${i}*42-64,hp:5000,max:5000,attackAnim:${j%3===0?.28:0},dead:false,flankLane:${j},speed:0,damage:0})`);
  const before=rr("JSON.stringify({enemies,p})");rr("render()");assert.equal(rr("JSON.stringify({enemies,p})"),before);
  g.drawImage(app.get("game"),0,0,390,844,col*390,row*864+20,390,844);
  g.fillStyle="#e1c99b";g.font="bold 14px sans-serif";g.fillText(label,col*390+10,row*864+16);
 }
}
fs.writeFileSync("/tmp/grimborn-cave-depth.png",sheet.toBuffer("image/png"));
assert.equal(fs.readFileSync(path.join(root,"src/location-geometry.js"),"utf8"),fs.readFileSync(path.join(baseline,"src/location-geometry.js"),"utf8"),"geometry exact across all eight chapters");
assert(r("LocationVisuals.caveCacheSize()>0&&LocationVisuals.caveCacheSize()<=48"),"warm prop cache populated and bounded");
r("for(let i=0;i<80;i++)LocationVisuals.draw({map:1,kind:'caveWall',x:10,y:10,w:50+i*3,h:52,variant:i%4})");
assert(r("LocationVisuals.caveCacheSize()===48"),"prop atlas capped at 48 even with novel sizes");

console.log("PASS actual 390x844 cave depth scenes, bitmap loading, no actor mutation, all geometry byte-identical");
})().catch(e=>{console.error(e);process.exit(1)});
