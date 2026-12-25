const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),root=path.resolve(__dirname,"..");
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
h=h.replace("style:{},handlers,innerHTML:","style:{},dataset:{},handlers,innerHTML:").replace("querySelector(){return null}","querySelector(sel){return get(sel)}");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const J="grimveil_dot_journal_v1",S="grimveil_dot_save_v1",old={gold:987654,health:25},seed={gold:321,kills:5,best:15,morbiusHero:true};
function open(entry,view,extra={}){return load(root,view,{entry,actualEdition:true,storage:{grimveil_test_save_v1:old,[S]:seed,...extra}});}
const obj=(r,expr)=>JSON.parse(r("JSON.stringify("+expr+")"));
function walk(r,site,limit=900){
 // Actual updatePlayer input/continuous collision, not a position teleport.
 return r(`(()=>{const t=${site};let n=0;
 for(;n<${limit}&&Math.hypot(p.x-t.x,p.y-t.y)>36;n++){
  if(state==="upgrade"){selectSkill(0);continue;}
  if(state!=="play")return false;
  const dx=t.x-p.x,dy=t.y-p.y,l=Math.hypot(dx,dy);mx=dx/l;my=dy/l;update(.05);
 }
 mx=my=0;return Math.hypot(p.x-t.x,p.y-t.y)<=36&&state==="play";})()`);
}
for(const entry of ["index.html","play.html"])for(const view of [[390,844],[844,390]]){
 const a=open(entry,view),r=a.run;
 r("enterOpening();map=2;hero=2;main();var dotSpawns=[];GameEvents.on('enemy:spawn',e=>{if(e.dotExpedition)dotSpawns.push({outside:Math.abs(e.x-p.x)>=W/2+18||Math.abs((e.y-p.y)*.72)>=H/2+18,type:e.type})})");
 const saveBefore=r("JSON.stringify(save)");
 assert(r("DotExpedition.open()"));assert.equal(r("state"),"dotBrief");assert.match(a.get("panel").innerHTML,/ЗАБЫТЫЙ ТРАКТ/);
 assert(r("DotExpedition.fromBrief()"));assert.equal(r("state"),"play");assert(r("DotExpedition.active()&&morbiusEncounterDone&&!soulCache&&!challengeDiscovery&&map===0"));
 const initial=obj(r,"DotExpedition.snapshot()");
 for(const pt of [initial.camp,initial.gate,initial.exit,...initial.sites])assert(!r(`LocationGeometry.blocked(0,${pt.x},${pt.y},13)`),"clear site");
 assert(!r("DotExpedition.interact()"));assert(!r("FieldJournal.settle('return')"));assert(!r("finish(true)"));
 assert(walk(r,"DotExpedition.snapshot().gate"),"actual outbound walk to gate");
 assert(r("DotExpedition.interact()"));assert(r("DotExpedition.inVeil()"));assert.equal(obj(r,"DotExpedition.snapshot()").pressure,0);
 assert(r("enemies.length===0&&shots.length===0&&enemyShots.length===0"));
 // Actual pause freezes pressure/time; the explicit action is blocked.
 r("pause()");assert(a.get("dotExpAction").classList.contains("hidden"));const frozen=obj(r,"DotExpedition.snapshot()");const elapsed=r("time");
 r("update(.5)");assert.equal(r("time"),elapsed);assert.deepEqual(obj(r,"DotExpedition.snapshot()"),frozen);assert(!r("DotExpedition.interact()"));r("resume()");
 assert(walk(r,"DotExpedition.snapshot().sites[0]"),"actual inner walk to first sample");
 assert(r("DotExpedition.interact()"));assert.equal(obj(r,"DotExpedition.snapshot()").samples.length,1);assert(!r("DotExpedition.interact()"),"same physical evidence not twice");
 // Engine damage/combat actually updates run kills, no legacy save awards.
 r("var mob=enemies.find(e=>!e.dead);if(mob){mob.ghostPhase=0;p.crit=0;hit(mob,10000,'arrow',{ownerId:'solo'});}");
 assert.equal(r("JSON.stringify(save)"),saveBefore);
 assert(walk(r,"DotExpedition.snapshot().exit"),"actual inner return walk");
 assert(r("DotExpedition.interact()"));assert.equal(obj(r,"DotExpedition.snapshot()").phase,"return");assert(!r("DotExpedition.interact()"));
 assert.equal(obj(r,"FieldJournal.snapshot()").recent.length,0,"no reward at gate");
 assert(walk(r,"DotExpedition.snapshot().camp"),"actual camp walk");assert(r("DotExpedition.interact()"));assert.equal(r("state"),"over");
 const record=obj(r,"FieldJournal.snapshot()"),rec=record.recent[0];assert.equal(rec.mode,"expedition");assert.equal(rec.outcome,"return");assert.equal(rec.samples,1);assert(rec.peak>=6);assert.deepEqual(record.best,{});assert.equal(record.expeditionBest[2].samples,1);
 r("DotExpedition.interact();DotExpedition.finish('return');finish(false);FieldJournal.settle('return')");
 assert.deepEqual(obj(r,"FieldJournal.snapshot()"),record);
 assert.equal(r("JSON.stringify(save)"),saveBefore);assert.equal(a.storage.get(S),JSON.stringify(seed),"no campaign save write");
 assert.equal(a.storage.get("grimveil_test_save_v1"),JSON.stringify(old));
 r("main()");assert.equal(r("map"),2);assert(!r("DotExpedition.active()"));
 r("FieldJournal.open()");assert.match(a.get("panel").innerHTML,/Доставлено 1\/3/);
 const b=open(entry,view,{[J]:JSON.parse(a.storage.get(J))});assert.deepEqual(obj(b.run,"FieldJournal.snapshot()"),record);
 console.log("PASS actual movement, transitions, loot provenance, pause, campaign isolation, journal persistence",entry,view.join("x"),"peak",rec.peak);
 // No survival schedule even after its normal 180s boss threshold. Controlled
 // HP in this stress fixture tests cap and direct distortion, not balance.
 r("main();hero=0;DotExpedition.startRun();var g=DotExpedition.snapshot().gate;p.x=g.x;p.y=g.y;DotExpedition.interact();time=179.9;p.hp=p.max=20000;p.inv=1e6;p.cool=1e6;p.regen=0;update(.2)");
 assert(r("time>180&&!guardianRun.spawned&&nextBoss===180&&!enemies.some(e=>e.big)"));
 r("for(let i=0;i<650;i++){if(state==='upgrade')selectSkill(0);update(.12)}");
 const stressed=obj(r,"DotExpedition.snapshot()");assert(stressed.pressure>=40&&stressed.peak>=40);
 assert(r("p.hp<p.max"),"distortion bypasses invulnerability");assert(r("enemies.filter(e=>!e.dead).length<=12&&!enemies.some(e=>e.big)&&nextBoss===180&&!guardianRun.spawned&&gold===0"));
 assert(r("!portal&&!soulCache"));assert(r("dotSpawns.length>0&&dotSpawns.every(e=>e.outside&&[0,1,3,5].includes(e.type))"),"all native expedition spawns begin beyond the viewport");assert.equal(r("JSON.stringify(save)"),saveBefore);
 r("pause();DotExpedition.confirmAbandon()");assert.match(a.get("panel").innerHTML,/потеряны/);assert(r("DotExpedition.abandon()"));
 const exit=obj(r,"FieldJournal.snapshot()").recent[0];assert.equal(exit.outcome,"exit");assert.equal(exit.samples,0);
 // Actual death must lose a collected sample, cannot settle as survival win.
 r("main();hero=0;DotExpedition.startRun();var g=DotExpedition.snapshot().gate;p.x=g.x;p.y=g.y;DotExpedition.interact();var t=DotExpedition.snapshot().sites[0];p.x=t.x;p.y=t.y;DotExpedition.interact();p.hp=.1;p.inv=0;p.regen=0;takeDamage(10000);update(.03)");
 const dead=obj(r,"FieldJournal.snapshot()").recent[0];assert.equal(dead.outcome,"dead");assert.equal(dead.found,1);assert.equal(dead.samples,0);assert.equal(r("state"),"over");
 assert.equal(r("JSON.stringify(save)"),saveBefore);
 console.log("PASS stress cap/no survival bosses or gold; distortion direct, exit and death loss",entry,view.join("x"));
}
{
 const a=open("index.html",[390,844]),r=a.run;r("enterOpening();hero=0;DotExpedition.startRun();var g=DotExpedition.snapshot().gate;p.x=g.x;p.y=g.y;DotExpedition.interact();");
 // Proof cannot be forged via the public journal; copied site state is not writable.
 r("const fake=DotExpedition.snapshot();fake.phase='return';fake.samples.push('deep');FieldJournal.settle('return');DotExpedition.finish('return');");
 assert.equal(obj(r,"FieldJournal.snapshot()").recent.length,0);
 r("p.ownerId='peer';FieldJournal.settle('exit');DotExpedition.finish('exit')");assert.equal(obj(r,"FieldJournal.snapshot()").recent.length,0);const staleTime=r("time");r("update(1)");assert.equal(r("time"),staleTime,"invalid owner cannot fall back into legacy clock");
 r("p.ownerId='solo';window.CampaignCoop={active:true};DotExpedition.finish('exit');FieldJournal.settle('exit')");assert.equal(obj(r,"FieldJournal.snapshot()").recent.length,0);
 console.log("PASS forged proof, peer and coop cannot settle");
}
