const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const a=new Function("require","__dirname",harness+";return load;")(require,__dirname)(root),r=a.run;
let blocked=0,open=0;
for(let m=0;m<8;m++)for(let phase=1;phase<=3;phase++){
 r(`main();hero=0;map=${m};level=0;start();encounterPlan=null;spawnCD=9999;nextBoss=9999;p.hp=p.max=10000;
 var wall=LocationGeometry.cell(map,1,1).blocks[0];
 var bx=wall.x-90,by=wall.y+wall.h/2;
 var goal=LocationGeometry.free(map,wall.x+wall.w+50,by,12);
 p.x=goal.x;p.y=goal.y;p.inv=0;
 var marshal={x:bx,y:by,dead:false,big:true,type:3,hp:1000,max:1000,speed:30,damage:7,hit:0,bladeCD:0};
 initRecurringBoss(marshal,1);marshal.phase=${phase};marshal.hp=1000*[1,.6,.25][${phase}-1];enemies=[marshal];beginRecurringWarning(marshal);`);
 assert(r('!LocationGeometry.blocked(map,bx,by,24)&&LocationGeometry.firstBlock(map,bx,by,p.x-bx,p.y-by,24)'),`geometry map ${m}`);
 assert(r('marshal.specialTravel<marshal.specialNominal&&marshal.specialTravel>0'),`clipped map ${m}`);
 assert(r('!insideBossSpecial(marshal,p.x,p.y)'),`warning must stop on near side map ${m} phase ${phase}`);
 assert(r('marshal.specialZones.every(q=>!LocationGeometry.firstBlock(map,q.x,q.y,Math.cos(q.a)*q.len,Math.sin(q.a)*q.len,q.w))'));
 r('var oldHp=p.hp; for(let i=0;i<120&&(marshal.warn>0||marshal.specialActive>0);i++){updateEnemies(.025); if(LocationGeometry.blocked(map,marshal.x,marshal.y,24))throw Error("marshal inside wall");}'); 
 assert.equal(r('p.hp'),r('oldHp'));assert(r('Math.abs(Math.hypot(marshal.x-bx,marshal.y-by)-marshal.specialTravel)<.01'));
 blocked++;
 // Unobstructed ground: phase-specific travel and hit still real.
 r('marshal.x=0;marshal.y=0;p.x=100;p.y=0;p.inv=0;beginRecurringWarning(marshal);');
 assert(r('marshal.specialTravel===marshal.specialNominal&&insideBossSpecial(marshal,p.x,p.y)'));
 r('oldHp=p.hp; for(let i=0;i<120&&(marshal.warn>0||marshal.specialActive>0);i++){p.inv=0;updateEnemies(.025);}');
 assert(r('oldHp>p.hp&&marshal.specialHit'));assert(r('Math.abs(marshal.x-marshal.specialNominal)<.01'));open++;
}
// A late-wave wider charge next to an obstacle cannot launch an empty warning.
r('map=0;var o=LocationGeometry.cell(0,1,1).blocks[0];marshal.x=o.x-24.5;marshal.y=o.y+o.h/2;p.x=o.x+o.w+80;p.y=marshal.y;initRecurringBoss(marshal,10);beginRecurringWarning(marshal);');
assert(r('marshal.specialTravel<1&&marshal.warn===0&&marshal.specialZones.length===0&&marshal.attack>0'));
assert(r('!LocationGeometry.blocked(map,marshal.x,marshal.y,24)'));
r('marshal.x=0;marshal.y=0;p.x=100;p.y=0;beginRecurringWarning(marshal);p.inv=0;var before=p.hp;finishRecurringSpecial(marshal);while(marshal.specialActive>0)advanceRecurringSpecial(marshal,.025)');
assert(r('marshal.specialHit&&before>p.hp'));
console.log("PASS late wave close obstacle aborts cleanly; unobstructed special still applies damage");
console.log("PASS "+blocked+" obstructed and "+open+" clear native shield charges: eight maps, three phases, locked warning and actual movement stop at terrain, no hit behind obstruction; original clear path and damage preserved");
