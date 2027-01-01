/* Controlled engine fixture, not an earned run. No game source edits.
   Compare the actual Fortress banner's existing accepted rally with a
   diagnostic control that clears only that one buff before the same attack. */
const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const root=path.resolve(process.argv[2]),out=process.argv[3],h=fs.readFileSync(path.join(root,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,path.join(root,"tests"));
const a=load(root,[390,844]),r=a.run;
r(`
var supportEvents=[],hurtEvents=[];
GameEvents.on("enemy:support",v=>supportEvents.push({kind:v.kind,source:v.source.type,target:v.target.type,at:time,until:v.target.nightRallyUntil}));
GameEvents.on("player:hurt",v=>hurtEvents.push({type:v.sourceType,kind:v.kind,damage:v.appliedDamage,at:time,hp:p.hp}));
function qaStep(hz){time+=1/hz;p.inv=Math.max(0,p.inv-1/hz);updateEnemies(1/hz);}
function qaSpawn(id,x,y){spawn(false,id);let e=enemies.at(-1);if(e.type!==id)throw Error("actual spawn failed "+id);Object.assign(e,{x,y,damage:10,hp:1000,max:1000,speed:0,frozen:0,attackAnim:0,nightCD:999,lateCD:999,forgeCD:999});return e;}
function qaReset(id){
 main();map=4;hero=1;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});
 time=300;anim=0;enemies=[];gems=[];p.hp=p.max=1000;p.armor=0;p.wardRank=0;p.regen=0;p.inv=0;p.burst=0;p.need=p.cool=1e9;p.crowdGuard=0;p.curseIncoming=1;p.relic=null;
 spawnCD=nextBoss=999999;encounterPlan=sideQuest=sideSecret=null;morbiusEncounterDone=true;
 p.x=p.y=0;
 const e=qaSpawn(id,-90,0),banner=qaSpawn(28,-90,50);
 if(LocationGeometry.firstBlock(map,banner.x,banner.y,e.x-banner.x,e.y-banner.y,0)||LocationGeometry.blocked(map,e.x,e.y,11)||LocationGeometry.blocked(map,banner.x,banner.y,11))throw Error("fixture geometry invalid");
 banner.nightCD=0;supportEvents=[];hurtEvents=[];
 return {e,banner};
}
function qaRally(id,hz,control){
 const {e,banner}=qaReset(id);
 // Actual support selection / warning / release via the ordinary enemy loop.
 qaStep(hz);if(banner.nightSupportTarget!==e||!(banner.nightWarn>0))throw Error("actual native rally not selected");
 let i=0;while(banner.nightWarn>0&&i++<150)qaStep(hz);
 if(supportEvents.length!==1||supportEvents[0].target!==id||!(e.nightRallyUntil>time)||nightEnemyDamageFactor(e)!==1.2)throw Error("actual native rally did not succeed");
 const receipt=supportEvents[0],naturalUntil=e.nightRallyUntil;
 // Isolate paired hit. Banner retained but frozen so no subsequent attack
 // or second rally affects the diagnostic branch. No support mechanic changed.
 banner.frozen=10;banner.nightCD=999;
 if(control)e.nightRallyUntil=0;
 p.hp=p.max=1000;p.inv=0;hurtEvents=[];
 let factor=nightEnemyDamageFactor(e),start=time;
 if(id===47){
  e.lateCD=0;qaStep(hz);if(!(e.lateWarn>0&&e.lateChain))throw Error("actual chain warning missing");
  while(e.lateWarn>.48)qaStep(hz);
  // Controlled stationary contact at the committed physical chain.
  p.x=e.lateChain.x;p.y=e.lateChain.y;
  while(e.lateWarn>0)qaStep(hz);
  for(let i=0;i<Math.ceil(hz*.3);i++)qaStep(hz);
 }else if(id===56){
  e.forgeCD=0;qaStep(hz);if(!(e.forgeWarn>0&&e.forgePlan))throw Error("actual pendulum warning missing");
  let i=0;while(e.forgeWarn>0&&i++<150)qaStep(hz);
  if(!e.forgeSwing)throw Error("actual pendulum release missing");
  while(e.forgeSwing&&i++<300)qaStep(hz);
 }else if(id===26){
  e.nightCD=0;qaStep(hz);if(!(e.nightWarn>0))throw Error("actual arbalest warning missing");
  let i=0;while(e.nightWarn>0&&i++<150)qaStep(hz);
  while(e.nightActive>0&&i++<300)qaStep(hz);
 }
 const kind=id===47?"fortress-chain":id===56?"forge-pendulum":"night-siegeBolt",hits=hurtEvents.filter(v=>v.type===id&&v.kind===kind);
 if(hits.length!==1)throw Error("expected exactly one accepted "+kind+" "+JSON.stringify(hurtEvents));
 if(!control&&!(hits[0].at<naturalUntil))throw Error("rally expired before actual hit");
 return {id,hz,control,receipt,naturalUntil,start,hitAt:hits[0].at,activeRally:!control,factor,damage:hits[0].damage,hits,hp:p.hp,bannerCD:banner.nightCD,bannerWarn:banner.nightWarn,position:{x:p.x,y:p.y}};
}
`);
const rows=[];
for(const hz of [22,60])for(const id of [26,47,56]){
 const active=JSON.parse(r("JSON.stringify(qaRally("+id+","+hz+",false))")),control=JSON.parse(r("JSON.stringify(qaRally("+id+","+hz+",true))"));
 A.equal(active.factor,1.2);A.equal(control.factor,1);A.equal(active.hitAt,control.hitAt);A.deepEqual(active.position,control.position);
 const ratio=active.damage/control.damage;
 if(id===26)A(Math.abs(ratio-1.2)<1e-8,"ordinary base arbalest must prove rally positive control");
 else A(Math.abs(ratio-1)<1e-8,"actual late special ignored selected banner rally");
 rows.push({id,hz,active,control,ratio,expectedExistingRatio:1.2,defect:id!==26});
}
const proof={base:"TEST.162 runtime same support source as .163",fixture:"controlled actual engine spawn/warning/movement/contact/events, not earned run; paired control clears only after actual accepted rally",rows};
fs.writeFileSync(out,JSON.stringify(proof,null,2));console.log(JSON.stringify({rows:rows.map(q=>({id:q.id,hz:q.hz,supportAt:q.active.receipt.at,hitAt:q.active.hitAt,until:q.active.naturalUntil,activeDamage:q.active.damage,controlDamage:q.control.damage,ratio:q.ratio,defect:q.defect}))},null,2));
