/* Native canvas draw + state parity for original GRIMBORN prop raster.
   No physical device or Safari claims. */
const A=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas}=require("@napi-rs/canvas"),git=require("child_process");
const root=path.resolve(__dirname,".."),baselineCommit=process.argv[2]||"00d7c96",out=path.resolve(process.argv[3]||"qa-outdoor-world-props");fs.mkdirSync(out,{recursive:true});
const beforeFiles=Object.fromEntries(["index.html","src/interior-world-props-art.js","src/location-visuals.js","src/region-mob-art.js"].map(f=>[f,git.execFileSync("git",["-C",root,"show",baselineCommit+":"+f],{encoding:"utf8",maxBuffer:128*1024*1024})]));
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
gameSettings.graphics="${q}";gameSettings.particles=false;gameSettings.lighting=true;gameSettings.shake=false;resetArtDensity();clearTerrainCache();LocationVisuals.clearCache();spawnCD=nextBoss=9999;p.need=p.cool=1e9;p.hp=p.max=2000;var anchor=LocationGeometry.query(map,0,0,800,800,false).find(o=>o.kind===({0:"tree",1:"stalagmite",2:"plagueHouse",3:"bogPool",4:"fortTower",5:"cathedralPillar",6:"sarcophagus",7:"abyssColumn"})[map])||LocationGeometry.query(map,0,0,800,800,false)[0];Object.assign(p,LocationGeometry.free(map,anchor.x+anchor.w*.5,anchor.y+anchor.h+28,12));time=400;anim=400;enemies=[];render();`);}
function mechanics(a){return val(a,`({p,time,anim,enemies:enemies.map(e=>({type:e.type,x:e.x,y:e.y,hp:e.hp,max:e.max,dead:e.dead,big:e.big,attack:e.attack,warn:e.warn})),map,level,save,W,H,geometry:LocationGeometry.query(map,p.x-300,p.y-300,p.x+300,p.y+300,false),solid:LocationGeometry.query(map,0,0,800,800,true)})`);}
const rows=[],crowds=[],target=[2,3];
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
  if(q!=="high")A.equal(before,after);
  if(!expected){
   for(let i=0;i<2;i++)fs.writeFileSync(path.join(out,`map-${m}-${w}-${i?"after":"before"}.png`),apps[i].nativeGame.toBuffer("image/png"));
   for(const a of apps)a.run(`var other=LocationGeometry.query(map,0,0,800,800,false).find(o=>o.kind===({2:"villageFence",3:"bogMonolith"})[map]);Object.assign(p,LocationGeometry.free(map,other.x+other.w*.5,other.y+other.h+28,12));render()`);
   A.deepEqual(mechanics(apps[0]),mechanics(apps[1]));A.notEqual(hash(apps[0].nativeGame),hash(apps[1].nativeGame));
   for(let i=0;i<2;i++)fs.writeFileSync(path.join(out,`map-${m}-${w}-secondary-${i?"after":"before"}.png`),apps[i].nativeGame.toBuffer("image/png"));
  }
  rows.push({viewport:[w,h],map:m,quality:q,nativePixelsIdentical:same,cacheBefore:before,cacheAfter:after});
 }
 for(const m of target)for(const hz of [22,60]){
  for(const a of apps){setup(a,m,"high");a.run(`for(let i=0;i<36;i++)spawn();p.hp=p.max=50000;mx=.7;my=.2;for(let i=0;i<24;i++){update(1/${hz});render();}`);}
  A.deepEqual(mechanics(apps[0]),mechanics(apps[1]));crowds.push({viewport:[w,h],map:m,hz,mobs:apps[1].run("enemies.filter(e=>!e.dead).length"),stateExact:true});
 }
 A.equal(apps[1].run("InteriorWorldPropsArt.cacheSize()")-apps[0].run("InteriorWorldPropsArt.cacheSize()"),4);
 A(apps[1].run("InteriorWorldPropsArt.paintedCount()")<=10);
 for(const a of apps){setup(a,3,"high");const q=val(a,`(()=>{const o=LocationGeometry.query(3,0,0,800,800,true).find(o=>o.kind==="bogPool"),x=o.x+o.w/2,y=o.y+o.h/2;return {inside:LocationGeometry.blocked(3,x,y,0),outside:LocationGeometry.blocked(3,x,o.y-1,0),dash:LocationGeometry.firstBlock(3,x,o.y-12,0,o.h+24,0)?.o.kind,projectile:LocationGeometry.projectileBlock(3,x,o.y-12,0,o.h+24,0)?.o.kind||null,corners:[LocationGeometry.blocked(3,o.x+1,o.y+1,0),LocationGeometry.blocked(3,o.x+o.w-1,o.y+o.h-1,0)]};})()`);A.deepEqual(q,{inside:true,outside:false,dash:"bogPool",projectile:null,corners:[true,true]});}
 const coverage=val(apps[1],`(()=>{let o=LocationGeometry.query(3,0,0,800,800,true).find(o=>o.kind==="bogPool"),cv=document.createElement("canvas");cv.width=184;cv.height=94;let g=cv.getContext("2d");InteriorWorldPropsArt.draw(g,o,15,12,154,70);const p=g.getImageData(0,0,184,94).data;let opaque=0,unexpected=0;for(let y=0;y<94;y++)for(let x=0;x<184;x++){const alpha=p[(y*184+x)*4+3],inside=x>=15&&x<169&&y>=12&&y<82;if(inside&&alpha===255)opaque++;else if(alpha||inside)unexpected++;}return {opaque,unexpected};})()`);
 A.deepEqual(coverage,{opaque:154*70,unexpected:0});

}
console.log(JSON.stringify({rows,crowds,sourceModels:4,deviceNativeClaim:false},null,2));
