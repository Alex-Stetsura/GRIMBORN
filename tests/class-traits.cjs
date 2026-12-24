const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,"..");
const code=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const {load}=new Function("require","__dirname",code+";return {load};")(require,__dirname);
const app=load(root),r=app.run;
function fresh(id,level=0){r(`save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};hero=${id};level=${level};start();time=10;enemies=[];p.inv=0;p.wardRank=0;p.rangerDodge=0;p.rangerReflect=0;p.armor=0;p.hp=p.max=200;p.crit=0;p.x=p.y=0;p.dx=1;p.dy=0;state="play"`);}
function ready(id){
 switch(id){
 case 0:case 1:r(`for(let i=0;i<${id===0?4:8};i++)ClassTraits.kill(p,{x:10,y:0},time)`);break;
 case 2:r('enemies=[{x:30,y:0}];dash();p.inv=0');break;
 case 3:r('ClassTraits.leech(p,14,time)');break;
 case 4:r('p.hp=65');break;
 case 5:break;
 case 6:r('for(let i=0;i<13;i++)ClassTraits.tick(p,time,.1,false)');break;
 case 7:r('for(let i=0;i<5;i++)GameEvents.emit("weapon:cast",{hero:7,kind:"ashasArc"})');break;
 case 8:r('GameEvents.emit("weapon:cast",{hero:8,kind:"leinadWeb"})');break;
 case 9:r('enemies=[1,2,3].map(i=>({x:i*15,y:0}))');break;
 }
}
for(let id=0;id<10;id++){
 fresh(id);ready(id);
 const easy=r('ClassTraits.mitigate(p,20,{x:35,y:0},time,0,enemies)');
 assert(easy<20&&easy>0,`trait ${id} mitigation ${easy}`);
 assert.equal(r('ClassTraits.mitigate(p,20,{x:35,y:0},time,0,enemies)'),20,`trait ${id} cooldown`);
 assert.match(r('ClassTraits.hud(p,time)'),/КД/);
 const calls=app.capture(()=>r('ClassTraits.draw(p,c,50,50,time+.2)'));
 assert.match(calls,/stroke/);
 fresh(id,2);ready(id);
 const hard=r('ClassTraits.mitigate(p,20,{x:35,y:0},time,2,enemies)');
 assert(hard>easy&&hard<20,`trait ${id} tier cap`);
 fresh(id);ready(id);
 r('p.inv=.2;takeDamage(20,{x:35,y:0});');
 assert.equal(r('p.classTrait.next'),0,`trait ${id} invulnerability`);
 const lost=r('(()=>{p.inv=0;const before=p.hp;takeDamage(20,{x:35,y:0});return before-p.hp})()');
 assert(lost>0&&r('p.classTrait.next')>10,`trait ${id} actual damage hook: ${lost}`);
 assert(!JSON.stringify([...app.storage.values()]).includes("classTrait"));
}
fresh(0);r('ClassTraits.kill(p,{x:1000,y:0},time);ClassTraits.kill(p,{x:0,y:0,big:true},time)');assert.equal(r('p.classTrait.charge'),0);
fresh(5);assert.equal(r('ClassTraits.mitigate(p,20,{x:-20,y:0},time,0,enemies)'),20);
fresh(6);r('ClassTraits.tick(p,time,1,false);ClassTraits.tick(p,time,.2,true)');assert.equal(r('p.classTrait.charge'),0);
fresh(6);r('const marked={type:0,hp:500,max:500,x:10,y:0};for(let i=0;i<4;i++)hit(marked,1,"hex");');assert.equal(r('p.classTrait.impact'),1,'repeat curse on same enemy counted once');
r('for(let i=0;i<3;i++)hit({type:0,hp:500,max:500,x:10,y:0},1,"hex")');assert(r('p.classTrait.until>time'),'mobile-friendly ritual from four real unique curse impacts');
fresh(8);ready(8);assert.equal(r('ClassTraits.mitigate(p,20,null,time+2.3,0,enemies)'),20);
fresh(0);
r('for(let i=0;i<4;i++){const e={type:0,hp:1,max:1,x:10,y:0};enemies.push(e);hit(e,100);hit(e,100)}');
assert.equal(r('p.classTrait.charge'),4,'actual kills credited once');
fresh(1);r('hit({type:1,hp:1,x:10,y:0,ghostPhase:1},100);hit({type:0,hp:1,x:10,y:0,immortalBy:{dead:false}},100)');
assert.equal(r('p.classTrait.charge'),0,'blocked or phased kills not counted');
fresh(3);r('p.hp=190;p.leech=1;p.leechBudget=100;for(let i=0;i<8;i++)hit({type:0,hp:500,max:500,x:10,y:0},1)');assert(r('p.classTrait.charge')>0&&r('p.classTrait.charge')<=.05);
r('p.hp=p.max;const storedBlood=p.classTrait.charge;hit({type:0,hp:500,max:500,x:10,y:0},100)');assert.equal(r('p.classTrait.charge'),r('storedBlood'));
fresh(5);r('p.wardRank=1;p.wardCD=0;takeDamage(40,{x:10,y:0})');assert.equal(r('p.classTrait.next'),0,'earlier ward prevented trait proc');
fresh(0);ready(0);r('window.CampaignCoop={active:true}');assert.equal(r('ClassTraits.mitigate(p,20,null,time,0,enemies)'),20);
console.log("PASS class traits 10/10: tier scaling, actual damage, cooldown, invulnerability, glyphs, constraints, no persistence, co-op inactive.");
