const A=require("node:assert/strict"),fs=require("fs"),path=require("path");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0],load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const root=path.resolve(__dirname,".."),stats=[];
function setup(id,crowd=true){
 const a=load(root,[390,844]),r=a.run;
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
for(const hz of [22,60]){
 const dt=1/hz;
 for(const id of [33,34,38]){
  let a=setup(id),r=a.run;r(`trigger(${dt})`);
  A(r('b.phase===2&&starts.length===1&&enemies.filter(e=>!e.big&&!e.dead).length===36'),r('JSON.stringify({phase:b.phase,n:enemies.length,starts:starts.length})'));
  const words={33:"КРЫШКА",34:"СЛОМАННАЯ ОСЬ",38:"ИРИС"};A(a.capture(()=>r('CryptRecurringTurns.draw(b,X(b.x),Y(b.y))')).includes(words[id]));
  r(`var origin={x:b.x,y:b.y},before=[b.hp,b.max,b.speed,b.damage],k=kills,g=gold;var target=starts[0].safe;for(let i=0;i<500&&!ends.length;i++){
   if(${id}===38){if(locks.length)target=locks[0].safe;else target={x:p.x,y:p.y};}
   walk(target,${dt});tick(${dt});if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error("player inside solid");}`);
  const result={33:"lid-lowered",34:"axle-rejoined",38:"lens-rejoined"}[id];
  A(r(`ends.length===1&&ends[0].result==="${result}"&&!ends[0].contact&&!ends[0].hit&&b.hp===before[0]&&b.max===before[1]&&b.speed===before[2]&&b.damage===before[3]&&kills===k&&gold===g&&CryptRecurringTurns.obstacles().length===0`),r('JSON.stringify({start:starts[0]?.kind,ends,live:live.length,recover:recover.length,locks:locks.length,p:{x:p.x,y:p.y},b:{x:b.x,y:b.y}})'));
  if(id!==38)A(r('dist(b,origin)>35'));else A(r('locks.length===1&&dist(b,origin)<2'));
  const note={33:"lid",34:"axle",38:"lens"}[id];A(r('!save.guardianFieldNotes'));r('finish(false)');A(r(`GuardianFieldNotes.recurringRecords().${note}===2`));
  // Staying on the committed path takes exactly one hit, not a lingering
  // unavoidable damage aura. Real native movement remains the safe answer.
  a=setup(id,false);r=a.run;r(`trigger(${dt});p.inv=0;till(${dt},ends)`);
  A(r(`ends.length===1&&ends[0].result==="${result}"&&ends[0].contact&&ends[0].hit&&hurts.length===1`),r('JSON.stringify({ends,hurts:hurts.length,live:live.length,lock:locks.length})'));
  // Large damage crossing phase during a physical turn clears immediately;
  // boss death still has exactly the original reward and no duplicate kill.
  a=setup(id,false);r=a.run;r(`trigger(${dt});hit(b,b.max*.35);tick(${dt})`);
  A(r('ends.length===1&&ends[0].result==="cancelled"&&b.phase===3&&!CryptRecurringTurns.active()&&CryptRecurringTurns.obstacles().length===0'));
  a=setup(id,false);r=a.run;r(`hit(b,b.max*.75);tick(${dt})`);A(r('b.phase===3&&starts.length===1&&CryptRecurringTurns.active()'));
  r(`var k=kills;hit(b,1e9);hit(b,1e9);tick(${dt})`);A(r('ends.length===1&&b.dead&&kills===k+1&&!CryptRecurringTurns.active()&&CryptRecurringTurns.obstacles().length===0'));
  a=setup(id,false);r=a.run;r(`trigger(${dt});p.inv=0;takeDamage(1e9);CryptRecurringTurns.sweep()`);A(r('p.hp<=0&&!CryptRecurringTurns.active()&&CryptRecurringTurns.obstacles().length===0&&ends.length===1'));
  a=setup(id,false);r=a.run;r(`trigger(${dt});time=1800;spawnFinalGuardian();tick(${dt})`);A(r('ends.length===1&&ends[0].result==="cancelled"&&GuardianArena.active()&&CryptRecurringTurns.obstacles().length===0'));
  stats.push({hz,id,crowd:36,safeWalk:true,stationaryOneHit:true,phase3:true,phaseCancel:true,heroDeathCleanup:true,bossDeathSingleReward:true,finalArenaCleanup:true});
 }
 // Native physical lid geometry: cover blocks a real shot and a real dash,
 // not just a painted rectangular telegraph.
 let a=setup(33,false),r=a.run;r(`trigger(${dt});till(${dt},live);var o=CryptRecurringTurns.obstacles()[0],mid={x:o.x+o.w/2,y:o.y+o.h/2};if(!o||!LocationGeometry.blocked(map,mid.x,mid.y,12))throw Error("lid absent");var alongX=o.w<o.h,from={x:mid.x+(alongX?-(o.w/2+26):0),y:mid.y+(alongX?0:-(o.h/2+26))},to={x:mid.x+(alongX?o.w/2+35:0),y:mid.y+(alongX?0:o.h/2+35)};var hitCover=LocationGeometry.projectileBlock(map,from.x,from.y,to.x-from.x,to.y-from.y,1);var actualBlocked=LocationGeometry.firstBlock(map,from.x,from.y,to.x-from.x,to.y-from.y,12);Object.assign(p,from);p.dash=0;mx=(to.x-from.x)/dist(from,to);my=(to.y-from.y)/dist(from,to);p.dx=mx;p.dy=my;dash();for(let j=0;j<${Math.ceil(.17/dt)};j++)updatePlayer(${dt});mx=my=0;`);
 A(r('hitCover?.o?.recurringLid&&actualBlocked?.o?.recurringLid&&p.dash>0&&dist(p,from)>1&&dist(p,to)>25&&!LocationGeometry.blocked(map,p.x,p.y,12)'));
 // Lens line of sight uses exactly the real existing column; no damage
 // through it, and not a fake painted circle.
 a=setup(38,false);r=a.run;r(`trigger(${dt});till(${dt},locks);var o=locks[0].column,at=locks[0].lens,center={x:o.x+o.w/2,y:o.y+o.h/2},n=dist(center,at),behind={x:center.x+(center.x-at.x)/n*(Math.max(o.w,o.h)/2+30),y:center.y+(center.y-at.y)/n*(Math.max(o.w,o.h)/2+30)};var cover=LocationGeometry.projectileBlock(map,at.x,at.y,behind.x-at.x,behind.y-at.y,1)`);
 A(r('cover?.o===o&&!LocationGeometry.projectileBlock(map,at.x,at.y,locks[0].target.x-at.x,locks[0].target.y-at.y,1)'));
}
console.log(JSON.stringify({stats,solidLid:true,lensActualCover:true},null,2));
