/* Real engine / entry-point regression for all twenty rare encounters. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const a=load(root),r=a.run;
assert.equal(r("RandomEncounterDefs.length"),20);
assert.equal(r("new Set(RandomEncounterDefs.map(d=>d.id)).size"),20);
assert.equal(r("(()=>{let n=0;for(let i=0;i<10000;i++){let k=0;const v=rollEncounterPlan(()=>k++===0?(i+.5)/10000:.5);if(v)n++;}return n;})()"),300);
assert.equal(r("rollEncounterPlan(()=>.03)"),null);
for(let i=0;i<20;i++)assert.equal(r(`(()=>{let j=0;return rollEncounterPlan(()=>[.01,(${i}+.5)/20,.5][j++]).index;})()`),i);
r("start();encounterPlan={index:0,at:80};time=79;updateRandomEncounter(.01)");
assert.equal(r("randomEncounter"),null);
r("time=80;updateRandomEncounter(.01)");
assert.equal(r("randomEncounter.index"),0);assert.equal(r("encounterPlan"),null);
const results=[];
for(let i=0;i<20;i++){
 r(`main();hero=0;level=0;map=0;start();encounterPlan=null;gold=30;p.hp=p.max=2000;p.damage=30;p.need=1e9;p.cool=999;spawnCD=999999;nextBoss=999999;forceRandomEncounter(${i});render();p.x=randomEncounter.x;p.y=randomEncounter.y;if(${i}===16)p.ritualRank=2;updateRandomEncounter(.01)`);
 assert.equal(r("state"),"encounter");assert.match(a.get("panel").innerHTML,/НАГРАДА/);assert(a.get("panel").innerHTML.includes(r("randomEncounter.def.name")));
 r("resume()");assert.equal(r("state"),"encounter");
 r("let eventBefore"+i+"=gold;let eventId"+i+"=randomEncounter.id;");
 let ans=i===5?"free":i===16?"well:ritualRank":"accept";
 assert(r(`resolveRandomEncounter(randomEncounter.id,"${ans}")`));assert.equal(r("state"),"play");
 // Canonical choices and actual objectives; no direct reward injection.
 if(r("randomEncounter.phase")==="active"){
  const mode=r("randomEncounter.mode");
  if(mode==="collect"){r("for(const q of randomEncounter.points){p.x=q.x;p.y=q.y;for(let j=0;j<15;j++){time+=.1;updateRandomEncounter(.1);}}");}
  else if(mode==="rest"){r("p.hp=p.max*.5;const restHP=p.hp;takeDamage(80);if(p.hp!==restHP)throw Error('safe zone');for(let j=0;j<151;j++){time+=.1;updateRandomEncounter(.1);}") }
  else if(mode==="escort"){r("for(let j=0;j<350&&encounterActive();j++){time+=.1;p.x=randomEncounter.x;p.y=randomEncounter.y;updateRandomEncounter(.1);for(const m of randomEncounter.targets)if(!m.dead){m.ghostPhase=0;hit(m,1e9);}}");}
  else if(mode==="siege"||mode==="rain"){r("while(encounterActive()&&time<65){time+=.25;if(randomEncounter.mode===\"rain\"){const h=randomEncounter.hazards.find(h=>!h.hit);if(h&&dist(p,h)<h.radius+5)p.x=h.x+h.radius+20;}updateRandomEncounter(.25);for(const m of randomEncounter.targets)if(!m.dead){m.ghostPhase=0;hit(m,1e9);}}");}
  else {
   if(mode==="arena"){r("p.x=randomEncounter.x+400;boundEncounterArena()");assert(r("dist(p,randomEncounter)<randomEncounter.arenaRadius"));r("p.x=randomEncounter.x;p.y=randomEncounter.y");}
   if(mode==="eater"){r("updateRandomEncounter(.01);const thief=randomEncounter.targets[0];gems=[{x:thief.x,y:thief.y,value:9}];time+=.1;updateRandomEncounter(.1)");assert.equal(r("randomEncounter.stolen"),9);assert(r("gems[0].used"));}
   r("for(let j=0;j<260&&encounterActive();j++){time+=.25;updateRandomEncounter(.25);for(const m of randomEncounter.targets)if(!m.dead){m.ghostPhase=0;hit(m,1e9);}if(randomEncounter.mode==='caravan'){p.x=randomEncounter.x;p.y=randomEncounter.y;}}");
  }
 }
 assert.equal(r("randomEncounter.phase"),"done",r("randomEncounter.def.name"));
 assert(r("randomEncounter.rewarded&&randomEncounter.result.amount>0"));
 assert(r(`gold>eventBefore${i}`),"net positive gold on success");
 let goldAfter=r("gold");assert.equal(r(`resolveRandomEncounter(eventId${i},"accept")`),false);assert.equal(r("finishRandomEncounter(true)"),false);assert.equal(r("gold"),goldAfter);
 r("render()");results.push(r("randomEncounter.def.name"));
}
assert.equal(results.length,20);
console.log("Success paths, actual rewards, all 20 event render paths and idempotence:",results.join(", "),"PASS");
r("main();start();encounterPlan=null;forceRandomEncounter(0);p.x=randomEncounter.x;updateRandomEncounter(.01);resolveRandomEncounter(randomEncounter.id,'decline')");assert.equal(r("randomEncounter.phase"),"declined");assert.equal(r("gold"),0);
r("start();encounterPlan=null;forceRandomEncounter(3);p.x=randomEncounter.x;updateRandomEncounter(.01);resolveRandomEncounter(randomEncounter.id,'accept');time+=30;p.x+=500;updateRandomEncounter(.01)");assert.equal(r("randomEncounter.phase"),"failed");assert.equal(r("gold"),0);
r("start();encounterPlan=null;forceRandomEncounter(5);p.x=randomEncounter.x;updateRandomEncounter(.01);resolveRandomEncounter(randomEncounter.id,'banish');for(let j=0;j<40&&encounterActive();j++){time+=.5;updateRandomEncounter(.5);for(const m of randomEncounter.targets)if(!m.dead){m.ghostPhase=0;hit(m,1e9);}}");assert.equal(r("gold"),45);
r("start();encounterPlan=null;forceRandomEncounter(4);p.x=randomEncounter.x;updateRandomEncounter(.01)");assert.equal(r("resolveRandomEncounter(randomEncounter.id,'accept')"),false);assert.equal(r("gold"),0);assert(r("resolveRandomEncounter(randomEncounter.id,'later')"));assert.equal(r("state"),"play");
r("start();encounterPlan=null;forceRandomEncounter(7);p.x=randomEncounter.x;updateRandomEncounter(.01);let hpBefore=p.hp;resolveRandomEncounter(randomEncounter.id,'accept')");assert(Math.abs(r("p.hp/hpBefore")-.8)<1e-8);assert.equal(r("encounterModifier('damage')"),1.35);r("time+=121");assert.equal(r("encounterModifier('damage')"),1);
r("start();encounterPlan=null;forceRandomEncounter(0);p.x=randomEncounter.x;updateRandomEncounter(.01);resolveRandomEncounter(randomEncounter.id,'accept');updateRandomEncounter(.01);render()");assert(r("encounterActive()&&randomEncounter.targets.length===4"));
r("pause();pauseTab('map')");assert(r("atlasMarkers(true).some(m=>m.name.includes('Лагерь'))"));r("resume();start()");assert.equal(r("randomEncounter"),null);assert.equal(r("encounterBuffs.length"),0);
console.log("3% one-time roll, all selections, failure/refusal, alternate necromancer path, cost guards, expiry, reset, map and active rendering PASS");
