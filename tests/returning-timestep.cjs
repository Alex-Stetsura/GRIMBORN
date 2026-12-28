const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const r=new Function("require","__dirname",harness+";return load;")(require,__dirname)(root).run;
const close=(a,b,m)=>assert(Math.abs(a-b)<1e-6,m+": "+a+" != "+b);
r('var mkRet=(x,y)=>({x,y,type:0,hp:500,max:500,dead:false,big:false});');
function init(kind,evo=false){
 r(`main();hero=1;level=0;map=0;start();p.x=p.y=0;p.crit=0;p.damage=30;p.range=350;p.chakram=p.raven=0;p.${kind}=1;p.evoChakram=false;p.evoRaven=false;`);
 if(evo)r(`p.evo${kind[0].toUpperCase()+kind.slice(1)}=true`);
 r(`enemies=[mkRet(90,0)];clearProjectiles();weaponDefinitions.get("${kind}").fire(enemies[0]);`);
 assert.equal(r("shots[0].kind"),kind);
}
for(const kind of ["chakram","raven"])for(const dt of [.016,.045])for(const evo of [false,true]){
 for(const valid of [false,true]){
  init(kind,evo);
  const speed=kind==="chakram"?285:235;
  // Keep the first native projectile, suppress additional evolved throws solely in the fixture.
  // Chakram returns toward the player; a raven homes toward its native target.
  r(`shots=shots.slice(0,1);var q=shots[0];q.x=q.y=0;q.life=.01;p.x=100;p.y=0;enemies[0].x=10+${speed}*${valid?.008:.01}+${valid?0:.3};enemies[0].y=0;`);
  const damage=r("q.damage");
  r(`updatePlayerShots(${dt})`);
  if(valid)close(r("enemies[0].hp"),500-damage,kind+" timely hit");
  else close(r("enemies[0].hp"),500,kind+" no expired hit "+dt);
  close(r("q.x"),speed*.01,kind+" actual maximum travel "+dt);
  assert(r("q.life<=0"),"finished lifetime");
 }
}
// Returning blade retains separate per-leg hit ledger and existing cap.
init("chakram");
r("var q=shots[0];q.x=q.y=0;q.vx=225;q.vy=0;q.life=1.2;enemies[0].x=7;enemies[0].y=0;updatePlayerShots(.016);updatePlayerShots(.016);");
let damage=r("q.damage");
close(r("enemies[0].hp"),500-damage,"one outbound hit");
r("q.x=15;q.y=0;p.x=-30;p.y=0;q.life=.8;updatePlayerShots(.016);updatePlayerShots(.016);");
close(r("enemies[0].hp"),500-2*damage,"one legitimate return hit");
assert(r("q.returning&&q.hitTargets.length===1"));
init("chakram");
r("q=shots[0];q.x=q.y=0;q.vx=225;q.vy=0;q.life=1.2;enemies=[mkRet(5,0),mkRet(10,0),mkRet(15,0)];for(let i=0;i<5;i++)updatePlayerShots(.016);");
assert.equal(r("enemies.filter(e=>e.hp<500).length"),2,"rank1 existing maximum");
console.log("PASS native returning chakram and homing raven at 16/45ms, exact lifetime, valid impact and original per-leg ledger/cap");
