const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
for(const viewport of [[1024,768],[390,844]]){
 const app=load(root,viewport),run=app.run;
 run("main();map=0;level=0;hero=0;save.gold=0;save.midas=false;save.mapChart=false;main()");
 assert.match(app.get("panel").innerHTML,/Погребальный огонь/);assert(run("Expedition.open()"));assert.match(app.get("panel").innerHTML,/12 минут/);assert(run("Expedition.begin()"));
 assert(run("Expedition.active()&&!sideQuest&&!sideSecret&&!soulCache&&!challengeDiscovery&&!p.challenge&&!guardianRun.spawned&&RouteChoices.markers().length===0"));
 const gates=run("JSON.stringify(CampaignProgress.maps.map(m=>[CampaignProgress.isUnlocked(m.id),CampaignProgress.isCleared(m.id)]))"), relics=run("JSON.stringify(save.relics)");
 assert(run("Expedition.markers().length===1&&!finish(true)"));
 assert.equal(run("save.gold"),0);
 run("spawnCD=9999;var q=Expedition.snapshot();p.x=q.fire.x;p.y=q.fire.y;Expedition.update(.04);render()");assert(!app.get("sideQuestInteract").classList.contains("hidden"));assert(run("sideQuestInteraction()&&state==='expedition-choice'"));
 const t=run("time");run("update(1);resume()");assert.equal(run("time"),t);assert.equal(run("state"),"expedition-choice");
 assert(run("Expedition.choose('defend')&&!Expedition.choose('hunt')"));
 run("Expedition.update(1)");assert(run("q.hold===1")); // siege mobs begin outside the fire
 run("q.targets[0].x=q.fire.x;q.targets[0].y=q.fire.y;Expedition.update(1)");assert.equal(run("q.hold"),1);
 run("p.x+=120;Expedition.update(1)");assert.equal(run("q.hold"),1);
 run("p.x=q.fire.x;p.y=q.fire.y;for(const e of q.targets)hit(e,1e9);Expedition.update(22);for(const e of q.targets)if(!e.dead)hit(e,1e9);Expedition.update(22)");assert(run("q.phase==='return'&&q.wave"));
 assert(run("!finish(true)&&!Expedition.offer()&&save.gold===0&&gold===0"));
 run("p.x=q.camp.x;p.y=q.camp.y;sideQuestInteraction()");assert(run("Expedition.choose('safe')&&state==='over'"));
 assert.equal(run("save.gold"),25);assert.match(app.get("panel").innerHTML,/Список последнего дозора/);assert(run("RunAnalytics.getSummary().includes('Список последнего дозора')"));assert(!run("Expedition.choose('safe')"));run("finish(true);finish(false)");assert.equal(run("save.gold"),25);
 assert.equal(run("JSON.stringify(CampaignProgress.maps.map(m=>[CampaignProgress.isUnlocked(m.id),CampaignProgress.isCleared(m.id)]))"),gates);assert.equal(run("JSON.stringify(save.relics)"),relics);
 assert.equal(JSON.parse(app.storage.get("grimborn_3d_solo_save_v1")).expeditionFire.clears,1);
 // Retry a hunt plus optional captain. Actual combat hit/death and normal
 // recurring warning machinery; not a campaign guardian or wave bounty.
 assert(run("Expedition.begin()"));run("q=Expedition.snapshot();p.x=q.fire.x;p.y=q.fire.y;Expedition.offer();Expedition.choose('hunt');p.x=q.hunt.x;p.y=q.hunt.y;Expedition.offer()");
 assert(run("q.boss.big&&q.boss.miniBoss&&!q.boss.finalGuardian&&q.boss.expeditionRole==='hunt'"));
 run("hit(q.boss,1e9);Expedition.update(.04);p.x=q.camp.x;p.y=q.camp.y;Expedition.offer();Expedition.choose('risk')");
 assert(run("q.phase==='final'&&q.risk&&!finish(true)"));
 run("p.x=q.final.x;p.y=q.final.y;Expedition.offer()");assert(run("q.boss.expeditionRole==='final'&&q.boss.type===3&&q.boss.miniBoss"));
 run("hit(q.boss,1e9);Expedition.update(.04);p.x=q.camp.x;p.y=q.camp.y;Expedition.offer()");
 assert.equal(run("save.gold"),110);assert.equal(run("save.expeditionFire.risks"),1);assert.match(app.get("panel").innerHTML,/Последний знак капитана/);assert(run("ExpeditionLedger.progress().risks===1"));
 // Death and exit/timeout never pay, nor create soul cache or campaign progress.
 for(const loss of ["death","exit","time"]){
  run("Expedition.begin();save.soulStone=true;q=Expedition.snapshot();p.x=q.fire.x;p.y=q.fire.y;Expedition.offer();Expedition.choose('hunt')");
  if(loss==="death")run("p.hp=0;update(.04)");else if(loss==="exit")run("pause();finish(false)");else run("time=720;Expedition.update(.04)");
  assert.equal(run("state"),"over");assert.equal(run("save.gold"),110);assert(!run("save.pendingSoul"));assert.equal(run("save.expeditionFire.clears"),2);
 }
 run("main();start();");assert(run("!Expedition.active()&&sideQuest&&sideSecret&&RouteChoices.markers().length>0"));run("time=179;nextBoss=180;spawnCD=9999;update(2)");assert(run("activeBosses().some(e=>e.economyWave===1)&&gold>0"));
 assert.equal(run("JSON.stringify(CampaignProgress.maps.map(m=>[CampaignProgress.isUnlocked(m.id),CampaignProgress.isCleared(m.id)]))"),gates);
 console.log("PASS",viewport.join("x"),"defence, contest, hunt, captain, pause, keyboard/touch button, retry, death, timeout, settlement, save, campaign isolation");
}
