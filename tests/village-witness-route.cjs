// Adapt the existing deterministic legal-input native combat pilot. Travel
// to the actual Village fork, choose one route and guide moving witnesses;
// ordinary spawn, terrain, upgrade cards and dash all stay active.
const fs=require("node:fs"),path=require("node:path"),Module=require("node:module");
const branch=process.env.VILLAGE_ROUTE||"risk",useBell=process.env.VILLAGE_BELL!=="0";
if(!["risk","safe"].includes(branch))throw Error("Invalid VILLAGE_ROUTE");
let source=fs.readFileSync(path.join(__dirname,"balance-sim.cjs"),"utf8");
source=source.replace("const picks=[],giftChoices=[]",`const villageMetrics={branch:${JSON.stringify(branch)},useBell:${useBell},routeGold:0,arrivals:[],lost:[],hurt:0,bellAt:null,startedAt:null};const picks=[],giftChoices=[]`);
source=source.replace("GameEvents.on('player:hurt',()=>{damageEvents.count++;});",`GameEvents.on('player:hurt',()=>{damageEvents.count++;});
 GameEvents.on('route:complete',v=>{if(v.map===2)villageMetrics.routeGold=v.gold;});
 GameEvents.on('village:witness-arrived',v=>villageMetrics.arrivals.push({id:v.id,at:time}));
 GameEvents.on('village:witness-lost',v=>villageMetrics.lost.push({id:v.id,at:time}));
 GameEvents.on('village:witness-hurt',()=>villageMetrics.hurt++);
 GameEvents.on('village:bell',()=>villageMetrics.bellAt=time);
`);
source=source.replace("const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)}));","const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)})).concat([{x:0,y:0}]);");
source=source.replace("score+=botRnd()*.16;",`
 const q=RouteChoices.current;
 if(q?.village&&["waiting","choice","active"].includes(q.phase)){
  let target=q.phase==="waiting"?q.fork:q.phase==="choice"?q[villageMetrics.branch][0]:null;
  if(q.phase==="active"){
   if(villageMetrics.startedAt===null)villageMetrics.startedAt=time;
   const living=q.village.witnesses.filter(w=>w.phase==="following").sort((a,b)=>a.index-b.index||dist(p,b)-dist(p,a)),w=living[0];
   if(w){
    const dest=w.index<0?q.fork:q[q.selected][Math.min(w.index,q[q.selected].length-1)],dx=dest.x-w.x,dy=dest.y-w.y,len=Math.hypot(dx,dy)||1;
    target={x:w.x+dx/len*Math.min(55,len),y:w.y+dy/len*Math.min(55,len)};
    const far=living.slice().sort((a,b)=>dist(p,b)-dist(p,a))[0];
    if(dist(p,far)>128)target=far;
    else if(villageMetrics.useBell&&q.selected==="risk"&&!q.village.bellUsed&&living.every(v=>v.index>=0)&&dist(p,q.bell)<180)target=q.bell;
    const attacker=q.targets.filter(e=>!e.dead&&living.some(v=>dist(e,v)<38)).sort((a,b)=>dist(p,a)-dist(p,b))[0];
    if(attacker&&(!q.village.bellUsed||time>=q.village.bellUntil)&&dist(p,attacker)<110&&dist(p,far)<100&&hero===0)target=attacker;
   }else{
    const attacker=q.selected==="risk"&&q.targets.filter(e=>!e.dead).sort((a,b)=>dist(p,a)-dist(p,b))[0];
    target=attacker||q.memorial;
   }
  }
  if(target){
   const before=dist(p,target),after=Math.hypot(target.x-p.x-mx0*.52,target.y-p.y-my0*.52);
   score+=Math.max(-18,Math.min(18,(before-after)/2));
   if(q.phase==="active"&&q.village.witnesses.some(w=>w.phase==="following")&&before<20)score+=Math.hypot(d.x,d.y)<.01?5:0;
  }
 }
 score+=botRnd()*.16;
`);
source=source.replace("while(state!=='over'&&simFrames<Math.ceil(2400/.04)){","while(state!=='over'&&simFrames<Math.ceil(180/.04)&&!['done','failed'].includes(RouteChoices.current?.phase)){");
source=source.replace("const win=state==='over'&&/ПОБЕДА/.test($('panel').innerHTML);","const win=RouteChoices.current?.phase==='done';");
source=source.replace("const timeout=state!=='over';","const timeout=!['done','failed'].includes(RouteChoices.current?.phase)&&state!=='over';");
source=source.replace("return {deathCause,fixtureUnlock", "villageMetrics.phase=RouteChoices.current?.phase;villageMetrics.endedAt=time;villageMetrics.survivors=RouteChoices.current?.village?.witnesses.map(w=>({id:w.id,hp:w.hp,index:w.index,phase:w.phase}));return {villageMetrics,deathCause,fixtureUnlock");
const m=new Module(path.join(__dirname,"balance-sim.cjs"),module);
m.filename=path.join(__dirname,"balance-sim.cjs");m.paths=module.paths;m._compile(source,m.filename);
