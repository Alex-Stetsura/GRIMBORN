const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const a=new Function("require","__dirname",harness+";return load;")(require,__dirname)(root,[390,844]),r=a.run;
r("main();hero=0;map=0;level=0;start();encounterPlan=null;spawnCD=nextBoss=9999;p.need=p.cool=1e9;var q=RouteChoices.current,f=q.forest;Object.assign(p,q.fork);update(.04);function walk(a){while(dist(p,a)>5){let dx=a.x-p.x,dy=a.y-p.y,z=Math.hypot(dx,dy);mx=dx/z;my=dy/z;update(.04);}release()}walk(q.risk[0]);walk(f.lever);q.targets.forEach((e,i)=>{e.x=f.trap.x;e.y=f.trap.y0+35+i*30;e.hp=e.max=100;e.speed=0;e.frozen=999;});sideQuestInteraction();walk({x:f.trap.x,y:f.trap.y1-10});p.hp=1;while(state==='play'&&time-f.triggeredAt<2.5)update(.04)");
assert(r("state==='over'&&DeathReview.getReport().events.some(e=>e.kind==='forestLog'&&e.title==='Лесная ловушка'&&e.attack==='Катящееся бревно'&&e.mode==='warning'&&e.lethal)"));
assert(r("RunAnalytics.getReport().players[0].byWeapon.some(w=>w.name==='Лесная ловушка')&&RunAnalytics.getReport().players[0].bySource.some(w=>w.name==='Лесная ловушка')"));
console.log("PASS actual forest log lethal review and analytics Russian names, precise warning source.");
