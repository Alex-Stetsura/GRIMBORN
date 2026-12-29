const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const r=new Function("require","__dirname",harness+";return load;")(require,__dirname)(root).run;
r('var mkElem=(x,y)=>({x,y,type:0,hp:500,max:500,dead:false,big:false});');
const close=(a,b,m)=>assert(Math.abs(a-b)<1e-6,m+": "+a+" != "+b);
function init(kind,evo=false){
 r(`main();hero=1;level=0;map=0;start();p.x=p.y=0;p.crit=0;p.damage=30;p.range=350;p.ice=p.poison=p.dragon=0;p.${kind}=1;p.evoIce=false;p.evoPoison=false;p.evoDragon=false;`);
 if(evo)r(`p.evo${kind[0].toUpperCase()+kind.slice(1)}=true`);
 r(`enemies=[mkElem(90,0)];clearProjectiles();poisonPools=[];weaponDefinitions.get("${kind}").fire(enemies[0]);`);
 assert.equal(r("shots.length"),1,kind+" native shot");assert.equal(r("shots[0].kind"),kind);
}
for(const kind of ["ice","poison","dragon"])for(const dt of [.016,.045]){
 for(const evo of kind==="dragon"?[false]:[false,true]){
  // Target could only be reached after the native projectile's remaining lifetime.
  init(kind,evo);
  const speed=r("Math.hypot(shots[0].vx,shots[0].vy)");
  close(speed,{ice:145,poison:175,dragon:210}[kind],kind+" speed");
  r(`var q=shots[0],s=Math.hypot(q.vx,q.vy);q.life=.01;enemies[0].x=q.x+q.vx/s*(10+s*.01+.3);enemies[0].y=q.y+q.vy/s*(10+s*.01+.3);updatePlayerShots(${dt});`);
  assert.equal(r("enemies[0].hp"),500,kind+" no impact beyond life "+dt);
  assert(!r("enemies[0].frozen"));assert.equal(r("poisonPools.length"),0);
  assert.equal(r("shots.filter(b=>b.life>0).length"),0);
  // A target touched before expiry must still be hit and its signature effects kept.
  init(kind,evo);
  const damage=r("shots[0].damage");
  r(`q=shots[0];s=Math.hypot(q.vx,q.vy);q.life=.01;enemies[0].x=q.x+q.vx/s*(10+s*.008);enemies[0].y=q.y+q.vy/s*(10+s*.008);var near=mkElem(enemies[0].x-q.vy/s*19,enemies[0].y+q.vx/s*19),far=mkElem(enemies[0].x-q.vy/s*90,enemies[0].y+q.vx/s*90);enemies.push(near,far);updatePlayerShots(${dt});`);
  close(r("enemies[0].hp"),500-damage,kind+" valid impact");
  assert.equal(r("enemies[2].hp"),500);
  if(kind==="ice"){
   close(r("enemies[0].frozen"),1.1+damage*.004+.35,"freeze");
   close(r("enemies[1].hp"),evo?500-damage*.38:500,"ice splash");
   close(r("enemies[1].frozen||0"),evo?.65:0,"ice secondary freeze");
  } else if(kind==="poison"){
   assert.equal(r("poisonPools.length"),1);
   close(r("poisonPools[0].damage"),damage*(evo?.36:.28),"pool damage");
   close(r("poisonPools[0].radius"),39*(evo?1.35:1),"pool radius");
   close(r("poisonPools[0].life"),3.65+(evo?1.6:0)-dt,"pool lifetime");
   r("for(let i=0;i<30;i++)updatePlayerShots(.016)");
   close(r("enemies[0].hp"),500-damage-damage*(evo?.36:.28),"single pool tick");
   close(r("enemies[1].hp"),500-damage*(evo?.36:.28),"pool area");
   assert.equal(r("enemies[2].hp"),500);
  } else assert.equal(r("enemies[1].hp"),500);
  assert.equal(r("shots.filter(b=>b.life>0).length"),0);
 }
}
// Existing magic terrain policy: these bolts may traverse a tree, unlike physical arrows.
for(const kind of ["ice","poison","dragon"]){
 init(kind,false);
 const damage=r("shots[0].damage");
 r(`var tr=LocationGeometry.cell(0,1,1).blocks.find(q=>q.kind==="tree");q=shots[0];q.x=tr.x-12;q.y=tr.y+tr.h/2;q.vx=Math.hypot(q.vx,q.vy);q.vy=0;enemies[0].x=tr.x+tr.w+12;enemies[0].y=q.y;`);
 assert(r("LocationGeometry.firstBlock(map,q.x,q.y,enemies[0].x-q.x,0,0)"),"test tree");
 r("for(let i=0;i<60&&shots.some(b=>b.life>0);i++)updatePlayerShots(.016)");
 close(r("enemies[0].hp"),500-damage,kind+" traverses tree as previously");
}
console.log("PASS native ice/poison/dragon at 16/45ms; strict lifetime, valid impact, original freeze, splash, pools, no extra hits");
