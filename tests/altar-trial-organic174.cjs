// Fixed ordinary actual run fixture with the single rare event forced
// at its earliest normal scheduled time (75s). No enemy spawn suppression,
// health edits, scripted kills, or free ranks. Same deterministic engine seed
// for each paired strategy, legal first offered upgrade only.
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'..');
let raw=fs.readFileSync(root+'/tests/regression.cjs','utf8').split('function menuTest(app)')[0];
const proofDir=process.env.ALTAR_TRIAL_PROOF;
if(proofDir){
 fs.mkdirSync(proofDir,{recursive:true});
 raw=raw.replace('let capture=false;', "let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);")
 .replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
 .replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
 .replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
 .replace('ctx.window=ctx;ctx.globalThis=ctx;','ctx.window=ctx;ctx.globalThis=ctx;ctx.captureProof=label=>fs.writeFileSync(path.join('+JSON.stringify(proofDir)+',label+".png"),nativeGame.toBuffer("image/png"));');
}
const rows=[];
const scenarios=[{hz:22,hero:0,seed:12345678},{hz:60,hero:0,seed:12345678},
 {hz:22,hero:2,seed:17686857},{hz:60,hero:2,seed:17791586}];
for(const {hz,hero,seed} of scenarios)for(const mode of ['accept','altarTrial']){
 const load=new Function('require','__dirname',raw.replace('let seed=12345678,rand=', 'let seed='+seed+',rand=')+';return load;')(require,root+'/tests');
 const view=hz===22?[390,844]:[844,390],a=load(root,view),r=a.run;
 r(`main();hero=${hero};map=0;level=0;start();encounterPlan=null;var dt=1/${hz},steps=0,e=null,walkLength=0,trialWalk=0,healthHits=[],costs=[],choices=[],moves=[],spawnCount=0,killCount=0;
 GameEvents.on('enemy:spawn',q=>spawnCount++);GameEvents.on('enemy:death',q=>{if(q.killOwnerId==='solo')killCount++});GameEvents.on('player:hurt',q=>{if(q.appliedDamage>0)healthHits.push({at:time,dmg:q.appliedDamage,kind:q.kind})});GameEvents.on('player:hp-cost',q=>costs.push({at:time,dmg:q.appliedDamage,kind:q.kind}));
 var aim=v=>{const d=dist(p,v);mx=d>.3?(v.x-p.x)/d*Math.min(1,d/(p.speed*dt)):0;my=d>.3?(v.y-p.y)/d*Math.min(1,d/(p.speed*dt)):0;};
 var sim=()=>{const old={x:p.x,y:p.y};update(dt);const moved=dist(p,old);walkLength+=moved;if(e?.phase==='active')trialWalk+=moved;if(state==='upgrade'){choices.push({at:time,idx:0});selectSkill(0);}if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('terrain overlap');};
 var nearestEnemyDistance=q=>Math.min(220,...enemies.filter(m=>!m.dead).map(m=>dist(m,q)));
 var normalTarget=()=>{let best=null;for(let i=0;i<16;i++){const a=i*Math.PI/8,q={x:p.x+Math.cos(a)*48,y:p.y+Math.sin(a)*48};if(LocationGeometry.blocked(map,q.x,q.y,12)||LocationGeometry.firstBlock(map,p.x,p.y,q.x-p.x,q.y-p.y,12))continue;const score=nearestEnemyDistance(q)-dist(q,{x:0,y:0})*.025;if(!best||score>best.score)best={...q,score};}return best||p;};
 var goTo=v=>{if(!LocationGeometry.firstBlock(map,p.x,p.y,v.x-p.x,v.y-p.y,12))return v;let best=null;for(let i=0;i<16;i++){const a=i*Math.PI/8,q={x:p.x+Math.cos(a)*24,y:p.y+Math.sin(a)*24};if(LocationGeometry.blocked(map,q.x,q.y,12)||LocationGeometry.firstBlock(map,p.x,p.y,q.x-p.x,q.y-p.y,12))continue;const score=-dist(q,v)+nearestEnemyDistance(q)*.05;if(!best||score>best.score)best={...q,score};}return best||p;};
 while(state==='play'&&time<75&&steps++<Math.ceil(76/dt)){aim(normalTarget());sim();}mx=my=0;
 if(state==='play'){forceRandomEncounter(7);e=randomEncounter;var offerBy=time+8;while(state==='play'&&time<offerBy){aim(goTo(e));sim();}mx=my=0;}`);
 const entered={hz,hero,seed,mode,viewport:view,...JSON.parse(r('JSON.stringify({phase:e?.phase,state,time,hp:p.hp,max:p.max,lv:p.lv,spawnCount,killCount,walkLength,choices,healthHits})'))};
 if(entered.state!=='encounter'){rows.push(entered);console.log(JSON.stringify(entered));continue;}
 const available=r('!!altarTrialAllowed(e)');if(mode==='altarTrial'&&!available){const got={...entered,available};rows.push(got);console.log(JSON.stringify(got));continue;}
 const startHp=r('p.hp'),startGold=r('gold'),startTime=r('time'),startKills=r('killCount'),startSpawn=r('spawnCount');
 assert(r(`resolveRandomEncounter(e.id,${JSON.stringify(mode)})`));
 r(`var lastHazard=0,lastResolved=0,dodgeTarget=null,trialStart=e.start;var proofLabel="${hero}-${seed}-${hz}";var proof=label=>{if(typeof captureProof==="function"){render();captureProof(proofLabel+"-"+label);}};
 var dodgeSpot=h=>{let best=null;for(let i=0;i<32;i++){const a=i*Math.PI/16,q={x:h.x+Math.cos(a)*57,y:h.y+Math.sin(a)*57};if(dist(q,e)>105||LocationGeometry.blocked(map,q.x,q.y,12)||LocationGeometry.firstBlock(map,p.x,p.y,q.x-p.x,q.y-p.y,12))continue;const score=nearestEnemyDistance(q)-dist(q,e)*.08;if(!best||score>best.score)best={...q,score};}return best;};
 var waitingSpot=()=>{let best=null;for(let i=0;i<16;i++){const a=i*Math.PI/8,q={x:p.x+Math.cos(a)*24,y:p.y+Math.sin(a)*24};if(dist(q,e)>100||LocationGeometry.blocked(map,q.x,q.y,12)||LocationGeometry.firstBlock(map,p.x,p.y,q.x-p.x,q.y-p.y,12))continue;const score=nearestEnemyDistance(q)-dist(q,e)*.12;if(!best||score>best.score)best={...q,score};}return best||e;};
 while(state==='play'&&e.phase==='active'&&time<=trialStart+16){
  const h=e.hazards.find(q=>!q.hit);
  if(h&&h.id!==lastHazard){lastHazard=h.id;dodgeTarget=dodgeSpot(h);moves.push({at:time-e.start,id:h.id,warning:[h.x,h.y],target:dodgeTarget?[dodgeTarget.x,dodgeTarget.y]:null});proof("warning-"+h.id);}
  const target=h?(dodgeTarget||waitingSpot()):e.altarTrial.resolved===3?goTo(e):waitingSpot();
  aim(target);sim();if(e.altarTrial.resolved!==lastResolved){lastResolved=e.altarTrial.resolved;proof("resolved-"+lastResolved);}
 }mx=my=0;if(e.altarTrial)proof(e.phase);`);
 const got={hz,hero,seed,mode,viewport:view,available,startHp,startGold,startTime,startKills,startSpawn,...JSON.parse(r('JSON.stringify({phase:e.phase,state,hp:p.hp,max:p.max,lv:p.lv,spawnCount,killCount,trialWalk,choices,healthHits,costs,moves,issued:e.altarTrial?.issued,resolved:e.altarTrial?.resolved,hurt:e.altarTrial?.hurt,reason:e.altarTrial?.reason,result:e.result,time:time-e.start,remaining:encounterModifier("damage"),eventSpawn:e.spawned})'))};rows.push(got);console.log(JSON.stringify(got));
 if(got.phase==='done'){assert.equal(got.result.amount,35);assert.equal(got.result.extraXP,0);assert.equal(got.result.bonus,'+35% урона · 120 с');assert.equal(got.remaining,1.35);assert.equal(got.eventSpawn,0);assert(!r('finishRandomEncounter(true)'));}
 else assert(!got.result);
 if(mode==='altarTrial'){assert.equal(got.costs.length,0);if(got.phase==='done'){assert.equal(got.issued,3);assert.equal(got.resolved,3);assert.equal(got.hurt,false);}}
 else if(got.phase==='done'){assert.equal(got.costs.length,1);assert.equal(got.costs[0].dmg,got.max*.20);}
}
assert(rows.some(q=>q.mode==='accept'&&q.phase==='done'),'paid path actual completion required');
assert(rows.filter(q=>q.mode==='altarTrial'&&q.phase==='failed').length>=2,'actual ordinary route failure evidence required');
assert(rows.some(q=>q.mode==='altarTrial'&&q.phase==='done'),'actual trial completion required');
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(rows,null,2));
