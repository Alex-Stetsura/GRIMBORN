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

const apps=[app(baseline,[390,844,3]),app(root,[390,844,3])];
for(const a of apps){setup(a,0,"high");a.run(`var rawTint=[];var createTerrainTest=document.createElement;document.createElement=function(tag){const cv=createTerrainTest.call(this,tag);if(tag==='canvas'){const get=cv.getContext;cv.getContext=function(t){const g=get.call(this,t);if(!g.__probeTint){const put=g.putImageData;g.putImageData=function(im,...args){if(im.width===256&&im.height===256)rawTint.push([...im.data]);return put.call(this,im,...args);};g.__probeTint=true;}return g;};}return cv;};clearTerrainCache();drawTerrain();document.createElement=createTerrainTest;`);}
 const counts=apps.map(a=>a.run(`(()=>{let flat=0,total=0;for(let im of rawTint)for(let y=0;y<256;y+=8)for(let x=0;x<256;x+=8){let first=(y*256+x)*4,ok=true;for(let j=0;j<8&&ok;j++)for(let i=0;i<8;i++){const at=((y+j)*256+x+i)*4;if(im[at]!==im[first]||im[at+1]!==im[first+1]||im[at+2]!==im[first+2]){ok=false;break;}}if(ok)flat++;total++;}return JSON.stringify({flat,total,tiles:rawTint.length})})()`));console.log(counts);A(JSON.parse(counts[0]).flat===JSON.parse(counts[0]).total&&JSON.parse(counts[1]).flat<JSON.parse(counts[1]).total*.10);
