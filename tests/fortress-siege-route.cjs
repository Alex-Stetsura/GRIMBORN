// Legal native pilot: walk from origin to authored quest, then choose the
// front gate or longer side approach, fight actual active enemies and recover flag.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const branch=process.env.FORTRESS_ROUTE||'front';if(!['front','flank'].includes(branch))throw Error('Invalid FORTRESS_ROUTE');
let source=fs.readFileSync(path.join(__dirname,'balance-sim.cjs'),'utf8');
source=source.replace("const picks=[],giftChoices=[]",`const fortressMetrics={branch:${JSON.stringify(branch)},routeGold:0,startedAt:null,breach:null,pathReached:[],captureAt:null,hurt:0,hurtSum:0,boltHits:0,kills:[],actualCrossing:null,travel:0};let pathIndex=1,lastPos={x:p.x,y:p.y};const probe={x:p.x,y:p.y};const picks=[],giftChoices=[]`);
source=source.replace("GameEvents.on('player:hurt',()=>{damageEvents.count++;});",`GameEvents.on('player:hurt',q=>{damageEvents.count++;if(sideQuest?.phase==='active'){fortressMetrics.hurt++;fortressMetrics.hurtSum+=q.appliedDamage;if(q.sourceType===26)fortressMetrics.boltHits++;}});
 GameEvents.on('fortress:breach',q=>{fortressMetrics.breach={path:q.path,at:time};});
 GameEvents.on('fortress:standard-captured',()=>{fortressMetrics.captureAt=time;});
 GameEvents.on('enemy:death',e=>{if(e.questId===sideQuest?.id)fortressMetrics.kills.push({type:e.type,at:time});});
 GameEvents.on('sidequest:complete',q=>{if(q.id==='ashenBanner'&&!q.secret)fortressMetrics.routeGold=Economy.amount(35);});`);
source=source.replace("const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)}));","const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)})).concat([{x:0,y:0}]);");
source=source.replace("  let best=null, bestScore=-Infinity;",`
 const q=sideQuest,s=q?.fortress;let goal=null,travelGoal=false;
 if(q?.phase==='waiting'){goal=q;travelGoal=true;}
 else if(q?.phase==='active'&&s){
  const route=s[fortressMetrics.branch];
  while(pathIndex<route.length&&dist(p,route[pathIndex])<20){fortressMetrics.pathReached.push({index:pathIndex,at:time,x:p.x,y:p.y});pathIndex++;}
  if(pathIndex<route.length){goal=route[pathIndex];travelGoal=true;}
  else if(s.ready){goal=s.flag;travelGoal=true;}
  else{
   const target=q.targets.filter(e=>!e.dead).sort((a,b)=>dist(p,a)-dist(p,b))[0];if(target&&dist(p,target)>(hero===0?95:145))goal=target;
  }
 }
 if(goal&&dist(p,goal)>18&&LocationGeometry.firstBlock(map,p.x,p.y,goal.x-p.x,goal.y-p.y,12)){
  const dx=goal.x-p.x,dy=goal.y-p.y,n=Math.hypot(dx,dy);Object.assign(probe,{x:p.x,y:p.y});LocationGeometry.steer(map,probe,dx/n*45,dy/n*45,12);goal={x:probe.x,y:probe.y};
 }
 let best=null,bestScore=-Infinity;`);
source=source.replace("score+=botRnd()*.16;",`
 if(goal){const before=dist(p,goal),after=Math.hypot(goal.x-p.x-mx0*.52,goal.y-p.y-my0*.52);
  score+=Math.max(-25,Math.min(25,(before-after)*(travelGoal?.95:.60)));
  if(q?.phase==='active'&&s?.ready&&dist(p,s.flag)<20&&pathIndex>=s[fortressMetrics.branch].length)score+=Math.hypot(d.x,d.y)<.01?18:0;
 }
 score+=botRnd()*.16;`);
source=source.replace("while(state!=='over'&&simFrames<Math.ceil(2400/.04)){","while(state!=='over'&&simFrames<Math.ceil(240/.04)&&!['done','failed'].includes(sideQuest?.phase)){");
source=source.replace("  if(state!=='play')throw Error('Unexpected game state: '+state);","  if(state!=='play')throw Error('Unexpected game state: '+state);\n  if(sideQuest?.phase==='waiting'&&sideQuestNearby()===sideQuest){if(!sideQuestInteraction()||!resolveSideQuest(sideQuest.id,true))throw Error('Quest offer failed');fortressMetrics.startedAt=time;}");
source=source.replace("anim+=dt;const previous=p.hp;update(dt);",`anim+=dt;const previous=p.hp;update(dt);
  if(sideQuest?.phase==='active'&&sideQuest.fortress){const s=sideQuest.fortress;fortressMetrics.travel+=Math.hypot(p.x-lastPos.x,p.y-lastPos.y);if(!fortressMetrics.actualCrossing&&lastPos.y>=s.gate.y-10&&p.y<s.gate.y-10)fortressMetrics.actualCrossing={x:p.x,y:p.y,at:time,kind:p.x>=s.gate.x-10&&p.x<=s.gate.x+s.gate.w+10?'gate':'flank'};}
  lastPos={x:p.x,y:p.y};`);
source=source.replace("const win=state==='over'&&/ПОБЕДА/.test($('panel').innerHTML);","const win=sideQuest?.phase==='done';");
source=source.replace("const timeout=state!=='over';","const timeout=!['done','failed'].includes(sideQuest?.phase)&&state!=='over';");
source=source.replace("return {deathCause,fixtureUnlock", "fortressMetrics.phase=sideQuest?.phase;fortressMetrics.endedAt=time;fortressMetrics.targets=sideQuest?.targets.map(e=>({type:e.type,dead:e.dead,hp:e.hp}));return {fortressMetrics,deathCause,fixtureUnlock");
const m=new Module(path.join(__dirname,'balance-sim.cjs'),module);m.filename=path.join(__dirname,'balance-sim.cjs');m.paths=module.paths;m._compile(source,m.filename);
