const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const a=load(root),r=a.run;
r('main();hero=8;start();p.archanit.stage=2;p.crit=0;p.cool=999;p.dx=1;p.dy=0;let casts=[],hits=[];GameEvents.on("weapon:cast",e=>casts.push(e));GameEvents.on("weapon:impact",e=>hits.push(e));');
assert.equal(r('shootLeinadWeb()'),false);
r('let target={type:0,x:p.x+60,y:p.y,hp:1000,max:1000,dead:false,big:false,speed:48,hit:0,bladeCD:0};let bossTarget={type:0,x:p.x-78,y:p.y,hp:1000,max:1000,dead:false,big:true,speed:48,hit:0,bladeCD:0};enemies=[target,bossTarget];updateWeapons(.04)');
assert(r('shots.length===8&&shots.every(b=>b.kind==="leinadWeb"&&b.originX===p.x-12&&b.originY===p.y&&b.webHits===shots[0].webHits)'));
assert(r('new Set(shots.map(b=>Math.round(Math.atan2(b.vy,b.vx)*100))).size===8&&casts.length===1&&casts[0].origin.x===p.x-12&&casts[0].radius===160&&casts[0].kind==="leinadWeb"'));
assert.equal(r('shootLeinadWeb()'),false);
r('for(let i=0;i<20;i++)updatePlayerShots(.04)');
assert(r('Math.abs(1000-target.hp-p.damage*.38)<1e-8&&Math.abs(1000-bossTarget.hp-p.damage*.18)<1e-8&&target.webSlowUntil===time+1.1&&!bossTarget.webSlowUntil&&hits.length===2'));
r('enemies=[target];target.x=p.x+100;target.y=p.y;let oldX=target.x;updateEnemies(.04)');
assert(r('Math.abs(oldX-target.x)<=target.speed*.04*.75+1e-8&&target.speed===48'));
r('time+=1.2;target.x=p.x+100;target.y=p.y;oldX=target.x;updateEnemies(.04)');
assert(r('Math.abs(oldX-target.x)>target.speed*.04*.75&&target.speed===48'));
r('p.leinadWebCD=0;clearProjectiles();target.x=p.x-12;target.y=p.y;target.hp=1000;enemies=[target];shootLeinadWeb();for(let i=0;i<3;i++)updatePlayerShots(.01)');
assert(r('Math.abs(1000-target.hp-p.damage*.38)<1e-8'));
// Cardinal headings, including exactly dx=0, must originate from the rear.
for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
 r(`main();hero=8;map=0;start();p.archanit.stage=2;p.dx=${dx};p.dy=${dy};enemies=[{type:0,x:p.x+40,y:p.y,hp:100,max:100,dead:false}];shootLeinadWeb()`);
 assert(r(`shots.length===8&&Math.abs(shots[0].originX-(p.x-12*${dx}))<1e-8&&Math.abs(shots[0].originY-(p.y-12*${dy}))<1e-8`));
 r('enemies=[];for(let i=0;i<20;i++)updatePlayerShots(.08)');
 assert(r('shots.every(b=>Math.hypot(b.x-b.originX,b.y-b.originY)<=160.000001)'));
}
r('main();hero=8;map=0;start();p.archanit.stage=2;p.crit=0;p.cool=999;let wall=LocationGeometry.cell(0,1,1).blocks.find(q=>q.kind==="stream");p.x=wall.x-30;p.y=wall.y+wall.h*.5;p.dx=1;p.dy=0;let behind={type:0,x:wall.x+wall.w+5,y:p.y,hp:1000,max:1000,dead:false};let visible={type:0,x:p.x-50,y:p.y,hp:1000,max:1000,dead:false};enemies=[behind];');
assert.equal(r('shootLeinadWeb()'),false);
r('enemies=[behind,visible];shootLeinadWeb();for(let i=0;i<45;i++)updatePlayerShots(.02)');
assert(r('behind.hp===1000&&visible.hp<1000&&shots.every(b=>b.life<=0)'));
r('main();hero=7;start();p.cool=999;enemies=[visible];');assert.equal(r('shootLeinadWeb()'),false);
console.log("PASS actual rear origin, eight 360° radial strands, one cast/2.5s, one damage per enemy/volley, weaker boss damage with no slow, nonstacking 25% slow and expiry, wall sweep/LOS, no other hero effect");
