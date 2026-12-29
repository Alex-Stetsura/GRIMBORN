const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
for(const viewport of [[1024,768],[390,844]]){
 const a=load(root,viewport),r=a.run;
 r("var routeGain=0;GameEvents.on('route:complete',v=>{routeGain=v.gold})");
 const start=()=>r("main();hero=0;map=2;level=0;save.campaign.unlocked[2]=true;start();encounterPlan=null;spawnCD=9999;nextBoss=9999;p.need=1e9;p.hp=p.max=1e4;var q=RouteChoices.current;var v=q.village;var visit=(s)=>{Object.assign(p,{x:s.x,y:s.y});update(.04);render()};");
 const choose=k=>r(`visit(q.fork);visit(q.${k}[0]);`);
 const guide=()=>r(`for(let i=0;i<1800&&q.phase==='active';i++){const ws=v.witnesses.filter(w=>w.phase==='following');if(ws.length){const w=ws[0],goal=w.index<0?q.fork:q[q.selected][Math.min(w.index,q[q.selected].length-1)];const dx=goal.x-w.x,dy=goal.y-w.y,len=Math.hypot(dx,dy)||1,step=Math.min(70,len);Object.assign(p,LocationGeometry.free(2,w.x+dx/len*step,w.y+dy/len*step,12));}else Object.assign(p,q.memorial);update(.04);if(i%30===0)render();}`);
 start();assert(r("q.homes.length===2&&q.village.witnesses.every((w,i)=>w.x===q.homes[i].x&&w.y===q.homes[i].y)"));
 assert(r("['risk','safe'].every(k=>[q.fork,...q[k]].every((pt,i,a)=>!LocationGeometry.blocked(map,pt.x,pt.y,22)&&(!i||!LocationGeometry.firstBlock(map,a[i-1].x,a[i-1].y,pt.x-a[i-1].x,pt.y-a[i-1].y,15))))"));
 assert(r("q.safe.length>q.risk.length&&q.memorial.x===q.safe.at(-1).x&&q.memorial.y===q.risk.at(-1).y"));
 choose("risk");assert(r("q.phase==='active'&&q.targets.length===3&&q.village.witnesses.every(w=>w.phase==='following')"));
 const before=r("JSON.stringify(v.witnesses.map(w=>[w.x,w.y,w.hp]))");
 r("pause();update(1);resume()");assert.equal(r("JSON.stringify(v.witnesses.map(w=>[w.x,w.y,w.hp]))"),before);
 r("var mob=q.targets[0],w=v.witnesses[0];Object.assign(p,{x:q.fork.x+260,y:q.fork.y});var savedX=w.x,savedY=w.y;VillageWitnesses.tick(q,.04)");
 assert(r("w.x===savedX&&w.y===savedY&&q.phase==='active'"));
 assert(r("VillageWitnesses.goal(mob)===w&&VillageWitnesses.goal({x:p.x,y:p.y,type:10})===null"));
 // Actual targeted contact damages a witness. Nearby player is an intercept.
 r("time=mob.witnessAttackAt+.1;Object.assign(mob,{x:w.x+1,y:w.y});var hp=w.hp;VillageWitnesses.tick(q,.04)");
 assert(r("w.hp<hp"));
 r("visit(q.bell);Object.assign(mob,{x:w.x+1,y:w.y});var hp=w.hp;VillageWitnesses.tick(q,.04)");
 assert(r("v.bellUsed&&VillageWitnesses.goal(mob)===q.bell&&w.hp===hp"));
 r("var bellUntil=v.bellUntil;time=bellUntil+.01;Object.assign(p,{x:w.x+2,y:w.y});VillageWitnesses.tick(q,.04)");
 assert(r("VillageWitnesses.goal(mob)===null&&w.hp===hp")); // hero intercept
 r("visit(q.bell)");assert.equal(r("v.bellUntil"),r("bellUntil"));
 r("p.crit=0;for(const e of q.targets)if(!e.dead)hit(e,1e9)");
 guide();assert(r("q.phase==='done'&&q.rewarded&&v.delivered.length===2"));
 assert(r("routeGain===Economy.amount(28)"));
 assert.equal(r("VillageWitnesses.saved().length"),0);
 const oldgold=r("gold");r("RouteChoices.update(.04)");assert.equal(r("gold"),oldgold);
 // Death after delivery doesn't rewrite the permanent story.
 r("p.hp=0;finish(false)");assert.equal(r("VillageWitnesses.saved().length"),0);
 // Back lane: one slower attacker; force actual contact to lose one witness,
 // then rescue the other through physical waypoints. Half existing reward.
 start();choose("safe");assert(r("q.targets.length===1&&q.targets[0].type===10"));
 r("var mob=q.targets[0],w=v.witnesses[0];Object.assign(p,{x:q.fork.x+270,y:q.fork.y});for(let i=0;i<30&&w.phase!=='lost';i++){Object.assign(mob,{x:w.x+1,y:w.y});time+=1.1;VillageWitnesses.tick(q,.04)}");
 assert(r("w.phase==='lost'&&v.witnesses[1].phase==='following'"));
 r("hit(mob,1e9);var beforeGold=gold");guide();assert(r("q.phase==='done'&&v.delivered.length===1&&v.delivered[0]==='savva'"));
 assert(r("routeGain===Economy.amount(3)&&gold>=beforeGold+Economy.amount(3)"));assert.equal(r("VillageWitnesses.saved().length"),0);
 // True two-body guardian victory is required, not the main-body death.
 r("var priorChoice=JSON.stringify(save.storyConsequences);time=1800;nextBoss=1800;spawnFinalGuardian();hit(guardianRun.enemy,1e9);completeGuardianVictory()");
 assert(r("guardianRun.arm&&!guardianRun.arm.dead&&!guardianRun.defeated&&VillageWitnesses.saved().length===0"));
 r("hit(guardianRun.arm,1e9);completeGuardianVictory()");assert(r("guardianRun.defeated&&VillageWitnesses.saved().join()==='savva'"));assert.equal(r("JSON.stringify(save.storyConsequences)"),r("priorChoice"));
 const one=JSON.parse(a.storage.get("grimborn_3d_solo_save_v1"));assert.deepEqual(one.villageWitnesses.remembered,["savva"]);
 r("main();openStoryJournal()");assert.match(a.get("panel").innerHTML,/Память деревни · 1\/2: Савва/);
 // New run resets witnesses and bell; prior permanent candle remembered.
 start();assert(r("v.witnesses.every(w=>w.hp===w.max&&w.phase==='waiting')&&!v.bellUsed&&VillageWitnesses.saved().join()==='savva'"));
 choose("safe");r("hit(q.targets[0],1e9)");guide();assert(r("q.phase==='done'&&v.delivered.length===2"));
 r("time=1800;nextBoss=1800;spawnFinalGuardian();hit(guardianRun.enemy,1e9);hit(guardianRun.arm,1e9);completeGuardianVictory()");
 assert(r("VillageWitnesses.saved().join()==='marta,savva'"));
 // Abandoned route clears assigned mobs, partial delivery and no loot.
 start();choose("risk");r("RouteChoices.cancel();update(.04)");assert(r("q.phase==='failed'&&q.targets.every(e=>e.dead)&&v.delivered.length===0&&Math.floor(gold)===0"));assert.equal(r("VillageWitnesses.saved().length"),2);
 // Standard routes/challenges and rare plan untouched.
 r("main();map=1;start()");assert(r("!RouteChoices.current.village&&VillageWitnesses.goal({})===null"));
 r("main();map=2;save.challengeUnlocked=true;chosenChallenge='dash';start()");assert(r("!RouteChoices.current"));
 console.log("PASS",viewport.join("x"),"authored doors/roads/fence, native movement, actual mob contact + bell + player intercept, pause/wait, two/one survivors, bounded full/half reward, death, two-part guardian, Leya journal/save, candle/reset/abandon/trial");
}
