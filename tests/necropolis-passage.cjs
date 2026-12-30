const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname),app=load(root),r=app.run;
r(`var emberLit=0,emberExpired=0,emberOffers=0,emberRewards=0;GameEvents.on('necropolis:ember-lit',()=>emberLit++);GameEvents.on('necropolis:ember-expired',()=>emberExpired++);GameEvents.on('necropolis:ember-offered',()=>emberOffers++);GameEvents.on('route:complete',e=>{if(e.map===6)emberRewards++});`);
function init(hero,hz){r(`main();hero=${hero};map=6;level=0;start();encounterPlan=null;spawnCD=nextBoss=9999;p.need=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;var q=RouteChoices.current;var dt=1/${hz};var go=v=>{let loops=0;while(dist(p,v)>1.5&&loops++<1500){let dd=dist(p,v);mx=(v.x-p.x)/dd*Math.min(1,dd/(p.speed*dt));my=(v.y-p.y)/dd*Math.min(1,dd/(p.speed*dt));time+=dt;updatePlayer(dt);RouteChoices.update(dt);sideQuestUpdate(dt);if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('walk intersects terrain');}mx=my=0;if(loops>=1500)throw Error('walk stalled');};var idle=s=>{for(let i=0;i<Math.ceil(s/dt);i++){time+=dt;updatePlayer(dt);RouteChoices.update(dt);sideQuestUpdate(dt);}};emberLit=emberExpired=emberOffers=emberRewards=0;p.x=q.fork.x;p.y=q.fork.y;RouteChoices.update(dt);`);assert(r('q.necropolisPass&&q.phase==="choice"&&q.necropolisPass.pass.kind==="cryptPass"&&q.necropolisPass.seal.kind==="graveSeal"&&q.necropolisPass.obelisk.kind==="burialObelisk"'));}
const rows=[];
for(const hz of [22,60])for(const hero of [0,2])for(const mode of ['risk','safe']){
 init(hero,hz);r(`var departed=time;go(q.${mode}[0]);`);assert(r(`q.phase==='active'&&q.selected==='${mode}'`));
 if(mode==='risk'){
  assert(r('q.targets.length===3&&q.targets.every(e=>enemies.includes(e))&&!NecropolisPassage.prompt()'));
  r(`go(q.risk[1]);go(q.risk[2]);`);assert(r('q.index===2&&NecropolisPassage.prompt().includes("ЗАЖЕЧЬ")&&!q.rewarded'));
  // Crossing the crypt floor or reaching the monument without the borrowed ember is insufficient.
  r('go(q.risk[3]);');assert(r('!q.rewarded&&q.index===2&&!NecropolisPassage.prompt()&&!NecropolisPassage.interact()'));r('go(q.risk[2]);');
  assert(r('sideQuestInteraction()&&q.index===3&&emberLit===1&&!NecropolisPassage.interact()'));
  const draw=app.capture(()=>r('NecropolisPassage.drawCarry(q)'));assert(draw.includes('quadraticCurveTo'));
  r('idle(5.1);');assert(r('emberExpired===1&&q.index===2&&q.necropolisPass.until===null&&!q.necropolisPass.offered&&!q.rewarded'));
  assert(r('NecropolisPassage.prompt().includes("ЗАЖЕЧЬ")&&sideQuestInteraction()&&emberLit===2'));
  r('var litAt=time;go(q.risk[3]);');assert(r('time-litAt<NecropolisPassage.LIFE&&NecropolisPassage.prompt().includes("ПЕРЕНЕСТИ")&&sideQuestInteraction()&&emberOffers===1&&q.necropolisPass.offered'));
  r('RouteChoices.update(dt);');assert(r('q.phase==="active"&&!q.rewarded&&q.targets.every(e=>!e.dead)&&!NecropolisPassage.interact()'));
  r('var xpBefore=p.xp;for(const e of q.targets)hit(e,1e9,"normal");RouteChoices.update(dt)');assert(r('q.phase==="done"&&q.rewarded&&emberRewards===1&&gold===Economy.amount(28)&&p.xp===xpBefore+14'));
 }else{
  r('var xpBefore=p.xp;for(const v of q.safe.slice(1))go(v)');assert(r('q.phase==="done"&&q.targets.length===0&&q.rewarded&&emberRewards===1&&gold===Economy.amount(6)&&p.xp===xpBefore+4&&!emberLit&&!emberOffers'));
 }
 assert(!r('NecropolisPassage.interact()||RouteChoices.cancel()'));r('RouteChoices.update(dt)');assert(r('emberRewards===1'));
 rows.push({hero,hz,mode,seconds:r('time-departed'),emberSeconds:mode==='risk'?r('time-litAt'):null,reward:r('gold')});
}
for(const hz of [22,60]){
 init(0,hz);r('go(q.risk[0]);go(q.risk[1]);go(q.risk[2]);sideQuestInteraction();p.hp=0;finish(false)');assert(r('q.phase==="failed"&&!q.rewarded&&q.targets.every(e=>e.dead)&&q.necropolisPass.until===null&&emberRewards===0&&!NecropolisPassage.interact()'));
 init(0,hz);r('go(q.risk[0]);go(q.risk[1]);go(q.risk[2]);sideQuestInteraction();time=q.deadline+.01;RouteChoices.update(dt)');assert(r('q.phase==="failed"&&!q.rewarded&&q.necropolisPass.until===null&&emberRewards===0&&gold===0'));
 init(0,hz);r('go(q.risk[0]);go(q.risk[1]);go(q.risk[2]);sideQuestInteraction();p.x+=650;RouteChoices.update(dt)');assert(r('q.phase==="failed"&&!q.rewarded&&q.necropolisPass.until===null&&emberRewards===0&&gold===0'));
 init(0,hz);assert(r('!q.necropolisPass.offered&&q.necropolisPass.until===null&&!q.rewarded&&gold===0'));
}
console.log(JSON.stringify({nativeTraversals:rows,actualDefenders:true,noEmberNoReward:true,refill:true,death:true,timeout:true,rangeFailure:true,replay:true,unchangedReward:true},null,2));
