const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const approach=process.env.NECROPOLIS_APPROACH||'read';if(!['read','fight'].includes(approach))throw Error('Invalid approach');
let source=fs.readFileSync(path.join(__dirname,'balance-sim.cjs'),'utf8');

source=source.replace("ctx.window=ctx;ctx.globalThis=ctx;","ctx.window=ctx;ctx.globalThis=ctx;ctx.atob=atob;ctx.btoa=btoa;ctx.ImageData=class ImageData{constructor(data,w,h){this.data=data;this.width=w;this.height=h;}};");
source=source.replace(source.split("\n").find(x=>x.includes("const offered=Array.from(raw.matchAll")),String.raw`    const offered=Array.from(raw.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g),m=>{const t=m[2],title=t.match(/<span class="upgrade-copy">[\s\S]*?<b>(?:<em>[^<]+<\/em>)?([^<]+)<\/b>/);if(!title)throw Error('Missing button title');const evo=/<span class="rank-line">Эволюция/.test(t);return {i:Number(m[1]),name:(evo?'Эволюция: ':'')+title[1].trim()};});`);
source=source.replace("const picks=[],giftChoices=[]",`const metrics={approach:"${approach}",startedAt:null,points:[],enemies:[],reads:[],support:[],attacks:[],hurt:0,damage:0,openedWithoutInteraction:0};let lastPoints=0;const picks=[],giftChoices=[]`);
source=source.replace("GameEvents.on('player:hurt',()=>{damageEvents.count++;});",`GameEvents.on('player:hurt',q=>{damageEvents.count++;if(sideQuest?.phase==='active'){metrics.hurt++;metrics.damage+=q.appliedDamage||0;}});
 GameEvents.on('enemy:death',e=>{if(e.questId===sideQuest?.id)metrics.enemies.push({type:e.type,at:time});});
 GameEvents.on('necropolis:epitaph-read',v=>metrics.reads.push({id:v.id,at:time,living:sideQuest.targets.filter(e=>!e.dead).length,x:p.x,y:p.y}));
 GameEvents.on('enemy:support',v=>{if(v.source.questId===sideQuest?.id)metrics.support.push({kind:v.kind,at:time,target:v.target.type});});
 GameEvents.on('enemy:attack',e=>{if(e.questId===sideQuest?.id)metrics.attacks.push({kind:e.attackKind,at:time,type:e.type});});`);
source=source.replace("const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)}));","const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)})).concat([{x:0,y:0}]);");
source=source.replace("  let best=null, bestScore=-Infinity;",`
 const q=sideQuest;let goal=null,travelGoal=false;
 if(q?.phase==='waiting'){goal=q;travelGoal=true;}
 else if(q?.phase==='active'){
  const point=metrics.approach==="read"||q.targets.every(e=>e.dead)?q.points.find(a=>!a.done):null;
  if(point){goal=point;travelGoal=true;if(point.kind==="burialObelisk"&&LocationGeometry.firstBlock(map,p.x,p.y,point.x-p.x,point.y-p.y,12)){const s=q.necropolis;goal=[s.foot,s.bend,s.junction].find(v=>dist(p,v)>18&&!LocationGeometry.firstBlock(map,p.x,p.y,v.x-p.x,v.y-p.y,12))||point;}}
  else{const target=q.targets.filter(e=>!e.dead).sort((a,b)=>dist(p,a)-dist(p,b))[0];if(target&&dist(p,target)>(hero===0?95:145))goal=target;}
 }
 if(goal&&dist(p,goal)>18&&LocationGeometry.firstBlock(map,p.x,p.y,goal.x-p.x,goal.y-p.y,12)){const dx=goal.x-p.x,dy=goal.y-p.y,n=Math.hypot(dx,dy),probe={x:p.x,y:p.y};LocationGeometry.steer(map,probe,dx/n*45,dy/n*45,12);goal=probe;}
 let best=null,bestScore=-Infinity;`);
source=source.replace("score+=botRnd()*.16;",`
 if(goal){const before=dist(p,goal),after=Math.hypot(goal.x-p.x-mx0*.52,goal.y-p.y-my0*.52);score+=Math.max(-25,Math.min(25,(before-after)*(travelGoal?.95:.60)));if(q?.phase==='active'&&travelGoal&&before<17)score+=Math.hypot(d.x,d.y)<.01?18:0;}
 if(q?.phase==='active'){const after=Math.hypot(p.x+mx0*.52-q.x,p.y+my0*.52-q.y);if(after>308)score-=Math.min(200,(after-308)*3);}
 score+=botRnd()*.16;`);
source=source.replace("while(state!=='over'&&simFrames<Math.ceil(2400/.04)){","while(state!=='over'&&simFrames<Math.ceil(240/.04)&&!['done','failed'].includes(sideQuest?.phase)){");
source=source.replace("  if(state!=='play')throw Error('Unexpected game state: '+state);","  if(state!=='play')throw Error('Unexpected game state: '+state);\n  if(sideQuest?.phase==='waiting'&&sideQuestNearby()===sideQuest){if(!sideQuestInteraction()||!resolveSideQuest(sideQuest.id,true))throw Error('Quest offer failed');metrics.startedAt=time;metrics.site={x:sideQuest.x,y:sideQuest.y};metrics.points=sideQuest.points.map(a=>({id:a.id,x:a.x,y:a.y,terrain:LocationGeometry.query(map,a.x-50,a.y-50,a.x+50,a.y+50,false).map(o=>o.kind)}));}");
source=source.replace("anim+=dt;const previous=p.hp;update(dt);",`anim+=dt;const previous=p.hp;update(dt);if(sideQuest?.phase==='active'&&NecropolisEpitaphs.prompt()&&(metrics.approach==='read'||sideQuest.targets.every(e=>e.dead))){if(!sideQuestInteraction())throw Error('Prompt failed');}const done=sideQuest?.points.filter(a=>a.done).length||0;if(done>lastPoints){metrics.openedWithoutInteraction+=Math.max(0,done-metrics.reads.length);lastPoints=done;}`);
source=source.replace("const win=state==='over'&&/ПОБЕДА/.test($('panel').innerHTML);","const win=sideQuest?.phase==='done';");
source=source.replace("const timeout=state!=='over';","const timeout=!['done','failed'].includes(sideQuest?.phase)&&state!=='over';");
source=source.replace("return {deathCause,fixtureUnlock", "metrics.phase=sideQuest?.phase;metrics.finished=time;metrics.saved=NecropolisEpitaphs.saved().map(v=>v.id);metrics.rewarded=sideQuest?.rewarded;metrics.targets=sideQuest?.targets.map(e=>({type:e.type,hp:e.hp,dead:e.dead}));return {metrics,deathCause,fixtureUnlock");
source=source.replace("win,death:!win&&!timeout,timeout","win:state==='over'&&guardianRun.defeated,questReached:win,death:state==='over'&&!guardianRun.defeated,timeout");
source=source.replace("r.win?'WIN':r.timeout?'TIMEOUT':'DEATH'","r.questReached?'QUEST_REACHED':r.timeout?'QUEST_TIMEOUT':r.death?'DEATH':'STOPPED'");
const m=new Module(path.join(__dirname,'balance-sim.cjs'),module);m.filename=path.join(__dirname,'balance-sim.cjs');m.paths=module.paths;m._compile(source,m.filename);
