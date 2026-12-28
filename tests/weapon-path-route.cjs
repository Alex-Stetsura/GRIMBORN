// Adapt the existing deterministic legal-input full campaign pilot. Both
// policies deliberately pivot from a higher ranked acquired weapon into the
// next genuine fresh weapon offer; only one uses the new Arsenal focus.
const fs=require("node:fs"),path=require("node:path"),Module=require("node:module");
const enabled=process.env.WEAPON_PATH==="1";
let source=fs.readFileSync(path.join(__dirname,"balance-sim.cjs"),"utf8");
source=source.replace("const picks=[],giftChoices=[]",`const pathMetrics={enabled:${enabled},goal:null,pivotAt:null,pivotLevel:null,oldHighest:null,focusAt:null,evolvedAt:null,evolvedLevel:null};const picks=[],giftChoices=[]`);
source=source.replace("GameEvents.on('player:hurt',()=>{damageEvents.count++;});",`GameEvents.on('player:hurt',()=>{damageEvents.count++;});
 GameEvents.on('run:synergy',v=>{if(v.id===pathMetrics.goal&&v.ownerId==="solo"){pathMetrics.evolvedAt=time;pathMetrics.evolvedLevel=p.lv;}});
`);
source=source.replace("function score(name){",`function score(name){
   if(pathMetrics.goal&&pathMetrics.evolvedAt===null){
    const option=getRunUpgradeOptions().find(o=>o[0]===name),id=option?.[4]?.id,cat=option?.[4]?.category;
    if(id===pathMetrics.goal&&["weapon","evolution"].includes(cat))return 40;
    const needed=RunWeaponPath.partner(pathMetrics.goal);
    if(needed&&(needed.id?needed.id===id:needed.name===name))return 35;
   }
`);
source=source.replace("const chosen=ranked[0];",`
  let chosen=ranked[0];
  if(!pathMetrics.goal){
   const highest=Math.max(0,...Object.keys(allRunSynergies).map(id=>Number(p[id])||0));
   if(highest>=3){
    const options=getRunUpgradeOptions();
    const fresh=ranked.find(o=>{
     const x=options.find(q=>q[0]===o.name),id=x?.[4]?.id;
     return x?.[4]?.category==="weapon"&&Object.hasOwn(allRunSynergies,id)&&(Number(p[id])||0)===(id==="multi"?1:0);
    });
    if(fresh){
     chosen=fresh;const x=options.find(q=>q[0]===fresh.name);
     pathMetrics.goal=x[4].id;pathMetrics.pivotAt=time;pathMetrics.pivotLevel=p.lv;pathMetrics.oldHighest=highest;
    }
   }
  }
`);
source=source.replace("const dt=.04;\n  if(seekPortal",`
  if(pathMetrics.enabled&&pathMetrics.goal&&pathMetrics.focusAt===null&&RunWeaponPath.canChoose(pathMetrics.goal)){
   pause();pauseTab("build");if(!selectWeaponPath(pathMetrics.goal))throw Error("Focus UI failed");pathMetrics.focusAt=time;resume();
  }
  const dt=.04;
  if(seekPortal
`);
source=source.replace("return {deathCause,fixtureUnlock", "pathMetrics.archive=pathMetrics.goal?RecipeArchive.record(pathMetrics.goal):null;pathMetrics.archiveCount=RecipeArchive.count();return {pathMetrics,deathCause,fixtureUnlock");
const m=new Module(path.join(__dirname,"balance-sim.cjs"),module);
m.filename=path.join(__dirname,"balance-sim.cjs");m.paths=module.paths;m._compile(source,m.filename);
