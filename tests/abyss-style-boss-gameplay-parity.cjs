const fs=require("node:fs"),path=require("node:path"),A=require("node:assert/strict"),{createCanvas}=require("@napi-rs/canvas");
const {execFileSync}=require("child_process");
const BASE_SHA=(()=>{for(const rev of [process.env.GB_STYLE_BASE,"85c947ff65f2ddd5169f88670f7dc5962bd4d9ee","ba307f91ea23cdb31143cd4d531ee8abbb5a7cc5"].filter(Boolean)){try{execFileSync("git",["-C",__dirname,"cat-file","-e",rev+"^{commit}"],{stdio:"ignore"});return rev;}catch{}}throw Error("Exact TEST.107 base unavailable");})();
const root=path.resolve(__dirname,".."),old="old107"; const files=new Map();const re=/^src\/(obsidian-knight-art|abyss-eye-art|recurring-late-turns|crypt-recurring-turns|recurring-hd-boss-(37|38|370)-p[123])\.js$/;function readQA(dir,f){if(dir===old&&re.test(f)){if(!files.has(f))files.set(f,execFileSync("git",["-C",root,"show",BASE_SHA+":"+f],{encoding:"utf8",maxBuffer:10e6}));return files.get(f);}return fs.readFileSync(path.join(root,f),"utf8");}
const raw=fs.readFileSync(path.join(root,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);")
.replace("id,width:0,height:0,style:{}", "id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
.replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
.replace("return {run,get,storage,","return {nativeGame,ctx,run,get,storage,");
const code=h.replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readQA(dir,src[1].split('?')[0])").replace("fs.readFileSync(path.join(dir,'index.html'),'utf8')","readQA(dir,'index.html')");const load=new Function("require","__dirname","readQA",code+";return load;")(require,__dirname,readQA);
function setupArmor(id,source,crowd=true){
 const a=load(source,[390,844]),r=a.run;
 r(`main();map=${({25:4,29:5,37:7})[id]};hero=2;level=0;start();if(state==="intro")skipRunIntroduction();time=540;anim=7;p.hp=p.max=50000;p.crit=0;p.need=p.cool=1e9;p.inv=1e9;p.speed=70;p.wardRank=p.rangerDodge=p.rangerReflect=p.armor=0;encounterPlan=null;sideQuest=sideSecret=null;enemies=[];bossSpawnCount=0;spawn(true);var b=boss;
 if(b.type!==${id})throw Error("wrong native boss "+b.type);
 var found=null;
 for(let x=-600;x<=600&&!found;x+=50)for(let y=-600;y<=600&&!found;y+=50){
  let a={x,y},z={x,y:y-100};if(LocationGeometry.blocked(map,z.x,z.y,24)||LocationGeometry.blocked(map,x,y,12)||LocationGeometry.firstBlock(map,z.x,z.y,0,190,24)||LocationGeometry.firstBlock(map,x,y,60,0,12)||LocationGeometry.firstBlock(map,x,y,-60,0,12))continue;
  if(LocationGeometry.firstBlock(map,z.x,z.y,0,-85,12)||LocationGeometry.blocked(map,z.x,z.y-85,12))continue;
  if(LocationGeometry.firstBlock(map,x,y,0,70,12)||LocationGeometry.firstBlock(map,x,y,0,-70,12)||LocationGeometry.firstBlock(map,x-85,y,170,0,12)||LocationGeometry.blocked(map,x-65,y,12)||LocationGeometry.blocked(map,x+65,y,12))continue;
  found=a;
 }
 if(!found)throw Error("no clear test lane");Object.assign(p,found);Object.assign(b,{x:p.x,y:p.y-100});
 if(${crowd})for(let i=0;i<36;i++){spawn();const e=enemies.at(-1),angle=i*Math.PI/18;Object.assign(e,LocationGeometry.free(map,p.x+Math.cos(angle)*280,p.y+Math.sin(angle)*280,12));}
 if(${id}===29){spawn(false,29);var bearer=enemies.at(-1);bearer.elite=null;Object.assign(bearer,{x:p.x-65,y:p.y});if(bearer.big||NightRules.defs[bearer.type]?.support)throw Error("bad bearer "+bearer.type);}
 var starts=[],ends=[],live=[],hurts=[],intercepts=[],shatters=[];GameEvents.on("boss:late-start",v=>starts.push(v));GameEvents.on("boss:late-end",v=>ends.push(v));GameEvents.on("boss:late-live",v=>live.push(v));GameEvents.on("boss:armor-intercept",v=>intercepts.push(v));GameEvents.on("boss:pavise-shatter",v=>shatters.push(v));GameEvents.on("player:hurt",v=>{if(v.sourceType===${id}&&v.big)hurts.push(v)});
 function tick(d){time+=d;anim+=d;updateEnemies(d);}
 function walk(at,d){const dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy);mx=n>1?dx/n*Math.min(1,n/(p.speed*d)):0;my=n>1?dy/n*Math.min(1,n/(p.speed*d)):0;keys={};updatePlayer(d);}
 function trigger(d){hit(b,b.max*.45);tick(d);}
 function till(d,list){for(let i=0;i<480&&!list.length;i++)tick(d);}
 gameSettings.graphics="high";gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();render();`);return a;
}
function setupEye(id,source,w,h,crowd=true){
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

const state=`JSON.stringify({p:[p.x,p.y,p.hp,p.inv,p.damage,p.xp],kills,gold,gems:gems.length,b:[b.x,b.y,b.hp,b.phase,b.attack,b.attackAnim,b.specialActive,b.warn,b.dead,b.damage,b.speed,b.cryptTurnState,b.lateArmorStripped],enemies:enemies.map(e=>[e.type,e.x,e.y,e.hp,e.dead,e.attackAnim,e.warn]),starts:starts.length,ends:ends.map(e=>[e.result,e.hit]),live:live.length})`;
let paired=0;for(const hz of [22,60])for(const id of [37,38]){const dt=1/hz,apps=[old,root].map(src=>id===37?setupArmor(id,src):setupEye(id,src,390,844));const eq=()=>{A.equal(apps[0].run(state),apps[1].run(state),`${id} ${hz} ${paired}`);paired++;};eq();for(const a of apps){const r=a.run;r(`trigger(${dt});render()`);}eq();for(let i=0;i<8*hz;i++){for(const a of apps)a.run(`if(starts.length&&starts[0].safe)walk(starts[0].safe,${dt});tick(${dt});${i%20===0?'render()':''}`);eq();}for(const a of apps)a.run(`hit(b,b.max*.35);tick(${dt});render()`);eq();for(const a of apps)a.run(`var oldKills=kills;hit(b,1e9);tick(${dt});render()`);eq();A(apps[1].run('b.dead&&kills===oldKills+1'));A.equal(apps[0].run('Math.random()'),apps[1].run('Math.random()'));console.log('PASS',hz,id,'native actual boss phases plus active crowd exact gameplay, RNG and single reward');}console.log(JSON.stringify({paired,sourceBefore:BASE_SHA,physicalIPhone:false}));
