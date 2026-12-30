/* Native 2D canvas via node VM, controlled CSS viewport/DPR values. The
   renderer and asset paths are genuine; no claim of an iPhone or Safari FPS. */
const A=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas}=require("@napi-rs/canvas"),{performance}=require("perf_hooks");
const root=path.resolve(__dirname,".."),baselineCommit=process.argv[2]||"f5b8a9c",area=Number(process.argv[4]||2),moduleName={2:"VillageFloorArt",3:"SwampFloorArt"}[area],moduleFilename={2:"village-floor-art.js",3:"swamp-floor-art.js"}[area];A(moduleName);const baseline="qa-baseline",git=require("node:child_process");
const beforeFiles=Object.fromEntries(["index.html","terrain.js","src/region-mob-art.js"].map(f=>[f,git.execFileSync("git",["-C",root,"show",baselineCommit+":"+f],{encoding:"utf8",maxBuffer:128*1024*1024})]));
const readQA=(dir,f)=>dir===baseline&&beforeFiles[f]!==undefined?beforeFiles[f]:fs.readFileSync(path.join(root,f),"utf8");
function app(dir,viewport){
 const raw=fs.readFileSync(path.join(root,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
 const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);")
 .replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
 .replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
 .replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
 .replace("innerWidth:viewport[0],innerHeight:viewport[1]","innerWidth:viewport[0],innerHeight:viewport[1],devicePixelRatio:viewport[2]")
 .replace("return {run,get,storage,","return {nativeGame,run,get,storage,")
 .replace("fs.readFileSync(path.join(dir,'index.html'),'utf8')","readQA(dir,'index.html')")
 .replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readQA(dir,src[1].split('?')[0])");
 return new Function("require","__dirname","readQA",h+";return load;")(require,path.join(root,"tests"),readQA)(dir,viewport);
}
const val=(a,s)=>JSON.parse(a.run("JSON.stringify("+s+")"));
const hash=cv=>crypto.createHash("sha256").update(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data).digest("hex");
function setup(a,m,q){
 a.resetSeed();a.run(`main();hero=2;map=${m};level=0;save.campaign.unlocked.fill(true);start({cinematic:false});
 gameSettings.graphics="${q}";gameSettings.particles=true;gameSettings.lighting=true;resetArtDensity();clearTerrainCache();LocationVisuals.clearCache();spawnCD=nextBoss=9999;p.need=p.cool=1e9;p.hp=p.max=2000;var anchor=LocationGeometry.query(map,0,0,800,800,false)[0];Object.assign(p,LocationGeometry.free(map,anchor.x+anchor.w*.5,anchor.y+anchor.h+22,12));time=400;anim=400;enemies=[];render();`);
}
function measure(a,m){
 let code=`(()=>{const props=LocationGeometry.query(map,p.x-300,p.y-300,p.x+300,p.y+300,false);const rows=[];const old=c.drawImage;
 c.drawImage=function(src,...args){rows.push([src.width,src.height,args.length,args[2]||null,args[3]||null,c.imageSmoothingEnabled]);return old.call(this,src,...args)};
 drawTerrain();c.drawImage=old;return rows;})()`;
 return val(a,code);
}
function profile(a){
 return val(a,`({W,H,dpr:devicePixelRatio,cssW:innerWidth,cssH:innerHeight,w:canvas.width,h:canvas.height,artDensity,css:canvas.style.imageRendering,smoothing:c.imageSmoothingEnabled,cache:LocationVisuals.cacheSize()})`);
}
function mechanics(a){
 return val(a,`({p,time,anim,enemies:enemies.map(e=>({type:e.type,x:e.x,y:e.y,hp:e.hp,max:e.max,dead:e.dead,big:e.big,attack:e.attack,warn:e.warn})),map,level,save,W,H,geometry:LocationGeometry.query(map,p.x-300,p.y-300,p.x+300,p.y+300,false)})`);
}

const rows=[],performanceRows=[];
for(const [w,h] of (process.argv[3]==="390"?[[390,844]]:process.argv[3]==="844"?[[844,390]]:[[390,844],[844,390]])){
 const apps=[app(baseline,[w,h,3]),app(root,[w,h,3])];
 for(const m of [area])for(const q of ["high","medium","low"]){
  for(const a of apps)setup(a,m,q);
  if(q==="high"&&process.env.GB_OUTDOOR_PROOF){const out=process.env.GB_OUTDOOR_PROOF;fs.mkdirSync(out,{recursive:true});for(let i=0;i<2;i++)fs.writeFileSync(path.join(out,`${m}-${w}-${i?"after":"before"}.png`),apps[i].nativeGame.toBuffer("image/png"));}
  const old=profile(apps[0]),next=profile(apps[1]);A.deepEqual({...next,cache:old.cache},old);
  A.deepEqual(mechanics(apps[0]),mechanics(apps[1]));
  const [before,after]=apps.map(a=>measure(a,m));A.deepEqual(before,after);
  const same=hash(apps[0].nativeGame)===hash(apps[1].nativeGame);
  A.equal(same,!(m===area&&q==="high"));
  rows.push({viewport:[w,h],map:m,quality:q,nativePixelsIdentical:same,chunkDraws:before.length,backing:[next.w,next.h]});
 }
 if(process.env.GB_OUTDOOR_VISUAL_ONLY)continue;
 for(const hz of [22,60]){
  for(const a of apps){setup(a,area,"high");a.run(`for(let i=0;i<36;i++)spawn();p.hp=p.max=50000;mx=.7;my=.2;for(let i=0;i<8;i++){update(1/${hz});render();}`);}
  const times=[0,0],cold=[0,0],warm=[0,0];
  for(let batch=0;batch<4;batch++)for(const i of (batch%2?[1,0]:[0,1])){
   let t=performance.now();apps[i].run(`clearTerrainCache();drawTerrain()`);cold[i]+=performance.now()-t;
   t=performance.now();apps[i].run(`for(let j=0;j<20;j++)drawTerrain()`);warm[i]+=performance.now()-t;
   t=performance.now();apps[i].run(`for(let j=0;j<6;j++){update(1/${hz});render();}`);times[i]+=performance.now()-t;
  }
  A.deepEqual(mechanics(apps[0]),mechanics(apps[1]));
  performanceRows.push({viewport:[w,h],hz,crowd:apps[1].run("enemies.filter(e=>!e.dead).length"),nativeFrames:24,coldTerrainMS:cold,warmTerrainMS:warm,fullRenderMS:times,mechanicsExact:true});
 }
}
// Exact adjacent texels at the mirrored macrotexture seams, independent of
// the game camera and of the map's sparse overlay decorations.
const vm=require("node:vm"),ctx1={document:{createElement:()=>createCanvas(1,1)},atob};vm.createContext(ctx1);
vm.runInContext(fs.readFileSync(path.join(root,"src",moduleFilename),"utf8")+";this.art="+moduleName,ctx1);
function seam(axis,n){const cv=createCanvas(axis==="x"?512:256,axis==="y"?512:256),g=cv.getContext("2d");g.scale(2,2);
ctx1.art.drawChunk(g,axis==="x"?n:1,axis==="y"?n:1);g.translate(axis==="x"?128:0,axis==="y"?128:0);ctx1.art.drawChunk(g,axis==="x"?n+1:1,axis==="y"?n+1:1,axis==="x"?256:0,axis==="y"?256:0);
const a=g.getImageData(axis==="x"?255:0,axis==="y"?255:0,axis==="x"?1:256,axis==="y"?1:256).data;
const b=g.getImageData(axis==="x"?256:0,axis==="y"?256:0,axis==="x"?1:256,axis==="y"?1:256).data;
A.deepEqual(a,b);
}
for(const axis of ["x","y"])for(const n of [-4,-1,2,5])seam(axis,n);
console.log(JSON.stringify({rows,performanceRows,mirroredSeamsExact:8,deviceNativeClaim:false},null,2));
