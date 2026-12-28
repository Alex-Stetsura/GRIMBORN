// Adapt the existing deterministic, legal-input campaign pilot. This adds
// only visible marked route waypoints and avoidance/approach of visible
// cave deposits; no changes to player position, HP, damage or spawn schedule.
const fs=require("node:fs"),path=require("node:path"),Module=require("node:module");
const route=process.env.CAVE_ROUTE||"none",lure=process.env.CAVE_LURE==="1";
if(!["none","risk","safe"].includes(route))throw Error("Invalid CAVE_ROUTE");
let source=fs.readFileSync(path.join(__dirname,"balance-sim.cjs"),"utf8");
source=source.replace("const picks=[],giftChoices=[]",`const caveMetrics={route:${JSON.stringify(route)},lure:${lure},complete:false,fractures:0,collapses:0,shelter:0,guardianDamage:0,guardianHits:0,playerDamage:0,playerHits:0,proximity:[],phase:[],routeAt:null};const picks=[],giftChoices=[]`);
source=source.replace("GameEvents.on('player:hurt',()=>{damageEvents.count++;});",`GameEvents.on('player:hurt',()=>{damageEvents.count++;});
 GameEvents.on('route:complete',v=>{if(v.map===1){caveMetrics.complete=true;caveMetrics.actualRoute=v.path;caveMetrics.routeAt=time;}});
 GameEvents.on('cave:geology',v=>{caveMetrics.geology=v;});
 GameEvents.on('cave:fracture',()=>caveMetrics.fractures++);
 GameEvents.on('cave:collapse',v=>{caveMetrics.collapses++;caveMetrics.proximity.push({id:v.id,at:time,guardianDistance:v.guardianDistance,playerDistance:v.playerDistance});});
 GameEvents.on('player:hurt',v=>{if(v.kind==='cave-collapse'){caveMetrics.playerDamage+=v.appliedDamage;caveMetrics.playerHits++;}});
 GameEvents.on('cave:shelter',()=>caveMetrics.shelter++);
 GameEvents.on('analytics:damage-dealt',v=>{if(v.kind==='caveCollapse'&&v.enemy?.finalGuardian){caveMetrics.guardianDamage+=v.appliedDamage;caveMetrics.guardianHits++;}});
 GameEvents.on('boss:phase',e=>{if(e.finalGuardian)caveMetrics.phase.push({phase:e.phase,time,hp:e.hp});});`);
source=source.replace("score+=botRnd()*.16;",`
 const routeQ=RouteChoices.current;
 if(map===1&&caveMetrics.route!=="none"&&routeQ&&["waiting","choice","active"].includes(routeQ.phase)){
  let target=routeQ.phase==="waiting"?routeQ.fork:routeQ.phase==="choice"?routeQ[caveMetrics.route][0]:routeQ[routeQ.selected][Math.min(routeQ.index,routeQ[routeQ.selected].length-1)];
  if(routeQ.phase==="active"&&routeQ.selected==="risk"&&routeQ.index>=routeQ.risk.length){
   const mob=routeQ.targets.filter(e=>!e.dead&&visible(e,30)).sort((a,b)=>dist(p,a)-dist(p,b))[0];if(mob)target=mob;
  }
  if(target){const before=dist(p,target),after=Math.hypot(target.x-p.x-mx0*.52,target.y-p.y-my0*.52);score+=Math.max(-15,Math.min(15,(before-after)/2));}
 }
 if(map===1&&CaveSupports.active()){
  const points=CaveSupports.points().filter(s=>visible(s,80)),guardian=guardianRun.enemy;
  for(const s of points.filter(s=>s.phase==="warning")){
   const n=Math.hypot(p.x+mx0*.52-s.x,p.y+my0*.52-s.y);
   if(s.impactAt-time<.88&&n<CaveSupports.radius+10)score-=25;
   else if(n<CaveSupports.radius+10)score-=3;
  }
  if(caveMetrics.lure&&guardian&&!guardian.dead){
   const intact=points.filter(s=>s.kind==="crystal"&&s.phase==="intact").sort((a,b)=>dist(p,a)+dist(guardian,a)*.5-dist(p,b)-dist(guardian,b)*.5),s=intact[0];
   if(s){
    // Position around an intact crystal so a chasing guardian approaches.
    // Avoid the exact center, native locked attack still has to contact it.
    const before=dist(p,s),after=Math.hypot(s.x-p.x-mx0*.52,s.y-p.y-my0*.52),desired=36;
    score+=Math.max(-11,Math.min(11,(Math.abs(before-desired)-Math.abs(after-desired))/2.5));
   }else if(caveMetrics.route==="safe"){
    const sh=points.find(s=>s.kind==="shelter"&&s.phase==="intact");
    if(sh){const before=dist(p,sh),after=Math.hypot(sh.x-p.x-mx0*.52,sh.y-p.y-my0*.52);score+=Math.max(-8,Math.min(8,(Math.abs(before-8)-Math.abs(after-8))/3));}
   }
  }
 }
 score+=botRnd()*.16;
`);
// Optional controlled final-arena QA (not a fresh/full-campaign measurement).
// Earn the route by normal movement first, then isolate the 30:00 phase with
// the same 35 legal upgrade selections and fixed seed, retaining normal combat.
if(process.env.CAVE_FINAL_FIXTURE==="1"){
 source=source.replace("let simFrames=0","let finalFixture=false,simFrames=0");
 source=source.replace("while(state!=='over'&&simFrames<Math.ceil(2400/.04)){",`
 while(state!=='over'&&simFrames<Math.ceil(2400/.04)){
  if(!finalFixture&&state==='play'&&(caveMetrics.route==="none"||caveMetrics.complete)){
   finalFixture=true;caveMetrics.fixture=true;
   // No artificial damage/HP values: use existing legal UI selections for
   // a controlled late-game build and the ordinary 30-minute enemy clock.
   // Carry only the actually earned route outcome into a clean starting
   // player fixture. The three comparisons now share the same exact build,
   // starting coordinates, and RNG; route choice and steering are the variables.
   const earnedRoute=caveMetrics.complete?caveMetrics.actualRoute:null;
   simSeed=12345678;start();
   if(earnedRoute)Object.assign(RouteChoices.current,{phase:"done",selected:earnedRoute,rewarded:true});
   simSeed=12345678;rng=12345678;
   for(let i=p.lv;i<36;i++){p.lv++;upgrade();pickUpgrade();}
   caveMetrics.fixtureBuild={hp:p.max,damage:p.damage,rate:p.rate,speed:p.speed,regen:p.regen,armor:p.armor,fire:p.fire,bolt:p.bolt,blades:p.blades,multi:p.multi,spear:p.spear,poison:p.poison,ice:p.ice,gust:p.gust,dragon:p.dragon};
   p.hp=p.max;time=1799.8;nextBoss=1800;spawnCD=0;reactAt=0;
  }
 `);
}
source=source.replace("return {deathCause,fixtureUnlock", "return {caveMetrics,deathCause,fixtureUnlock");
const m=new Module(path.join(__dirname,"balance-sim.cjs"),module);
m.filename=path.join(__dirname,"balance-sim.cjs");m.paths=module.paths;m._compile(source,m.filename);
