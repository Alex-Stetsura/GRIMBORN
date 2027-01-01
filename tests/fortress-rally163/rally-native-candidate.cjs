const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),{createCanvas,Image}=require("@napi-rs/canvas"),{performance}=require("node:perf_hooks");
const root=path.resolve(process.argv[2]),baseline=path.resolve(process.argv[3]),width=+process.argv[4],out=process.argv[5];
const view=width===390?[390,844,3]:[844,390,3];
const decode=[];class InlineImage extends Image{set src(value){super.src=typeof value==='string'&&value.startsWith('data:')?Buffer.from(value.split(',')[1],'base64'):value;decode.push(this.decode());}}
const raw=fs.readFileSync(path.join(root,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext','toDataURL'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','storySceneCanvas','gcCanvas','storyVignetteCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace('innerWidth:viewport[0],innerHeight:viewport[1]','innerWidth:viewport[0],innerHeight:viewport[1],devicePixelRatio:viewport[2]').replace('ctx.window=ctx;','ctx.Image=InlineImage;ctx.window=ctx;');
const load=new Function("require","__dirname","createCanvas","InlineImage",h+";return load;")(require,path.join(root,"tests"),createCanvas,InlineImage);
const apps=[load(baseline,view),load(root,view)];

const setupCode=`var supportEvents=[],hurtEvents=[],attackEvents=[],attempts=[];
const rawTakeDamage=takeDamage;
takeDamage=function(n,source){attempts.push({raw:n,type:source?.sourceType??source?.type??-1,kind:source?.kind??source?.attackKind??"",at:time});return rawTakeDamage(n,source);};
GameEvents.on("enemy:attack",v=>attackEvents.push({type:v.type,kind:v.attackKind,at:time}));
GameEvents.on("enemy:telegraph",v=>attackEvents.push({type:v.type,kind:v.attackKind,at:time}));
GameEvents.on("enemy:support",v=>supportEvents.push({kind:v.kind,source:v.source.type,target:v.target.type,at:time,until:v.target.nightRallyUntil}));
GameEvents.on("player:hurt",v=>hurtEvents.push({type:v.sourceType,kind:v.kind,damage:v.appliedDamage,resolved:v.damage,at:time,hp:p.hp,sourceX:v.sourceX,sourceY:v.sourceY,hpAfter:v.hpAfter}));
function qaStep(hz){time+=1/hz;p.inv=Math.max(0,p.inv-1/hz);updateEnemies(1/hz);}
function qaSpawn(id,x,y){spawn(false,id);let e=enemies.at(-1);if(e.type!==id)throw Error("actual spawn failed "+id);Object.assign(e,{x,y,damage:10,hp:1000,max:1000,speed:0,frozen:0,attackAnim:0,nightCD:999,lateCD:999,forgeCD:999});return e;}
function qaReset(id){
 main();map=4;hero=1;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});
 time=300;anim=0;enemies=[];gems=[];p.hp=p.max=1000;p.armor=0;p.wardRank=0;p.regen=0;p.inv=0;p.burst=0;p.need=p.cool=1e9;p.crowdGuard=0;p.curseIncoming=1;p.relic=null;
 spawnCD=nextBoss=999999;encounterPlan=sideQuest=sideSecret=null;morbiusEncounterDone=true;
 p.x=p.y=0;
 const e=qaSpawn(id,-90,0),banner=qaSpawn(28,-90,50);
 if(LocationGeometry.firstBlock(map,banner.x,banner.y,e.x-banner.x,e.y-banner.y,0)||LocationGeometry.blocked(map,e.x,e.y,11)||LocationGeometry.blocked(map,banner.x,banner.y,11))throw Error("fixture geometry invalid");
 banner.nightCD=0;supportEvents=[];hurtEvents=[];attackEvents=[];attempts=[];
 const count=enemies.length;spawn(false,28);if(enemies.length!==count||nightForcedAllowed(28))throw Error("actual banner cap broken");
 return {e,banner};
}
function qaRally(id,hz,mode){
 const control=mode==="control",expired=mode==="expired",dodge=mode==="dodge";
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
 if(expired)time=naturalUntil+.001;
 p.hp=p.max=1000;p.inv=0;hurtEvents=[];attackEvents=[];attempts=[];
 let factor=nightEnemyDamageFactor(e),start=time,geometry=null;
 if(id===47){
  e.lateCD=0;qaStep(hz);if(!(e.lateWarn>0&&e.lateChain))throw Error("actual chain warning missing");
  while(e.lateWarn>.48)qaStep(hz);
  // Controlled stationary contact at the committed physical chain.
  geometry=JSON.stringify(e.lateChain);
  if(dodge){const tx=e.lateChain.b.x,ty=e.lateChain.b.y+34;if(LocationGeometry.blocked(map,tx,ty,12))throw Error("chain safe endpoint blocked");p.x=tx;p.y=ty;}
  else{p.x=e.lateChain.x;p.y=e.lateChain.y;}
  while(e.lateWarn>0)qaStep(hz);
  for(let i=0;i<Math.ceil(hz*.3);i++)qaStep(hz);
 }else if(id===56){
  e.forgeCD=0;qaStep(hz);if(!(e.forgeWarn>0&&e.forgePlan))throw Error("actual pendulum warning missing");
  let i=0;while(e.forgeWarn>0&&i++<150)qaStep(hz);
  if(!e.forgeSwing)throw Error("actual pendulum release missing");
  geometry=JSON.stringify(e.forgeSwing);
  if(dodge){
   const q=e.forgeSwing,dx=p.x-e.x,dy=p.y-e.y,n=Math.hypot(dx,dy),ux=dx/n,uy=dy/n,escape=[[ux,uy],[-ux,-uy],[-uy,ux],[uy,-ux]].map(([x,y])=>({x:p.x+x*43,y:p.y+y*43})).find(v=>!LocationGeometry.firstBlock(map,p.x,p.y,v.x-p.x,v.y-p.y,12)&&q.points.every((a,k)=>!k||cavePointSegment(v.x,v.y,q.points[k-1].x,q.points[k-1].y,a.x,a.y)>19));
   if(!escape)throw Error("no legal safe arc endpoint");p.x=escape.x;p.y=escape.y;
  }
  while(e.forgeSwing&&i++<300)qaStep(hz);
 }else if(id===26){
  e.nightCD=0;qaStep(hz);if(!(e.nightWarn>0))throw Error("actual arbalest warning missing");
  geometry=JSON.stringify(e.nightZones);let i=0;while(e.nightWarn>0&&i++<150)qaStep(hz);
  while(e.nightActive>0&&i++<300)qaStep(hz);
 }
 const kind=id===47?"fortress-chain":id===56?"forge-pendulum":"night-siegeBolt",hits=hurtEvents.filter(v=>v.type===id&&v.kind===kind);
 if(dodge){if(hits.length||p.hp!==1000)throw Error("legal committed escape hit unexpectedly");}
 else if(hits.length!==1)throw Error("expected exactly one accepted "+kind+" "+JSON.stringify(hurtEvents));
 if(!control&&!expired&&!dodge&&!(hits[0].at<naturalUntil))throw Error("rally expired before actual hit");
 const raw=attempts.filter(v=>v.type===id&&v.kind===kind);
 if(!dodge&&raw.length!==1)throw Error("raw source count mismatch");
 if(!dodge&&Math.abs(p.woundUntil-(hits[0].at+sustainProfile().regenDelay))>1e-8)throw Error("actual wound recovery mismatch");
 const analytics=RunAnalytics.finish({duration:time,outcome:"diagnostic",hero,map,difficulty:level,level:p.level||1,kills,gold,ownerId:"solo",hp:p.hp,maxHp:p.max,player:p});
 const death=DeathReview.finish("dead");
 const bySource=analytics?.players.find(q=>q.ownerId==="solo")?.bySource||[],deathHits=(death?.events||[]).filter(v=>v.type==="hurt"&&v.kind===kind);
 if(!dodge){if(Math.abs(analytics.players.find(q=>q.ownerId==="solo").incoming-hits[0].damage)>1e-8||!bySource.some(v=>Math.abs(v.damage-hits[0].damage)<1e-8&&v.hits===1)||deathHits.length!==1||Math.abs(deathHits[0].amount-hits[0].damage)>1e-8)throw Error("actual analytics/wound receipt mismatch "+JSON.stringify({analytics,deathHits}));}
 return {id,hz,mode,receipt,naturalUntil,start,hitAt:hits[0]?.at??null,factor,damage:hits[0]?.damage??0,raw,hits,hp:p.hp,wound:p.woundUntil,geometry,attackEvents,bySource,deathHits,bannerCD:banner.nightCD,bannerWarn:banner.nightWarn,position:{x:p.x,y:p.y},enemyTimeline:{x:e.x,y:e.y,hp:e.hp,lateCD:e.lateCD,nightCD:e.nightCD,forgeCD:e.forgeCD,attackAnim:e.attackAnim,nightRallyUntil:e.nightRallyUntil}};

}`;

(async()=>{
 await Promise.all(decode);for(const a of apps)a.run(setupCode);
 const rows=[];let exactFrames=0,exactStates=0,changedActive=0;
 for(const hz of [22,60])for(const id of [26,47,56])for(const mode of id===26?["active","control","expired"]:["active","control","expired","dodge"]){
  const values=[],hashes=[],states=[];
  for(const a of apps){
   a.resetSeed();values.push(JSON.parse(a.run("JSON.stringify(qaRally("+id+","+hz+","+JSON.stringify(mode)+"))")));
   a.run("render()");const cv=a.get("game");hashes.push(crypto.createHash("sha256").update(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data).digest("hex"));states.push(crypto.createHash("sha256").update(a.run("JSON.stringify({p,enemies,shots,enemyShots,fx,gems,time,anim,state,save,gold,kills,lights})")).digest("hex"));
  }
  const [before,after]=values,changed=(mode==="active"&&id!==26);
  if(changed){
   A(Math.abs(after.damage/before.damage-1.2)<1e-8,"exact existing factor once");
   A(Math.abs(after.raw[0].raw/before.raw[0].raw-1.2)<1e-8,"actual raw special damage factor once");
   A.equal(after.hitAt,before.hitAt);A.deepEqual(after.geometry,before.geometry);A.deepEqual(after.attackEvents,before.attackEvents);A.deepEqual(after.position,before.position);A.deepEqual(after.receipt,before.receipt);A.deepEqual(after.enemyTimeline,before.enemyTimeline);A.equal(after.wound,before.wound);
   A.equal(after.hits[0].kind,before.hits[0].kind);A.equal(after.hits[0].sourceX,before.hits[0].sourceX);A.equal(after.hits[0].sourceY,before.hits[0].sourceY);
   changedActive++;
  }else{
   A.deepEqual(before,after,"unaffected native mode all exact");A.equal(states[0],states[1],"full authoritative state and lights exact");
   A.equal(hashes[0],hashes[1],"unaffected actual frame pixel exact");exactFrames++;exactStates++;
  }
  if(mode==="active")A.equal(after.factor,1.2);else if(mode==="control"||mode==="expired")A.equal(after.factor,1);else A.equal(after.damage,0);
  rows.push({id,hz,mode,before,after,hashes,states,changed});
 }
 // Actual supported ally remains protected by original single-banner cap.
 const a=apps[1];a.run("var cap=qaReset(47);qaStep(60);while(cap.banner.nightWarn>0)qaStep(60);");
 A(a.run("enemies.filter(e=>e.type===28&&!e.dead).length===1&&!nightForcedAllowed(28)&&nightSpawnCap(28)===25&&!nightValidAlly(cap.banner,cap.e,NightRules.defs[28])"));
 fs.writeFileSync(out,JSON.stringify({view,rows,exactFrames,exactStates,changedActive,actualBannerCap:true},null,2));
 console.log(JSON.stringify({view,exactFrames,exactStates,changedActive,actualBannerCap:true,rows:rows.map(q=>({id:q.id,hz:q.hz,mode:q.mode,before:q.before.damage,after:q.after.damage,geometryExact:q.before.geometry===q.after.geometry,hitAt:q.after.hitAt}))},null,2));
})().catch(err=>{console.error(err);process.exit(1);});
