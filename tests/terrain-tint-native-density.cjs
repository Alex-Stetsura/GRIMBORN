/* Native 2D canvas via node VM, controlled CSS viewport/DPR values. The
   renderer and asset paths are genuine; no claim of an iPhone or Safari FPS. */
const A=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas}=require("@napi-rs/canvas"),{performance}=require("perf_hooks");
const root=path.resolve(__dirname,".."),baseline=process.argv[2];A(baseline,"exact baseline checkout required");
function app(dir,viewport){
 const raw=fs.readFileSync(path.join(dir,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
 const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);")
 .replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
 .replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
 .replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
 .replace("innerWidth:viewport[0],innerHeight:viewport[1]","innerWidth:viewport[0],innerHeight:viewport[1],devicePixelRatio:viewport[2]")
 .replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
 return new Function("require","__dirname",h+";return load;")(require,path.join(dir,"tests"))(dir,viewport);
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
 return val(a,`({p,time,anim,enemies:enemies.map(e=>({type:e.type,x:e.x,y:e.y,hp:e.hp,max:e.max,dead:e.dead,big:e.big,attack:e.attack,warn:e.warn})),map,level,save,W,H})`);
}
let rows=[],performanceRows=[],allMaps=[],shots=0;const board=createCanvas(780,844),bg=board.getContext("2d");
for(const [w,h] of [[390,844],[844,390]])for(const dpr of [1,2,3]){
 const apps=[app(baseline,[w,h,dpr]),app(root,[w,h,dpr])];
 for(const q of ["high","medium","low"]){
  const area=w===390?0:4;
  for(const a of apps)setup(a,area,q);
  const old=profile(apps[0]),next=profile(apps[1]);A.deepEqual({...next,cache:old.cache},old);
  A(next.w*next.h<=700000&&next.W===Math.ceil(w/2)&&next.H===Math.ceil(h/2));
  A(next.css===(q==="low"?"pixelated":"auto"));
  A.deepEqual(mechanics(apps[0]),mechanics(apps[1]));
  const [before,after]=apps.map(a=>measure(a,area));A(before.length>0&&before.length===after.length);
  for(let i=0;i<before.length;i++){
   A.deepEqual(after[i].slice(2,5),before[i].slice(2,5));
   A.equal(after[i][0],before[i][0]);A.equal(after[i][1],before[i][1]);
  }
  const oldHash=hash(apps[0].nativeGame),newHash=hash(apps[1].nativeGame);
  if(q==="high")A.notEqual(oldHash,newHash);else A.equal(oldHash,newHash);
  for(const a of apps)a.run("for(let i=0;i<10;i++)sampleArtDensity(30);");
  const [oldSlow,nextSlow]=apps.map(profile);A.deepEqual({...nextSlow,cache:oldSlow.cache},oldSlow);
  if(q==="high"){A(nextSlow.w===w&&nextSlow.h===h);A(nextSlow.w*nextSlow.h===w*h);}
  if(q==="medium"){A(nextSlow.artDensity===1&&nextSlow.css==="auto");}
  if(q==="low")A(nextSlow.artDensity===1&&nextSlow.css==="pixelated");
  rows.push({viewport:[w,h],dpr,quality:q,backing:[next.w,next.h],css:next.css,slowBacking:[nextSlow.w,nextSlow.h],sourceScale:q==="high"?2:1,tiles:before.length,nativePixelComparison:q==="high"?"different":"identical"});
  if(q==="high"&&w===390&&dpr===3){for(let i=0;i<2;i++){bg.drawImage(apps[i].nativeGame,i*390,0,390,844);bg.fillStyle="#eee1b7";bg.font="bold 16px sans-serif";bg.fillText(i?"Плавная фактура земли":"TEST.88 · сетка земли",i*390+10,25);}shots++;}
 }
 // Real seeded ordinary mobs, updates and renders, warm cache. CPU elapsed
 // timings only; no phone FPS or GPU/Safari performance claim.
 for(const a of apps){setup(a,2,"high");a.run(`for(let i=0;i<36;i++)spawn();p.hp=p.max=50000;mx=.7;my=.2;for(let i=0;i<8;i++){update(1/60);render();}`);}
 const times=[0,0];
 for(let batch=0;batch<6;batch++)for(const i of (batch%2?[1,0]:[0,1])){const t=performance.now();apps[i].run("for(let i=0;i<6;i++){update(1/60);render();}");times[i]+=performance.now()-t;}
 A.deepEqual(mechanics(apps[0]),mechanics(apps[1]));
 const px=apps[1].run("LocationVisuals.cacheSize()");A(px<=116);
 performanceRows.push({viewport:[w,h],dpr,frames:36,actualCrowd:apps[1].run("enemies.filter(e=>!e.dead).length"),baselineMS:times[0],candidateMS:times[1],cacheObjects:px,mechanicsExact:true});
}
const a=app(baseline,[390,844,3]),b=app(root,[390,844,3]);
for(let m=0;m<8;m++){
 for(const x of [a,b])setup(x,m,"high");
 const before=measure(a,m),after=measure(b,m);
 A(before.length===after.length&&before.length>0);
 for(let i=0;i<before.length;i++){A.deepEqual(before[i],after[i],"exact original texture size");}A.notEqual(hash(a.nativeGame),hash(b.nativeGame));allMaps.push({map:m,draws:before.length,sourceDimensionsUnchanged:true});
 // Move across a number of deterministic legal sites and stress LRU.
 b.run(`for(let x=-1000;x<1000;x+=210)for(let y=-800;y<800;y+=230){p.x=x;p.y=y;drawTerrain();}`);
}
if(process.argv[3]&&shots)fs.writeFileSync(process.argv[3],board.toBuffer("image/png"));
console.log(JSON.stringify({rows,allMaps,performanceRows,unchangedTerrainSize:true,deviceNativeClaim:false},null,2));
