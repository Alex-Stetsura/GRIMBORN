const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),baseline=process.argv[2]||process.env.GRIMBORN_BASELINE;
if(!baseline){console.log("Pass exact TEST.57 baseline to compare actual native pixels.");process.exit(0);}
const apps=[baseline,root].map(dir=>{
 const raw=fs.readFileSync(path.join(dir,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
 const h=raw.replace('let capture=false;', "let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,run,get,storage,');
 return new Function("require","__dirname",h+";return load;")(require,path.join(dir,"tests"))(dir,[480,320]);
});
for(const a of apps)a.run(`function dummy(dx,dy,hp=10000){return {type:0,x:p.x+dx,y:p.y+dy,hp,max:hp,dead:false,big:false,speed:0,damage:0,inv:0,hit:0,attackAnim:0}}; function fresh(id,evo){main();hero=2;map=0;level=0;start();p.crit=0;p.damage=30;p.need=1000;spawnCD=999;nextBoss=999;p.cool=999;p.dx=1;p.dy=0;mx=0;my=0;keys={};p[id]=5;p[id+"CD"]=0;if(evo){p[weaponSynergies[id].passive]=weaponSynergies[id].rank;evolveRunWeapon(id);}enemies=[dummy(60,0),dummy(125,0,5000),dummy(60,64,8000),dummy(60,100,9000)];time=5;updateWeapons(.04);}`);
function frame(a,code){a.run(code+";render()");const cv=a.nativeGame;return cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data;}
let exact=0,changed=0;
for(const id of ['tollBell','glassBow','bloodQuill','starCompass'])for(const evo of [false,true]){
 for(const [phase,code] of [["wind",`fresh("${id}",${evo});time+=ArsenalFX.lead.${id}-.001;updateWeapons(.04)`],["hit","time+=.002;updateWeapons(.04)"],["+150ms","time+=.15"]]){
  const [a,b]=apps.map(x=>frame(x,code));assert.equal(a.length,b.length);
  let different=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3])different++;
  if(id==="tollBell"){assert(different>1000);changed++;}
  else{assert.equal(different,0,id+" "+phase+" "+evo);exact++;}
  console.log(id,evo,phase,different);
 }
}
console.log("PASS",exact,"other actual weapon native frames pixel exact,",changed,"Bell frames deliberately different");
