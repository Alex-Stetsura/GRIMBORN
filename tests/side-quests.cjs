const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const app=load(root),run=app.run;
const defs=run("SideQuestRules.defs.map(q=>q.id)");assert.equal(new Set(defs).size,8);
for(let m=0;m<8;m++){
 run(`hero=0;map=${m};level=0;start();encounterPlan=null;spawnCD=9999;nextBoss=9999;p.need=1e9;p.hp=p.max=1e5;`);
 assert(run("sideQuest&&sideSecret&&!sideQuest.discovered&&!sideSecret.discovered"));
 assert(run("!LocationGeometry.blocked(map,sideQuest.x,sideQuest.y,24)&&!LocationGeometry.blocked(map,sideSecret.x,sideSecret.y,16)"));
 assert.equal(run("sideQuestMarkers().length"),0);
 const oldTime=run("time");run("p.x=sideQuest.x;p.y=sideQuest.y;sideQuestUpdate(.04);render()");assert(run("sideQuest.discovered&&state==='play'"));assert.equal(run("sideQuestMarkers().length"),1);
 assert(run("sideQuestInteraction()&&state==='sideQuest'"));assert.match(app.get("panel").innerHTML,/ПОБОЧНОЕ ЗАДАНИЕ/);
 run("update(1);resume()");assert.equal(run("time"),oldTime);assert.equal(run("state"),"sideQuest");
 assert(run("resolveSideQuest(sideQuest.id,true)&&sideQuestActive()&&!resolveSideQuest(sideQuest.id,true)"));
 run("sideQuestUpdate(.04);render()");assert(run("sideQuest.targets.length===3&&sideQuest.boss.questBoss&&sideQuest.boss.big&&sideQuest.boss.miniBoss&&sideQuest.boss.hp>0"));
 run("var testQ=sideQuest;var tb=testQ.boss;tb.attack=0;BossTypes.update(tb,.04,90)");assert(run("tb.warn>0&&tb.specialZones.length>=2"));
 const z=run("JSON.stringify(tb.specialZones)");run("p.x+=75;BossTypes.update(tb,.04,100)");assert.equal(run("JSON.stringify(tb.specialZones)"),z);
 run("tb.hp=tb.max*.25;BossTypes.update(tb,.04,100);tb.attack=0;BossTypes.update(tb,.04,100)");assert(run("tb.phase===2&&tb.warn>0"));
 // Actual hit path must grant no map unlock or curse soul for mini-boss.
 const before=run("JSON.stringify({forest:save.forest,ashlands:save.ashlands,unlock:save.campaignUnlocked,bossSouls:bossSouls.length,gold})");
 run("p.crit=0;for(const e of testQ.targets)hit(e,1e9,'normal')");
 assert.equal(run("JSON.stringify({forest:save.forest,ashlands:save.ashlands,unlock:save.campaignUnlocked,bossSouls:bossSouls.length,gold})"),before);
 run("p.x=testQ.x;p.y=testQ.y;sideQuestUpdate(.04)");
 if(run("testQ.def.mode==='collect'")){if(run("!!testQ.necropolis")){run("for(const a of testQ.points){p.x=a.x;p.y=a.y;for(let i=0;i<32;i++)sideQuestUpdate(.04)}");assert(run("testQ.points.every(a=>!a.done)&&!testQ.rewarded"));run("for(const a of testQ.points){p.x=a.x;p.y=a.y;sideQuestUpdate(.04);if(!sideQuestInteraction())throw Error('Explicit epitaph interaction failed');sideQuestUpdate(.04)}");assert(run("testQ.points.every(a=>a.done)&&NecropolisEpitaphs.saved().length===3"));}else run("for(const a of testQ.points){p.x=a.x;p.y=a.y;for(let i=0;i<32;i++)sideQuestUpdate(.04)}");}
 if(run("testQ.def.mode==='hold'")){if(run("!!testQ.cart")){run("p.x=testQ.cart.load.x;p.y=testQ.cart.load.y;sideQuestUpdate(.04);if(!sideQuestInteraction())throw Error('Well interaction failed');p.x=testQ.cart.pour.x;p.y=testQ.cart.pour.y;sideQuestUpdate(.04);if(!sideQuestInteraction())throw Error('Cart interaction failed');sideQuestUpdate(.04)");}else run("for(let i=0;i<305;i++)sideQuestUpdate(.04)");}
 if(run("!!testQ.fortress")){assert(run("testQ.phase==='active'&&!testQ.rewarded"));run("p.x=testQ.fortress.flag.x;p.y=testQ.fortress.flag.y;for(let i=0;i<32;i++)sideQuestUpdate(.04)");assert(run("testQ.fortress.cap"));}
 assert(run("testQ.phase==='done'&&testQ.rewarded"));assert.equal(run("gold"),run("Economy.amount(35)"));
 assert(!run("sideQuestGrant(testQ)"));assert.equal(run("gold"),run("Economy.amount(35)"));
 run("p.x=sideSecret.x;p.y=sideSecret.y;sideQuestUpdate(.04)");assert(run("sideSecret.discovered&&sideQuestInteraction()"));assert(run("resolveSideQuest(sideSecret.id,true)&&sideSecret.phase==='done'"));assert(Math.abs(run("gold")-run("Economy.amount(35)+Economy.amount(20)"))<1e-8);
 assert(!run("sideQuestGrant(sideSecret)"));assert(Math.abs(run("gold")-run("Economy.amount(35)+Economy.amount(20)"))<1e-8);
 // Restart, decline, and fail without rewards or surviving quest units.
 run(`start();map=${m};sideQuestReset();p.x=sideQuest.x;p.y=sideQuest.y;sideQuestInteraction();resolveSideQuest(sideQuest.id,false)`);
 assert(run("sideQuest.phase==='declined'&&!sideQuestInteraction()&&gold===0"));
 run("sideQuestReset();p.x=sideQuest.x;p.y=sideQuest.y;sideQuestInteraction();resolveSideQuest(sideQuest.id,true);sideQuestUpdate(.04);p.x+=600;sideQuestUpdate(.04)");
 assert(run("sideQuest.phase==='failed'&&sideQuest.targets.every(e=>e.dead)&&gold===0"));
}
console.log("PASS: 8 real index runs, deterministic sites and discoverable markers; explicit safe offer, refusal, 2-phase locked warning, actual combat defeat, collection/hold goals, one reward, secret reward, no unlock or boss soul, range failure and cleanup.");
