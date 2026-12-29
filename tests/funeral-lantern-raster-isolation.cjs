const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),baseline=process.argv[2]||process.env.GRIMBORN_BASELINE;
if(!baseline){console.log("Pass the exact pre-lantern baseline to compare native raster output.");process.exit(0);}
const apps=[baseline,root].map(dir=>{
 const raw=fs.readFileSync(path.join(dir,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
 const h=raw.replace('let capture=false;', "let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,run,get,storage,');
 return new Function("require","__dirname",h+";return load;")(require,path.join(dir,"tests"))(dir,[480,320]);
});
for(const a of apps)a.run(`function dummy(dx,dy,hp=10000){return {type:0,x:p.x+dx,y:p.y+dy,hp,max:hp,dead:false,big:false,speed:0,damage:0,inv:0,hit:0,attackAnim:0}}; function fresh(id,evo,graphics){main();hero=2;map=0;level=0;start();gameSettings.graphics=graphics;gameSettings.particles=true;applyArtDensity(desiredArtDensity());p.crit=0;p.damage=30;p.need=1000;spawnCD=999;nextBoss=999;p.cool=999;p.dx=1;p.dy=0;mx=0;my=0;keys={};p[id]=5;p[id+"CD"]=0;if(evo){p[weaponSynergies[id].passive]=weaponSynergies[id].rank;evolveRunWeapon(id);}enemies=[dummy(60,0),dummy(125,0,5000),dummy(60,64,8000),dummy(60,100,9000)];time=5;anim=5;updateWeapons(.035);}`);
function frame(a,code){a.run(code+";render()");const cv=a.nativeGame;return crypto.createHash("sha256").update(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data).digest("hex");}
let exact=0;
const ids=apps[0].run("JSON.stringify([...weaponDefinitions.keys()])");
for(const id of JSON.parse(ids).filter(x=>x!=="funeralLantern"&&apps[0].run(`!!weaponSynergies["${x}"]`)))for(const evo of [false,true])for(const graphics of ["high","low"]){
 for(const a of apps)a.resetSeed();
 const lead=apps[0].run(`ArsenalFX.lead["${id}"]||0`);
 const start=`fresh("${id}",${evo},"${graphics}");`+(lead?`time+=${lead}-.001;anim+=${lead}-.001;updateWeapons(.035)`:"");
 for(const [phase,code] of [["initial",start],["hit",lead?"time+=.002;anim+=.002;updateWeapons(.035)":"time+=.035;anim+=.035;updateWeapons(.035)"],["+150ms","for(let i=0;i<5;i++){time+=.03;anim+=.03;updateWeapons(.03);}"]]){
  const [a,b]=apps.map(x=>frame(x,code));assert.equal(a,b,id+" "+phase+" "+evo+" "+graphics);exact++;
 }
}
console.log("PASS",exact,"actual non-lantern full native scene frames byte-identical across registered arsenal base/evolved, high/low density, including Bell/Quill/Compass/glass bow.");
