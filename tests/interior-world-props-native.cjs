/* Native canvas draw + state parity for original GRIMBORN prop raster.
   No physical device or Safari claims. */
const A=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas}=require("@napi-rs/canvas"),git=require("child_process");
const root=path.resolve(__dirname,".."),baselineCommit=process.argv[2]||"e7510da",out=path.resolve(process.argv[3]||"qa-interior-world-props");fs.mkdirSync(out,{recursive:true});
const beforeFiles=Object.fromEntries(["index.html","src/location-visuals.js","src/region-mob-art.js"].map(f=>[f,git.execFileSync("git",["-C",root,"show",baselineCommit+":"+f],{encoding:"utf8",maxBuffer:128*1024*1024})]));
const readQA=(dir,f)=>dir==="baseline"&&beforeFiles[f]!==undefined?beforeFiles[f]:fs.readFileSync(path.join(root,f),"utf8");
const h=fs.readFileSync(path.join(root,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0]
 .replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);")
 .replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
 .replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
 .replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
 .replace("return {run,get,storage,","return {nativeGame,run,get,storage,")
 .replace("fs.readFileSync(path.join(dir,'index.html'),'utf8')","readQA(dir,'index.html')")
 .replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readQA(dir,src[1].split('?')[0])");
const load=new Function("require","__dirname","readQA",h+";return load;")(require,__dirname,readQA);
const val=(a,s)=>JSON.parse(a.run("JSON.stringify("+s+")"));
const hash=cv=>crypto.createHash("sha256").update(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data).digest("hex");
function setup(a,m,q){a.resetSeed();a.run(`main();hero=2;map=${m};level=0;save.campaign.unlocked.fill(true);start({cinematic:false});
gameSettings.graphics="${q}";gameSettings.particles=false;gameSettings.lighting=true;gameSettings.shake=false;resetArtDensity();clearTerrainCache();LocationVisuals.clearCache();spawnCD=nextBoss=9999;p.need=p.cool=1e9;p.hp=p.max=2000;var anchor=LocationGeometry.query(map,0,0,800,800,false).find(o=>o.kind===({0:"tree",1:"stalagmite",2:"plagueHouse",3:"bogMonolith",4:"fortTower",5:"cathedralPillar",6:"sarcophagus",7:"abyssColumn"})[map])||LocationGeometry.query(map,0,0,800,800,false)[0];Object.assign(p,LocationGeometry.free(map,anchor.x+anchor.w*.5,anchor.y+anchor.h+28,12));time=400;anim=400;enemies=[];render();`);}
function mechanics(a){return val(a,`({p,time,anim,enemies:enemies.map(e=>({type:e.type,x:e.x,y:e.y,hp:e.hp,max:e.max,dead:e.dead,big:e.big,attack:e.attack,warn:e.warn})),map,level,save,W,H,geometry:LocationGeometry.query(map,p.x-300,p.y-300,p.x+300,p.y+300,false),solid:LocationGeometry.query(map,0,0,800,800,true)})`);}
const rows=[],crowds=[],target=[4,5,7];
for(const [w,h] of (process.argv[4]==="844"?[[844,390]]:[[390,844]])){
 const apps=[load("baseline",[w,h]),load(root,[w,h])];
 A.equal(apps[1].run("InteriorWorldPropsArt.cacheSize()"),0);
 for(let m=0;m<8;m++)for(const q of ["high","medium","low"]){
  const before=apps[1].run("InteriorWorldPropsArt.cacheSize()");
  for(const a of apps)setup(a,m,q);
  A.equal(apps[0].nativeGame.width,apps[1].nativeGame.width);A.equal(apps[0].nativeGame.height,apps[1].nativeGame.height);if(q==="high"){A.equal(apps[0].nativeGame.width,w);A.equal(apps[1].nativeGame.height,h);}
  A.deepEqual(mechanics(apps[0]),mechanics(apps[1]));
  const same=hash(apps[0].nativeGame)===hash(apps[1].nativeGame),expected=!(target.includes(m)&&q==="high");
  if(same!==expected)console.error("DEBUG",m,q,w,apps[1].run("JSON.stringify({map,p:[p.x,p.y],geo:LocationGeometry.query(map,p.x-W/2-100,p.y-H/.72/2-150,p.x+W/2+100,p.y+H/.72/2+150,false),cache:InteriorWorldPropsArt.cacheSize()})"));A.equal(same,expected,`map ${m}, ${q}, ${w}`);
  const after=apps[1].run("InteriorWorldPropsArt.cacheSize()");
  if(expected)A.equal(before,after);
  if(!expected){
   for(let i=0;i<2;i++)fs.writeFileSync(path.join(out,`map-${m}-${w}-${i?"after":"before"}.png`),apps[i].nativeGame.toBuffer("image/png"));
   for(const a of apps)a.run(`var other=LocationGeometry.query(map,0,0,800,800,false).find(o=>o.kind===({4:"fortWall",5:"brokenPew",7:"voidObelisk"})[map]);Object.assign(p,LocationGeometry.free(map,other.x+other.w*.5,other.y+other.h+28,12));render()`);
   A.deepEqual(mechanics(apps[0]),mechanics(apps[1]));A.notEqual(hash(apps[0].nativeGame),hash(apps[1].nativeGame));
   for(let i=0;i<2;i++)fs.writeFileSync(path.join(out,`map-${m}-${w}-secondary-${i?"after":"before"}.png`),apps[i].nativeGame.toBuffer("image/png"));
  }
  rows.push({viewport:[w,h],map:m,quality:q,nativePixelsIdentical:same,cacheBefore:before,cacheAfter:after});
 }
 for(const m of target)for(const hz of [22,60]){
  for(const a of apps){setup(a,m,"high");a.run(`for(let i=0;i<36;i++)spawn();p.hp=p.max=50000;mx=.7;my=.2;for(let i=0;i<24;i++){update(1/${hz});render();}`);}
  A.deepEqual(mechanics(apps[0]),mechanics(apps[1]));crowds.push({viewport:[w,h],map:m,hz,mobs:apps[1].run("enemies.filter(e=>!e.dead).length"),stateExact:true});
 }
 A.equal(apps[1].run("InteriorWorldPropsArt.cacheSize()"),6);
 A(apps[1].run("InteriorWorldPropsArt.paintedCount()")<=10);
}
console.log(JSON.stringify({rows,crowds,sourceModels:6,deviceNativeClaim:false},null,2));
