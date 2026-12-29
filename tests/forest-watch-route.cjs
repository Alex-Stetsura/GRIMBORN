const fs=require("node:fs"),path=require("node:path"),Module=require("node:module");
const branch=process.env.FOREST_ROUTE||"risk";if(!["risk","safe","ignore"].includes(branch))throw Error("Invalid route");
const useTrap=process.env.FOREST_TRAP!=="0",full=process.env.FOREST_FULL==="1",delay=Number(process.env.FOREST_DELAY)||0;
let source=fs.readFileSync(path.join(__dirname,"balance-sim.cjs"),"utf8");
source=source.replace("ctx.window=ctx;ctx.globalThis=ctx;","ctx.window=ctx;ctx.globalThis=ctx;ctx.atob=atob;ctx.btoa=btoa;ctx.ImageData=class ImageData{constructor(data,w,h){this.data=data;this.width=w;this.height=h;}};");
source=source.replace("getContext:()=>canvasContext(),addEventListener","getContext:()=>canvasContext(),toDataURL:()=>\"data:image/png;base64,\",addEventListener");
source=source.replace(source.split("\n").find(x=>x.includes("const offered=Array.from(raw.matchAll")), '  const offered=Array.from(raw.matchAll(/<button\\b[^>]*onclick="selectSkill\\((\\d+)\\)"[^>]*>([\\s\\S]*?)<\\/button>/g),m=>{const t=m[2],title=t.match(/<span class="upgrade-copy">[\\s\\S]*?<b>(?:<em>[^<]+<\\/em>)?([^<]+)<\\/b>/);if(!title)throw Error(\'Missing button title\');const evo=/<span class="rank-line">Эволюция/.test(t);return {i:Number(m[1]),name:(evo?\'Эволюция: \':\'\')+title[1].trim()};});');
source=source.replace("const picks=[],giftChoices=[]",`const forestMetrics={branch:${JSON.stringify(branch)},useTrap:${useTrap},routeGold:0,released:null,startedAt:null,startedHp:null,crossingFrames:0,hurt:0,hits:[],routeSpawn:[],firstFork:RouteChoices.current?.fork};const picks=[],giftChoices=[]`);
source=source.replace("GameEvents.on('player:hurt',()=>{damageEvents.count++;});",`GameEvents.on('player:hurt',()=>{damageEvents.count++;if(RouteChoices.active())forestMetrics.hurt++;});GameEvents.on('route:complete',v=>{if(v.map===0)forestMetrics.routeGold=v.gold;});GameEvents.on('forest:trap-released',v=>forestMetrics.released={...v,hero:{x:p.x,y:p.y}});GameEvents.on('forest:trap-hit',v=>forestMetrics.hits.push({...v,at:time}));GameEvents.on('enemy:spawn',e=>{if(e.routeMob)forestMetrics.routeSpawn.push({type:e.type,x:e.x,y:e.y,hp:e.hp});});`);
source=source.replace("const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)}));","const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)})).concat([{x:0,y:0}]);");
source=source.replace("score+=botRnd()*.16;",`
 const q=RouteChoices.current;
 if(forestMetrics.branch!=="ignore"&&time>=${delay}&&q?.forest&&["waiting","choice","active"].includes(q.phase)){
  let target=q.phase==="waiting"?q.fork:q.phase==="choice"?q[forestMetrics.branch][0]:q[q.selected][Math.min(q.index,q[q.selected].length-1)];
  if(forestMetrics.useTrap&&q.phase==="active"&&q.selected==="risk"&&!q.forest.spent&&q.targets.some(e=>!e.dead)&&time-q.deadline+75<20&&q.index<=2){target=q.forest.lever;}
  if(target){
   const before=dist(p,target),after=Math.hypot(target.x-p.x-mx0*.52,target.y-p.y-my0*.52);
   score+=Math.max(-24,Math.min(24,(before-after)*2.1));
   if(before<12)score+=Math.hypot(d.x,d.y)<.01?17:0;
  }
 }
 score+=botRnd()*.16;`);
if(!full)source=source.replace("while(state!=='over'&&simFrames<Math.ceil(2400/.04)){",`while(state!=='over'&&simFrames<Math.ceil((180+${delay})/.04)&&!['done','failed'].includes(RouteChoices.current?.phase)){`);
source=source.replace("anim+=dt;const previous=p.hp;update(dt);",`anim+=dt;const previous=p.hp;update(dt);const q=RouteChoices.current;
 if(q?.forest&&q.phase==="active"){if(forestMetrics.startedAt===null){forestMetrics.startedAt=time;forestMetrics.startedHp=p.hp;}const b=q.forest.bridge;if(p.x>b.x&&p.x<b.x+b.w&&p.y>b.y&&p.y<b.y+b.h)forestMetrics.crossingFrames++;
  if(forestMetrics.useTrap&&ForestWatch.prompt()&&q.targets.some(e=>!e.dead&&visible(e)&&e.x>=q.forest.trap.x-66&&e.x<=q.forest.trap.x+16&&e.y>=q.forest.trap.y0&&e.y<=q.forest.trap.y1))sideQuestInteraction();}
`);
source=source.replace("const win=state==='over'&&/ПОБЕДА/.test($('panel').innerHTML);",full?"const win=state==='over'&&guardianRun.defeated;":"const win=RouteChoices.current?.phase==='done';");
source=source.replace("const timeout=state!=='over';",full?"const timeout=state!=='over';":"const timeout=!['done','failed'].includes(RouteChoices.current?.phase)&&state!=='over';");
source=source.replace("return {deathCause,fixtureUnlock", "forestMetrics.phase=RouteChoices.current?.phase;forestMetrics.endedAt=time;forestMetrics.pos={x:p.x,y:p.y};forestMetrics.targetIndex=RouteChoices.current?.index;forestMetrics.killed=RouteChoices.current?.targets.filter(e=>e.routeKilled).length;return {forestMetrics,deathCause,fixtureUnlock");
const m=new Module(path.join(__dirname,"balance-sim.cjs"),module);m.filename=path.join(__dirname,"balance-sim.cjs");m.paths=module.paths;m._compile(source,m.filename);
