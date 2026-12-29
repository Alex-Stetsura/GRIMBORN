const fs=require("node:fs"),path=require("node:path"),Module=require("node:module");
const branch=process.env.SWAMP_ROUTE||"risk";if(!["risk","safe"].includes(branch))throw Error("Invalid route");
const finalFixture=process.env.SWAMP_FINAL==="1",fullRun=process.env.SWAMP_FULL==="1";
let source=fs.readFileSync(path.join(__dirname,"balance-sim.cjs"),"utf8");
source=source.replace("ctx.window=ctx;ctx.globalThis=ctx;","ctx.window=ctx;ctx.globalThis=ctx;ctx.atob=atob;ctx.btoa=btoa;ctx.ImageData=class ImageData{constructor(data,w,h){this.data=data;this.width=w;this.height=h;}};");
source=source.replace(source.split("\n").find(x=>x.includes("const offered=Array.from(raw.matchAll")), '  const offered=Array.from(raw.matchAll(/<button\\b[^>]*onclick="selectSkill\\((\\d+)\\)"[^>]*>([\\s\\S]*?)<\\/button>/g),m=>{const t=m[2],title=t.match(/<span class="upgrade-copy">[\\s\\S]*?<b>(?:<em>[^<]+<\\/em>)?([^<]+)<\\/b>/);if(!title)throw Error(\'Missing button title\');const evo=/<span class="rank-line">Эволюция/.test(t);return {i:Number(m[1]),name:(evo?\'Эволюция: \':\'\')+title[1].trim()};});');
source=source.replace("const picks=[],giftChoices=[]",`const swampMetrics={branch:${JSON.stringify(branch)},routeGold:0,recovered:null,startedAt:null,startedHp:null,crossingFrames:0,hurt:0};const picks=[],giftChoices=[]`);
source=source.replace("GameEvents.on('player:hurt',()=>{damageEvents.count++;});",`GameEvents.on('player:hurt',()=>{damageEvents.count++;if(RouteChoices.active())swampMetrics.hurt++;});GameEvents.on('route:complete',v=>{if(v.map===3)swampMetrics.routeGold=v.gold;});GameEvents.on('swamp:chain-recovered',()=>swampMetrics.recovered=time);`);
source=source.replace("const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)}));","const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)})).concat([{x:0,y:0}]);");
source=source.replace("score+=botRnd()*.16;",`
 const q=RouteChoices.current;
 if(q?.swamp&&["waiting","choice","active"].includes(q.phase)){
  let target=q.phase==="waiting"?q.fork:q.phase==="choice"?q[swampMetrics.branch][0]:q[q.selected][Math.min(q.index,q[q.selected].length-1)];
  if(q.phase==="active"&&q.selected==="risk"&&q.index===2&&!q.swamp.chainRecovered){
   const foe=q.targets.filter(e=>!e.dead&&visible(e)).sort((a,b)=>dist(p,a)-dist(p,b))[0];target=foe||q.swamp.winch;
   if(foe&&dist(p,foe)<p.range*.7)target=q.swamp.winch;
  }
  if(target){
   const before=dist(p,target),after=Math.hypot(target.x-p.x-mx0*.52,target.y-p.y-my0*.52);
   score+=Math.max(-18,Math.min(18,(before-after)/2));
   if(before<12)score+=Math.hypot(d.x,d.y)<.01?10:0;
  }
 }
 score+=botRnd()*.16;`);
source=source.replace("while(state!=='over'&&simFrames<Math.ceil(2400/.04)){","while(state!=='over'&&simFrames<Math.ceil(180/.04)&&!['done','failed'].includes(RouteChoices.current?.phase)){");
source=source.replace("anim+=dt;const previous=p.hp;update(dt);",`anim+=dt;const previous=p.hp;update(dt);const q=RouteChoices.current;
 if(q?.phase==="active"){if(swampMetrics.startedAt===null){swampMetrics.startedAt=time;swampMetrics.startedHp=p.hp;}const b=q.swamp.crossing;if(p.x>b.x&&p.x<b.x+b.w&&p.y>b.y&&p.y<b.y+b.h)swampMetrics.crossingFrames++;if(SwampCrossing.prompt().includes("ПОДНЯТЬ"))sideQuestInteraction();}`);
if(finalFixture){
source=source.replace("while(state!=='over'&&simFrames<Math.ceil(180/.04)&&!['done','failed'].includes(RouteChoices.current?.phase)){","while(state!=='over'&&simFrames<Math.ceil(240/.04)&&RouteChoices.current?.phase!=='failed'){");
source=source.replace("if(time>=reactAt)steer();",`if(RouteChoices.current?.phase==="done"&&!swampMetrics.finalStarted){
  // Controlled minute-30 handoff after actual earned crossing: 26 normal
  // level-up cards, no direct damage/HP/gear writes or synthetic chain.
  for(let i=0;i<26;i++){p.lv++;upgrade();pickUpgrade();}
  swampMetrics.finalStarted=true;swampMetrics.finalHp=p.hp;swampMetrics.finalLevel=p.lv;time=1799.8;nextBoss=1800;spawnCD=9999;reactAt=time;
  GameEvents.on("swamp:chain-used",v=>swampMetrics.chainUsed={...v,at:time});
 }
 if(time>=reactAt)steer();
 if(swampMetrics.finalStarted&&SwampCrossing.prompt().includes("НАТЯНУТЬ"))sideQuestInteraction();`);
source=source.replace("score+=botRnd()*.16;",`if(swampMetrics.finalStarted&&!RouteChoices.current.swamp.chainUsed&&RouteChoices.current.swamp.post){
 const target=RouteChoices.current.swamp.post,before=dist(p,target),after=Math.hypot(target.x-p.x-mx0*.52,target.y-p.y-my0*.52);
 score+=Math.max(-18,Math.min(18,(before-after)/2));if(before<12)score+=Math.hypot(d.x,d.y)<.01?10:0;
 }
 score+=botRnd()*.16;`);
}
if(fullRun){
source=source.replace("while(state!=='over'&&simFrames<Math.ceil(180/.04)&&!['done','failed'].includes(RouteChoices.current?.phase)){","while(state!=='over'&&simFrames<Math.ceil(2400/.04)){");
source=source.replace("if(time>=reactAt)steer();",`if(RouteChoices.current?.phase==="done"&&!swampMetrics.fullHook){swampMetrics.fullHook=true;GameEvents.on("swamp:chain-used",v=>swampMetrics.chainUsed={...v,at:time});}
 if(time>=reactAt)steer();if(SwampCrossing.prompt().includes("НАТЯНУТЬ"))sideQuestInteraction();`);
source=source.replace("score+=botRnd()*.16;",`if(guardianRun.spawned&&RouteChoices.current?.swamp?.post&&!RouteChoices.current.swamp.chainUsed){
 const target=RouteChoices.current.swamp.post,before=dist(p,target),after=Math.hypot(target.x-p.x-mx0*.52,target.y-p.y-my0*.52);
 score+=Math.max(-18,Math.min(18,(before-after)/2));if(before<12)score+=Math.hypot(d.x,d.y)<.01?10:0;
 }
 score+=botRnd()*.16;`);
source=source.replace("timeout:300000","timeout:900000");
}
source=source.replace("const win=state==='over'&&/ПОБЕДА/.test($('panel').innerHTML);",(finalFixture||fullRun)?"const win=state==='over'&&guardianRun.defeated;":"const win=RouteChoices.current?.phase==='done';");
source=source.replace("const timeout=state!=='over';",(finalFixture||fullRun)?"const timeout=state!=='over';":"const timeout=!['done','failed'].includes(RouteChoices.current?.phase)&&state!=='over';");
source=source.replace("return {deathCause,fixtureUnlock", "swampMetrics.phase=RouteChoices.current?.phase;swampMetrics.endedAt=time;swampMetrics.pos={x:p.x,y:p.y};swampMetrics.targetIndex=RouteChoices.current?.index;swampMetrics.killed=RouteChoices.current?.targets.filter(e=>e.routeKilled).length;return {swampMetrics,deathCause,fixtureUnlock");
const m=new Module(path.join(__dirname,"balance-sim.cjs"),module);m.filename=path.join(__dirname,"balance-sim.cjs");m.paths=module.paths;m._compile(source,m.filename);
