const fs=require("node:fs"),path=require("node:path"),Module=require("node:module");
const branch=process.env.CATHEDRAL_ROUTE||"risk";if(!["risk","safe"].includes(branch))throw Error("Invalid route");
let source=fs.readFileSync(path.join(__dirname,"balance-sim.cjs"),"utf8");
source=source.replace("ctx.window=ctx;ctx.globalThis=ctx;","ctx.window=ctx;ctx.globalThis=ctx;ctx.atob=atob;ctx.btoa=btoa;ctx.ImageData=class ImageData{constructor(data,w,h){this.data=data;this.width=w;this.height=h;}};");
source=source.replace(source.split("\n").find(x=>x.includes("const offered=Array.from(raw.matchAll")),String.raw`    const offered=Array.from(raw.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g),m=>{const t=m[2],title=t.match(/<span class="upgrade-copy">[\s\S]*?<b>(?:<em>[^<]+<\/em>)?([^<]+)<\/b>/);if(!title)throw Error('Missing button title');const evo=/<span class="rank-line">Эволюция/.test(t);return {i:Number(m[1]),name:(evo?'Эволюция: ':'')+title[1].trim()};});`);
source=source.replace("const picks=[],giftChoices=[]",`const cathedralMetrics={branch:${JSON.stringify(branch)},routeGold:0,chimes:[],read:null,startedAt:null,startedHp:null,hurt:0,hazardHits:0,safeFrames:0,dodgeDistance:0};const picks=[],giftChoices=[]`);
source=source.replace("GameEvents.on('player:hurt',()=>{damageEvents.count++;});",`GameEvents.on('player:hurt',v=>{damageEvents.count++;if(RouteChoices.active())cathedralMetrics.hurt++;if(v.kind==="night-cathedral-chime")cathedralMetrics.hazardHits++;});GameEvents.on('route:complete',v=>{if(v.map===5)cathedralMetrics.routeGold=v.gold;});GameEvents.on('cathedral:chime-start',v=>cathedralMetrics.chimes.push({...v,start:time,x:p.x,y:p.y}));GameEvents.on('cathedral:chime-finished',v=>{const q=cathedralMetrics.chimes.at(-1);Object.assign(q,{...v,end:time,distance:Math.hypot(p.x-q.x,p.y-q.y)});});GameEvents.on('cathedral:lectern-read',()=>cathedralMetrics.read=time);`);
source=source.replace("const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)}));","const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)})).concat([{x:0,y:0}]);");
source=source.replace("score+=botRnd()*.16;",`
 const q=RouteChoices.current;
 if(q?.cathedral&&["waiting","choice","active"].includes(q.phase)){
  const s=q.cathedral;
  let target=q.phase==="waiting"?q.fork:q.phase==="choice"?q[cathedralMetrics.branch][0]:q.selected==="safe"?(s.read?q.fork:s.lectern):s.next<3?s.stations[s.next]:q.fork;
  if(q.phase==="active"&&q.selected==="risk"){
   if(s.cast){
    const w=s.cast.cathedralResonance,rad=Math.hypot(p.x-w.ox,p.y-w.oy);
    target={x:w.ox+Math.cos(w.direction)*clamp(rad,66,210),y:w.oy+Math.sin(w.direction)*clamp(rad,66,210)};
    const tx=p.x+mx0*.35,ty=p.y+my0*.35;
    if(s.cast.specialZones.some(z=>insideBossZone(z,tx,ty)))score-=14;
   }else if(s.completed){
    const foe=q.targets.filter(e=>!e.dead&&visible(e)).sort((a,b)=>dist(p,a)-dist(p,b))[0];if(foe&&dist(p,foe)>p.range*.7)target=foe;
   }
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
 if(q?.phase==="active"){if(cathedralMetrics.startedAt===null){cathedralMetrics.startedAt=time;cathedralMetrics.startedHp=p.hp;}if(q.cathedral.cast&&q.cathedral.cast.specialZones.every(z=>!insideBossZone(z,p.x,p.y)))cathedralMetrics.safeFrames++;if(CathedralChimes.prompt())sideQuestInteraction();}`);
source=source.replace("const win=state==='over'&&/ПОБЕДА/.test($('panel').innerHTML);","const win=RouteChoices.current?.phase==='done';");
source=source.replace("const timeout=state!=='over';","const timeout=!['done','failed'].includes(RouteChoices.current?.phase)&&state!=='over';");
source=source.replace("return {deathCause,fixtureUnlock", "cathedralMetrics.phase=RouteChoices.current?.phase;cathedralMetrics.endedAt=time;cathedralMetrics.pos={x:p.x,y:p.y};cathedralMetrics.targetIndex=RouteChoices.current?.index;cathedralMetrics.killed=RouteChoices.current?.targets.filter(e=>e.routeKilled).length;return {cathedralMetrics,deathCause,fixtureUnlock");
const m=new Module(path.join(__dirname,"balance-sim.cjs"),module);m.filename=path.join(__dirname,"balance-sim.cjs");m.paths=module.paths;m._compile(source,m.filename);
