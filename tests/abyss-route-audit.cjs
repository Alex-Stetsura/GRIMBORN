const fs=require("node:fs"),path=require("node:path"),Module=require("node:module");
const branch=process.env.ABYSS_ROUTE||"risk";if(!["risk","safe"].includes(branch))throw Error("Invalid route");
let source=fs.readFileSync(path.join(__dirname,"balance-sim.cjs"),"utf8");
source=source.replace("ctx.window=ctx;ctx.globalThis=ctx;","ctx.window=ctx;ctx.globalThis=ctx;ctx.atob=atob;ctx.btoa=btoa;ctx.ImageData=class ImageData{constructor(data,w,h){this.data=data;this.width=w;this.height=h;}};");
source=source.replace(source.split("\n").find(x=>x.includes("const offered=Array.from(raw.matchAll")),String.raw`    const offered=Array.from(raw.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g),m=>{const t=m[2],title=t.match(/<span class="upgrade-copy">[\s\S]*?<b>(?:<em>[^<]+<\/em>)?([^<]+)<\/b>/);if(!title)throw Error('Missing button title');const evo=/<span class="rank-line">Эволюция/.test(t);return {i:Number(m[1]),name:(evo?'Эволюция: ':'')+title[1].trim()};});`);
source=source.replace("const picks=[],giftChoices=[]",`const metrics={branch:${JSON.stringify(branch)},routeGold:0,casts:[],seal:null,beamHurt:0,start:null,startedHp:null,hurt:0,walk:0,terrain:null};let lastPos=null;const picks=[],giftChoices=[]`);
source=source.replace("GameEvents.on('player:hurt',()=>{damageEvents.count++;});",`GameEvents.on('player:hurt',v=>{damageEvents.count++;if(RouteChoices.active())metrics.hurt++;if(v.kind==="night-abyss-seal")metrics.beamHurt++;});GameEvents.on("abyss:seal-warn",v=>metrics.casts.push({...v,start:time,player:{x:p.x,y:p.y}}));GameEvents.on("abyss:seal-broken",v=>metrics.seal={...v,at:time});GameEvents.on('route:complete',v=>{if(v.map===7){metrics.routeGold=v.gold;metrics.completed=time;}});`);
source=source.replace("const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)}));","const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)})).concat([{x:0,y:0}]);");
source=source.replace("score+=botRnd()*.16;",`
 const q=RouteChoices.current;
 if(q&&["waiting","choice","active"].includes(q.phase)){
  let target=q.phase==="waiting"?q.fork:q.phase==="choice"?q[metrics.branch][0]:q[q.selected][Math.min(q.index,q[q.selected].length-1)];
  if(q.phase==="active"&&q.selected==="risk"&&q.index>=q.risk.length){
   const foe=q.targets.filter(e=>!e.dead&&visible(e)).sort((a,b)=>dist(p,a)-dist(p,b))[0];if(foe&&dist(p,foe)>p.range*.7)target=foe;
  }
  if(q.abyss&&q.phase==="active"&&q.selected==="risk"){
   const s=q.abyss;
   if(s.cast){const tx=p.x+mx0*.52,ty=p.y+my0*.52;target={x:p.x-Math.sin(s.cast.abyssJudgment.angle)*64,y:p.y+Math.cos(s.cast.abyssJudgment.angle)*64};if(s.cast.specialZones.some(z=>insideBossZone(z,tx,ty)))score-=50;}
   else if(q.index===3&&!s.broken){const foe=q.targets.filter(e=>!e.dead&&visible(e)).sort((a,b)=>dist(p,a)-dist(p,b))[0];if(foe&&dist(p,foe)>p.range*.7)target=foe;}
  }
  if(target){
   const before=dist(p,target),after=Math.hypot(target.x-p.x-mx0*.52,target.y-p.y-my0*.52);
   score+=Math.max(-18,Math.min(18,(before-after)/2));
   if(before<12)score+=Math.hypot(d.x,d.y)<.01?10:0;
  }
 }
 score+=botRnd()*.16;`);
source=source.replace("anim+=dt;const previous=p.hp;update(dt);",`anim+=dt;const previous=p.hp;update(dt);const q=RouteChoices.current;
 if(q?.phase==="active"){if(metrics.start===null){metrics.start=time;metrics.startedHp=p.hp;metrics.terrain={fork:q.fork,branch:q[q.selected],objects:LocationGeometry.query(map,q.fork.x-550,q.fork.y-550,q.fork.x+550,q.fork.y+550,false).map(o=>({kind:o.kind,x:o.x,y:o.y,w:o.w,h:o.h}))};lastPos={x:p.x,y:p.y};}
 if(q.abyss&&AbyssSeal.prompt())sideQuestInteraction();metrics.walk+=dist(p,lastPos);lastPos={x:p.x,y:p.y};}`);
if(process.env.ABYSS_FULL!=="1"){
source=source.replace("while(state!=='over'&&simFrames<Math.ceil(2400/.04)){","while(state!=='over'&&simFrames<Math.ceil(180/.04)&&!['done','failed'].includes(RouteChoices.current?.phase)){");
source=source.replace("const win=state==='over'&&/ПОБЕДА/.test($('panel').innerHTML);","const win=RouteChoices.current?.phase==='done';");
source=source.replace("const timeout=state!=='over';","const timeout=!['done','failed'].includes(RouteChoices.current?.phase)&&state!=='over';");
}
source=source.replace("return {deathCause,fixtureUnlock", "metrics.phase=RouteChoices.current?.phase;metrics.finished=time;metrics.endingHp=p.hp;metrics.pos={x:p.x,y:p.y};metrics.index=RouteChoices.current?.index;metrics.killed=RouteChoices.current?.targets.filter(e=>e.routeKilled).length;return {metrics,deathCause,fixtureUnlock");
const m=new Module(path.join(__dirname,"balance-sim.cjs"),module);m.filename=path.join(__dirname,"balance-sim.cjs");m.paths=module.paths;m._compile(source,m.filename);
