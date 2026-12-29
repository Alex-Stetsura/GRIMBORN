const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
function fixture(view,dt){
 const app=load(root,view),r=app.run;app.resetSeed();
 r(`main();hero=0;map=0;level=0;start();encounterPlan=null;spawnCD=nextBoss=9999;p.need=p.cool=1e9;p.hp=p.max=200;p.crit=0;var q=RouteChoices.current,f=q.forest,dt=${dt};var impacts=[],playerHits=0;GameEvents.on("forest:trap-hit",v=>impacts.push(v));GameEvents.on("player:hurt",v=>{if(v.kind==="forestLog")playerHits++});function tick(){update(dt)}function walk(goal){let n=0;while(dist(p,goal)>5&&n++<1000){const dx=goal.x-p.x,dy=goal.y-p.y,z=Math.hypot(dx,dy);mx=dx/z;my=dy/z;tick();}release();if(dist(p,goal)>6)throw Error("physical route walk failed "+dist(p,goal));}`);
 assert(r('f&&q.phase==="waiting"&&!ForestWatch.canRelease()&&LocationGeometry.cell(0,0,0).objects.some(o=>o.id===f.bridge.id)'));
 assert(r('!LocationGeometry.firstBlock(0,f.trap.x,f.trap.y0,0,f.trap.y1-f.trap.y0,34)&&!LocationGeometry.blocked(0,f.trap.x,f.trap.y0,34)&&!LocationGeometry.blocked(0,f.trap.x,f.trap.y1,34)'));
 assert(r('RouteChoices.layout(0).fork.x===650&&RouteChoices.layout(0).fork.y===548')); // existing Echo landmark unchanged
 // Controlled lawful starting approach, then real movement and route interaction.
 r('Object.assign(p,q.fork);tick();walk(q.risk[0]);walk(f.lever)');assert(r('q.phase==="active"&&q.selected==="risk"&&q.targets.length===3&&ForestWatch.canRelease()'));
 return {app,r};
}
const rows=[];
for(const [view,dt] of [[[390,844],1/60],[[844,390],1/22]])for(const variant of ["stay","hit","dodge","outside","cancel"]){
 const {app,r}=fixture(view,dt);
 // Controlled static bodies make exact swept-path and once-only hit
 // repeatable; real update and native terrain hit remain in use.
 r(`var yy=[f.trap.y0+35,f.trap.y0+70,f.trap.y0+105];q.targets.forEach((e,i)=>{e.x=f.trap.x+(i===2?39:0);e.y=yy[i];e.speed=0;e.frozen=999;e.hp=e.max=100;});var outsider={...q.targets[0],x:f.trap.x,y:f.trap.y0+90,routeMob:false,hp:100,max:100};enemies.push(outsider);var before=p.hp;sideQuestUpdate(dt);`);
 assert(app.get('sideQuestInteract').textContent.includes('СПУСТИТЬ'));
 assert(r('sideQuestInteraction()&&!sideQuestInteraction()&&!ForestWatch.canRelease()'));assert(!r('impacts.length||playerHits'));
 const at=r('time');r('pause();for(let i=0;i<60;i++)update(dt)');assert.equal(r('time'),at);assert(!r('impacts.length||playerHits||sideQuestInteraction()'));r('resume()');
 if(variant==="hit"||variant==="dodge"||variant==="outside"){
  // Legal in-world movement from safe lever into the end of the lane;
  // then either remain, escape across the lateral edge, or stay just outside.
  r(`walk({x:f.trap.x+${variant==="outside"?43:0},y:f.trap.y1-10});`);
  if(variant==="dodge")r('walk({x:f.trap.x+48,y:f.trap.y1-10})');
 }
 if(variant==="cancel")r('RouteChoices.cancel()');
 r('while(time-f.triggeredAt<2.4)tick();render()');
 if(variant==="cancel"){assert(r('q.phase==="failed"&&impacts.length===0&&outsider.hp===100&&!q.rewarded'));continue;}
 assert(r('f.spent&&impacts.length===3&&new Set(impacts.map(e=>e.type)).size===3&&impacts.every(v=>Math.abs(v.damage-42)<.001)&&q.targets.every(e=>Math.abs(e.hp-58)<.001)&&outsider.hp===100&&p.leechBudget>=0'));
 assert.equal(r('playerHits'),variant==="hit"?1:0,variant);assert(r('!ForestWatch.canRelease()&&!sideQuestInteraction()'));
 rows.push({view,dt,variant,impacts:r('impacts.length'),playerHits:r('playerHits'),hp:r('p.hp')});
}
// Safe branch doesn't spawn defenders or allow the trap. Full walk around
// real stream; does not use bridge. Reward remains existing 6 once.
const safe=load(root),r=safe.run;r('main();hero=0;map=0;level=0;start();encounterPlan=null;spawnCD=nextBoss=9999;p.cool=p.need=1e9;var q=RouteChoices.current;Object.assign(p,q.fork);update(.04);var crossed=0,b=q.forest.bridge;for(const a of q.safe){let n=0;while(dist(p,a)>5&&n++<1500){let dx=a.x-p.x,dy=a.y-p.y,d=Math.hypot(dx,dy);mx=dx/d;my=dy/d;update(.04);if(p.x>b.x&&p.x<b.x+b.w&&p.y>b.y&&p.y<b.y+b.h)crossed++;}release();}');assert(r('q.phase==="done"&&q.rewarded&&q.targets.length===0&&crossed===0&&!ForestWatch.canRelease()&&!q.forest.triggeredAt&&Math.abs(gold-Economy.amount(6))<3'));
console.log(JSON.stringify({rows,safe:true,exactGeometry:true,echoOldSite:true,pause:true,cancel:true,noExtraDamage:true},null,2));
