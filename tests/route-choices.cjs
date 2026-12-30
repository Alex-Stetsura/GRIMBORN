const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const app=load(root),run=app.run;
for(let m=0;m<8;m++){
 if(m===2||m===3||m===5||m===7)continue; // authored witness movement covered by village-witnesses.cjs
 const init=`hero=0;map=${m};level=0;start();encounterPlan=null;spawnCD=9999;nextBoss=9999;p.need=1e9;p.hp=p.max=1e5;var q=RouteChoices.current;var visit=a=>{p.x=a.x;p.y=a.y;update(.04);render()};`;
 run(init);assert(run("q&&q.phase==='waiting'&&atlasMarkers(true).some(a=>a.symbol==='↔')"),"fork "+m);
 assert(run("['risk','safe'].every(k=>[q.fork,...q[k]].every((a,i,v)=>!LocationGeometry.blocked(map,a.x,a.y,22)&&(!i||!LocationGeometry.firstBlock(map,v[i-1].x,v[i-1].y,a.x-v[i-1].x,a.y-v[i-1].y,15))))"));
 assert(run("q.safe.length>q.risk.length&&q.safe.at(-1).x===q.risk.at(-1).x&&q.safe.at(-1).y===q.risk.at(-1).y"));
 run("visit(q.fork)");assert.equal(run("q.phase"),"choice");
 run("visit(q.risk[0])");assert(run("q.phase==='active'&&q.selected==='risk'&&q.targets.length===3&&q.targets.every(e=>enemies.includes(e))"));
 run("for(const a of q.risk.slice(1)){visit(a);if(q.necropolisPass&&NecropolisPassage.prompt()&&!sideQuestInteraction())throw Error('Ember interaction failed');}");assert(!run("q.rewarded"));
 run("p.crit=0;for(const e of q.targets)hit(e,1e9,'normal');update(.04);render()");assert(run("q.phase==='done'&&q.rewarded&&Math.abs(gold-Economy.amount(28))<.2"));
 run("visit(q.fork);visit(q.risk[0]);update(.04)");assert(run("Math.abs(gold-Economy.amount(28))<.2"));
 run(init+"visit(q.fork);var walk=a=>{for(let i=0;i<1200&&Math.hypot(a.x-p.x,a.y-p.y)>7;i++){const dx=a.x-p.x,dy=a.y-p.y,d=Math.hypot(dx,dy);mx=dx/d;my=dy/d;update(.035);if(i%6===0)render();}release()};for(const a of q.safe)walk(a)");assert(run("q.phase==='done'&&q.targets.length===0&&gold>=Economy.amount(6)&&gold-Economy.amount(6)<3"));
 run(init+"visit(q.fork);visit(q.risk[0]);RouteChoices.cancel();update(.04)");assert(run("q.phase==='failed'&&q.targets.every(e=>e.dead)&&Math.floor(gold)===0"));
 console.log("PASS route map "+m);
}
console.log("PASS 4 generic map geometry (Village, Swamp, Cathedral and Abyss dedicated suites), physical choice via full update/render, native combat, rewards once, safe bypass, abort cleanup, atlas integration.");
