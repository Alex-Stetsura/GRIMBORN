const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const app=load(root),r=app.run;
const start=(m=1)=>r(`main();map=${m};level=0;hero=0;start();encounterPlan=null;nextBoss=1800;spawnCD=9999;save.equippedRelic=null;p.relic=null;p.hp=p.max=500;`);
function clearFork(k){
 r(`var routeQ=RouteChoices.current;p.x=routeQ.fork.x;p.y=routeQ.fork.y;RouteChoices.update();Object.assign(p,routeQ.${k}[0]);RouteChoices.update()`);
 assert(r("routeQ.phase==='active'"));
 if(k==="risk")r("for(const e of routeQ.targets)hit(e,1e9);");
 r(`for(const q of routeQ.${k}.slice(1)){Object.assign(p,q);RouteChoices.update()}`);
 assert(r("routeQ.phase==='done'&&routeQ.rewarded"));
}
function guardian(){
 r("time=1800;Object.assign(p,LocationGeometry.free(map,950,-670,12));spawnFinalGuardian();var g=guardianRun.enemy;");
 assert(r("!!g&&GuardianArena.active()"));
}
start();assert(!r("CaveSupports.active()"));guardian();
assert.equal(r("CaveSupports.points().length"),3);
assert(r("CaveSupports.points().every(s=>s.kind==='crystal'&&!LocationGeometry.blocked(map,s.x,s.y,24)&&dist(s,GuardianArena.snapshot())<GuardianArena.snapshot().radius-CaveSupports.radius)"));
assert(r("CaveSupports.points().every((s,i,a)=>a.every((o,j)=>j===i||dist(s,o)>CaveSupports.radius*2))"));
const gates=r("JSON.stringify(CampaignProgress.maps.map(m=>CampaignProgress.isUnlocked(m.id)))");
const relics=r("JSON.stringify(save.relics)");
 // Use actual GuardianRules warning geometry, locked candidate player position.
 r(`var s=CaveSupports.points()[0];var aim=null;for(let i=0;i<32&&!aim;i++){let a=i*Math.PI/16,q={x:s.x+Math.cos(a)*51,y:s.y+Math.sin(a)*51};if(!LocationGeometry.blocked(1,q.x,q.y,12)&&GuardianRules.attack(g.guardianProfile.kind,1,g,q).some(z=>insideBossZone(z,s.x,s.y)))aim=q;}Object.assign(p,aim);beginGuardianWarning(g);`);
assert(r("g.warn>0&&g.specialZones.some(q=>insideBossZone(q,s.x,s.y))&&CaveSupports.points()[0].phase==='intact'"));
r("p.x+=75;finishRecurringSpecial(g);advanceRecurringSpecial(g,g.specialDuration)");
assert(r("CaveSupports.points()[0].phase==='warning'"));
r("var locked=CaveSupports.points()[0];var targetHP=g.hp;time=locked.impactAt-.05;CaveSupports.tick();render()");assert.equal(r("g.hp===targetHP"),true);
r("Object.assign(g,{x:s.x,y:s.y});Object.assign(p,{x:s.x,y:s.y});p.inv=0;p.crit=1;p.critPower=100;p.damage=1e6;p.giantRank=100;p.leech=1;p.leechBudget=100;var hpBefore=p.hp;time=locked.impactAt;CaveSupports.tick();render()");
assert(r("Math.abs(g.hp-(targetHP-g.max*.025))<1e-6"));assert(r("p.hp<hpBefore&&Math.abs(hpBefore-p.hp-24*diff[level][2]*(1-p.armor))<1e-6"));assert(r("CaveSupports.points()[0].phase==='spent'"));
r("var once=g.hp;time+=3;CaveSupports.tick();for(const q of g.specialZones)CaveSupports.zone(g,q)");
assert.equal(r("g.hp"),r("once"));assert.equal(r("JSON.stringify(CampaignProgress.maps.map(m=>CampaignProgress.isUnlocked(m.id)))"),gates);assert.equal(r("JSON.stringify(save.relics)"),relics);
 // Risk/safe routes are actual existing interactions and one-time rewards.
 for(const k of ["risk","safe"]){
  start();clearFork(k);guardian();assert.equal(r("CaveSupports.route()"),k);assert.equal(r("CaveSupports.points().length"),4);
  assert.equal(r("CaveSupports.points().filter(s=>s.kind==='shelter').length"),k==="safe"?1:0);
 }
 // Safe structure prevents one actual special hit and ONLY that hit.
 r("var sh=CaveSupports.points().find(s=>s.kind==='shelter');Object.assign(p,sh);p.inv=0;g.specialZones=[{shape:'disc',x:p.x,y:p.y,r:60,t:0,d:1}];g.specialDamage=30;g.specialDuration=1;g.specialElapsed=0;g.specialHit=false;var hpBefore=p.hp;advanceRecurringSpecial(g,.1)");
 assert(r("p.hp===hpBefore&&CaveSupports.points().find(s=>s.kind==='shelter').phase==='spent'"));
 r("p.inv=0;g.specialElapsed=0;g.specialHit=false;advanceRecurringSpecial(g,.1)");
 assert(r("p.hp<hpBefore"));
 // Abandoned route or challenge is unchanged; 8-map and forest expedition gates.
 start();r("var routeQ=RouteChoices.current;Object.assign(p,routeQ.fork);RouteChoices.update();Object.assign(p,routeQ.risk[0]);RouteChoices.update();RouteChoices.cancel()");guardian();assert.equal(r("CaveSupports.points().length"),3);
 for(let m=0;m<8;m++)if(m!==1){start(m);guardian();assert(r("!CaveSupports.active()&&CaveSupports.points().length===0"));}
 start();r("p.challenge={id:'dash'}");guardian();assert(r("!CaveSupports.active()"));
 // Lethal player and nearly-dead guardian in one collapse: death takes precedence;
 // no campaign clear or relic or payout can be granted.
 start();guardian();
 r("var s=CaveSupports.points()[0];g.specialZones=[{shape:'disc',x:s.x,y:s.y,r:30,t:0,d:1}];g.specialDuration=1;g.specialElapsed=0;g.specialHit=false;advanceRecurringSpecial(g,.1);var locked=CaveSupports.points()[0];Object.assign(g,{x:s.x,y:s.y,hp:1});Object.assign(p,{x:s.x,y:s.y,hp:1,inv:0});time=locked.impactAt;CaveSupports.tick();");
 assert(r("p.hp<=0&&g.hp===1&&!guardianRun.defeated"));
 r("resolvePlayerLethal()");assert(r("state==='over'&&!CaveSupports.active()"));
 assert(r("DeathReview.getReport().events[DeathReview.getReport().fatal].kindLabel==='Обвал кристалла'"));
 assert.equal(r("JSON.stringify(save.relics)"),relics);
 start();assert(r("CaveSupports.points().length===0&&!CaveSupports.active()"));
 console.log("PASS actual Cave guardian warnings and timed collapse; terrain damage cap, both sides, no crit/leech abuse, no repeat, route payoff, single safe hit, abandoned/other map/trial isolation, simultaneous lethal loss, reset");
