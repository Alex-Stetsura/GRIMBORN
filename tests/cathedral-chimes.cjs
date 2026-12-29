const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const a=load(root),r=a.run;
const init='main();hero=0;map=5;level=0;start();encounterPlan=null;spawnCD=9999;nextBoss=9999;p.need=1e9;p.hp=p.max=1e5;p.crit=0;var q=RouteChoices.current;var visit=a=>{p.x=a.x;p.y=a.y;update(.04);render()};';
r(init);
console.log("authored",r("JSON.stringify({fork:q.fork,risk:q.risk,safe:q.safe,origin:q.cathedral.origin})"));
assert(r('q.cathedral&&q.risk.length===4&&q.safe.length===2&&["risk","safe"].every(k=>[q.fork,...q[k]].every((a,i,v)=>!LocationGeometry.blocked(map,a.x,a.y,15)&&(!i||!LocationGeometry.firstBlock(map,v[i-1].x,v[i-1].y,a.x-v[i-1].x,a.y-v[i-1].y,12))))'));
r('visit(q.fork);visit(q.risk[0])');assert(r('q.phase==="active"&&q.selected==="risk"&&q.targets.length===3&&q.cathedral.next===0&&!q.cathedral.cast&&CathedralChimes.prompt()'));
r('var starts=0,ends=0,hits=0;GameEvents.on("cathedral:chime-start",()=>starts++);GameEvents.on("cathedral:chime-finished",()=>ends++);GameEvents.on("cathedral:chime-hit",()=>hits++);sideQuestInteraction()');
assert(r('starts===1&&q.cathedral.cast&&q.cathedral.cast.specialZones.length===3&&!CathedralChimes.prompt()&&!sideQuestInteraction()'));
assert(r('q.cathedral.cast.warn===1.3&&q.cathedral.cast.specialZones.map(z=>z.r).join(",")==="104,164,224"'));
const render=a.capture(()=>r("RouteChoices.draw()"));assert(render.includes("arc")&&render.includes("#b9e8dc")&&render.includes("drawImage"));
r('var oldTime=q.cathedral.cast.warn;pause();update(.1);resume()');assert(r('q.cathedral.cast.warn===oldTime'));
r('var walkSafe=(dt)=>{let s=q.cathedral.cast,w=s.cathedralResonance,rad=Math.hypot(p.x-w.ox,p.y-w.oy),target={x:w.ox+Math.cos(w.direction)*clamp(rad,66,210),y:w.oy+Math.sin(w.direction)*clamp(rad,66,210)};for(let i=0;i<400&&q.cathedral.cast;i++){let dx=target.x-p.x,dy=target.y-p.y,n=Math.hypot(dx,dy);if(n>1){let step=Math.min(n,p.speed*dt);LocationGeometry.move(5,p,dx/n*step,dy/n*step,12);}CathedralChimes.tick(q,dt);} };walkSafe(.04)');
assert(r('ends===1&&hits===0&&q.cathedral.next===1&&!q.cathedral.cast'));
r('visit(q.risk[1]);sideQuestInteraction();walkSafe(1/22);visit(q.risk[2]);sideQuestInteraction()');
assert(r('q.cathedral.cast.cathedralResonance.reverse&&q.cathedral.cast.specialZones.map(z=>z.r).join(",")==="224,164,104"'));
r('walkSafe(1/60);visit(q.fork)');assert(r('starts===3&&ends===3&&hits===0&&q.cathedral.completed&&!q.rewarded&&q.phase==="active"'));
r('for(const e of q.targets)hit(e,1e9,"normal");visit(q.fork)');
assert(r('q.phase==="done"&&q.rewarded&&Math.abs(gold-Economy.amount(28))<.2'));
r('visit(q.risk[0]);sideQuestInteraction();visit(q.fork)');assert(r('starts===3&&Math.abs(gold-Economy.amount(28))<.2&&!CathedralChimes.prompt()'));
const prop=a.capture(()=>r("RouteChoices.draw()"));assert(prop.includes("drawImage"));
console.log("risk: real E, native rings safe at 22/25/60FPS, keys cannot stack, pause freezes, kills + return required, reward once, physical props remain");
// Actual unsafe second chime: exactly one normal map damage hit, regardless dt.
r('var hurt=0;GameEvents.on("player:hurt",ev=>{if(ev.kind==="night-cathedral-chime")hurt++});');
for(const dt of [1/22,1/60]){
 r(init+'visit(q.fork);visit(q.risk[0]);sideQuestInteraction();walkSafe(.04);visit(q.risk[1]);sideQuestInteraction();hurt=0;var damage=q.cathedral.cast.damage,hp=p.hp;');
 r('while(q.cathedral.cast){p.inv=0;CathedralChimes.tick(q,'+dt+')}');
 console.log("unsafe",r('JSON.stringify({hurt,damage,hp,after:p.hp,next:q.cathedral.next,armor:p.armor})'));assert(r('hurt===1&&Math.abs(hp-p.hp-damage*(1-p.armor))<1e-6&&q.cathedral.next===2'));
}
console.log("unsafe resonance hits once, no artificial overlap; damage exact ordinary regional source and native defenses");
r(init+'visit(q.fork);visit(q.safe[0]);visit(q.fork)');assert(r('!q.rewarded&&!q.cathedral.read&&q.targets.length===0'));
r('visit(q.safe[0]);sideQuestInteraction();visit(q.fork)');assert(r('q.phase==="done"&&q.rewarded&&q.cathedral.read&&Math.abs(gold-Economy.amount(6))<.2&&!CathedralChimes.prompt()'));
console.log("green actual lectern E + return, exact smaller reward, no fight or hazard");
r(init+'visit(q.fork);visit(q.risk[0]);sideQuestInteraction();RouteChoices.cancel()');assert(r('q.phase==="failed"&&!q.cathedral.cast&&!q.rewarded&&q.targets.every(e=>e.dead)&&!CathedralChimes.prompt()'));
r('time+=80;update(.04)');assert(r('q.phase==="failed"&&!q.cathedral.cast'));
console.log("abort cancels live warning, no farm or stale hazard");
