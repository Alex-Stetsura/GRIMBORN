/* Integration screenshot and real raster asset validation at phone viewport.
   Native Canvas approximation, NOT a physical phone frame-rate metric. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{createCanvas,loadImage}=require("@napi-rs/canvas"),root=path.resolve(__dirname,"..");
(async()=>{
const files=["assets/realforest/ravine-stream.webp","assets/realforest/ground-regions.webp","assets/realforest/props-regions.webp","assets/realforest/bridge-stone.webp","assets/realforest/landmarks-props.webp","assets/realforest/landmarks-scenes.webp","assets/realforest/landmarks-arena.webp","assets/realforest/landmarks-stains.webp","assets/realcave/ground.webp","assets/realcave/props.webp","assets/realforest/ground-wild.webp","assets/realforest/props-wild.webp","assets/realforest/bridge-ew.webp","assets/realforest/ground-depth.webp","assets/realforest/props-depth.webp","assets/realforest/ground.webp","assets/realforest/props.webp","assets/real-art/heavenly-hammer.webp","assets/real-art/hammer-slam.webp","assets/bosses/forest.webp","assets/bosses/marshal.webp",...["skeleton","wraith","archer","shaman"].map(k=>"src/mobs-raster/"+k+".webp")];
const loaded={};for(const file of files)loaded[file]=await loadImage(path.join(root,file));
function NativeImage(){const cv=createCanvas(1,1);Object.defineProperty(cv,"src",{set(value){const im=loaded[value];if(!im)return;cv.width=im.width;cv.height=im.height;cv.naturalWidth=im.width;cv.naturalHeight=im.height;cv.complete=true;cv.getContext("2d").drawImage(im,0,0);cv.onload?.();}});return cv;}
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storySceneCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace("document:doc,console:","document:doc,Image:NativeImage,console:");
const load=new Function("require","__dirname","createCanvas","NativeImage",h+";return load")(require,__dirname,createCanvas,NativeImage);
const dir=process.argv[2]==="baseline"?path.resolve(root,"../grimborn-107-forest-integration"):root,a=load(dir,[390,844]),r=a.run;
const q=process.argv[3]||"medium";
r(`hero=0;map=0;level=0;start();map=0;time=20;anim=2.4;spawnCD=nextBoss=99999;enemies.length=0;gems.length=0;fx.length=0;WeatherState.reset(map,12345);setWorldArtStyle("depth");p.x=2130;p.y=-1220;gameSettings.graphics="${q}";resetArtDensity();render()`);
r("enemies.length=0;weaponZones.length=0;clearEffects();for(let i=0;i<36;i++){const a=i*2.39996323,d=15+Math.sqrt(i)*6;enemies.push({type:[0,1,5,6][i%4],x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,hp:500,max:500,attackAnim:i%8===0?.28:0,dead:false,flankLane:i%4,speed:0,damage:0});}");
r("render()");
const samples=[];for(let i=0;i<6;i++){const t=performance.now();r("anim+=.017;render()");samples.push(performance.now()-t);}
samples.sort((a,b)=>a-b);
console.log("native stress",process.argv[2]||"wild",q,"36 enemies, ms/frame median",((samples[2]+samples[3])/2).toFixed(2),"maximum",samples[5].toFixed(2),"canvas",r("canvas.width+'x'+canvas.height"));
})().catch(e=>{console.error(e);process.exit(1)});
