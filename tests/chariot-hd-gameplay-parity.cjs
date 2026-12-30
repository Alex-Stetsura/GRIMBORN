const A=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),BASE="qa-chariot-old-raster";
function readQA(dir,f){let s=fs.readFileSync(path.join(root,f),"utf8");if(dir===BASE&&f==="src/boss-art-v2.js")s=s.replaceAll("&&RecurringMarksmanGargoyleHD.ready(key)",'&&String(key)!=="34"&&RecurringMarksmanGargoyleHD.ready(key)');return s;}
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);")
.replace("id,width:0,height:0,style:{}", "id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
.replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
.replace("return {run,get,storage,","return {nativeGame,ctx,run,get,storage,");
const injected=h.replace("fs.readFileSync(path.join(dir,'index.html'),'utf8')","readQA(dir,'index.html')").replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readQA(dir,src[1].split('?')[0])");
const load=new Function("require","__dirname","readQA",injected+";return load;")(require,__dirname,readQA);
const hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
function setup(id,w,h,crowd=true,source=root){
 const a=load(source,[w,h]),r=a.run;
 r(`main();map=${id===38?7:6};hero=2;level=0;start({cinematic:false});if(state==="intro")skipRunIntroduction();time=540;anim=7;p.hp=p.max=50000;p.crit=0;p.need=p.cool=1e9;p.inv=1e9;p.speed=70;p.wardRank=p.rangerDodge=p.rangerReflect=p.armor=0;encounterPlan=null;sideQuest=sideSecret=null;enemies=[];bossSpawnCount=${id===33?0:1};spawn(true);var b=boss;
 if(b.type!==${id})throw Error("wrong native boss "+b.type);
 var found=null;
 if(${id}!==38){
 for(let x=-600;x<=600&&!found;x+=50)for(let y=-600;y<=600&&!found;y+=50)for(let d=0;d<4&&!found;d++){
  const angle=d*Math.PI/2;Object.assign(p,{x,y});Object.assign(b,{x:x-Math.cos(angle)*104,y:y-Math.sin(angle)*104});
  if(LocationGeometry.blocked(map,p.x,p.y,12)||LocationGeometry.blocked(map,b.x,b.y,24))continue;
  const q=CryptRecurringTurns.preview(b);if(q)found={x:p.x,y:p.y,bx:b.x,by:b.y};
 }
 }else{
 const cols=LocationGeometry.query(map,-700,-700,700,700,true).filter(o=>o.kind==="abyssColumn"||o.kind==="voidObelisk");
 for(const o of cols){if(found)break;const cx=o.x+o.w/2,cy=o.y+o.h/2;for(let i=0;i<16&&!found;i++){const a=i*Math.PI/8;Object.assign(p,{x:cx+Math.cos(a)*110,y:cy+Math.sin(a)*110});if(LocationGeometry.blocked(map,p.x,p.y,12))continue;
 for(let j=0;j<16&&!found;j++){const v=j*Math.PI/8;Object.assign(b,{x:p.x+Math.cos(v)*105,y:p.y+Math.sin(v)*105});if(LocationGeometry.blocked(map,b.x,b.y,24))continue;const q=CryptRecurringTurns.preview(b);if(q)found={x:p.x,y:p.y,bx:b.x,by:b.y};}
 }}
 }
 if(!found)throw Error("no clear actual route "+${id});Object.assign(p,{x:found.x,y:found.y});Object.assign(b,{x:found.bx,y:found.by});
 if(${crowd})for(let i=0;i<36;i++){const n=enemies.length;spawn();if(enemies.length===n)spawn(false,map===6?33:37);if(enemies.length===n)throw Error("crowd rejected");const e=enemies.at(-1),angle=i*Math.PI/18;Object.assign(e,LocationGeometry.free(map,p.x+Math.cos(angle)*255,p.y+Math.sin(angle)*255,12));}
 var starts=[],ends=[],live=[],locks=[],recover=[],hurts=[];GameEvents.on("boss:crypt-turn-start",v=>starts.push(v));GameEvents.on("boss:crypt-turn-end",v=>ends.push(v));GameEvents.on("boss:crypt-turn-live",v=>live.push(v));GameEvents.on("boss:crypt-lens-lock",v=>locks.push(v));GameEvents.on("boss:crypt-turn-recover",v=>recover.push(v));GameEvents.on("player:hurt",v=>{if(v.sourceType===${id}&&v.big)hurts.push(v)});
 function tick(d){time+=d;anim+=d;updateEnemies(d);}
 function walk(at,d){const dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy);mx=n>1?dx/n*Math.min(1,n/(p.speed*d)):0;my=n>1?dy/n*Math.min(1,n/(p.speed*d)):0;keys={};updatePlayer(d);}
 function trigger(d){hit(b,b.max*.45);tick(d);}
 function till(d,list){for(let i=0;i<500&&!list.length;i++)tick(d);}
 `);return a;
}

const trace="JSON.stringify({p:[p.x,p.y,p.hp,p.inv,p.damage,p.xp],kills,gold,gems:gems.length,b:[b.x,b.y,b.hp,b.phase,b.attack,b.attackAnim,b.specialActive,b.warn,b.dead,b.lateRetreat],enemies:enemies.map(e=>[e.x,e.y,e.hp,e.dead]),save})";
for(const hz of [22,60]){const results=[];for(const source of [BASE,root]){const a=setup(34,390,844,true,source),r=a.run;A.equal(r('BossArtV2.sourceSize("34")'),source===BASE?112:192);r('gameSettings.graphics="high";gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();render();trigger(1/'+hz+')');A(r('starts.length===1'));const before=r(trace),series=[];r('var safe=starts[0].safe;');
 for(let i=0;i<6*hz;i++){r(`walk(safe,1/${hz});tick(1/${hz});`);if(i%8===0)r('render()');series.push(r(trace));}
 A(r('ends.length===1&&ends[0].result==="axle-rejoined"&&!ends[0].contact&&!ends[0].hit'));r('hit(b,b.max*.40);tick(1/'+hz+');render()');A(r('b.phase===3'));series.push(r(trace));r('var k=kills;hit(b,1e9);hit(b,1e9);tick(1/'+hz+');');A(r('b.dead&&kills===k+1'));series.push(r(trace));results.push([before,...series]);}A.deepEqual(results[0],results[1]);console.log('PASS',hz,'actual new vehicle vs old raster, 36 living ordinary enemies, broken axle, phase3, state and one reward identical');}
