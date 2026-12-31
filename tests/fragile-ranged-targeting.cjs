// Maximum world-space ranges are tested in wide viewports where those exact
// horizontal targets are on camera. Mobile visible/hidden acquisition and
// near-attack parity are independently audited in visible-direct-aim.cjs.
const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),baseroot=process.argv[2]||root,hasBaseline=!!process.argv[2];
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const close=(a,b)=>Math.abs(a-b)<1e-8,results=[];
function setup(app,hero,tier,d,count,rangeUp=0){
 const r=app.run;
 r(`main();hero=${hero};level=${tier};map=0;save.damage=save.health=save.speed=0;save.gold=0;for(const k of Object.keys(save.ranger))save.ranger[k]=0;for(const tree of Object.values(save.classRanks))for(const k of Object.keys(tree))tree[k]=0;save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};start();p.x=p.y=0;p.crit=0;p.leech=0;enemies=[];clearProjectiles();var e={x:${d},y:0,type:0,big:false,hp:500,max:500,dead:false};enemies=[e];for(let i=1;i<${count};i++)getRunUpgradeOptions().find(q=>q[0]==="Мультивыстрел")[2]();for(let i=0;i<${rangeUp};i++)getRunUpgradeOptions().find(q=>q[0]==="Охотничий инстинкт")[2]();updateWeapons(.016);var cast={angles:shots.map(b=>Math.atan2(b.vy,b.vx)),speed:shots.map(b=>Math.hypot(b.vx,b.vy)),life:shots.map(b=>b.life),damage:shots.map(b=>b.damage),pierce:shots.map(b=>b.pierce),reach:shots.map(b=>b.basicReach||null)};`);
 return JSON.parse(r("JSON.stringify(cast)"));
}
function fireThrough(app,dt){app.run(`for(let i=0;i<180;i++)updatePlayerShots(${dt});`);return app.run("e.hp");}
for(const viewport of [[2560,1440],[2880,1620]]){
 const a=load(root,viewport),b=load(baseroot,viewport),r=a.run;
 for(const hero of [1,2])for(const tier of [0,1,2])for(const dt of [.016,.045])for(const d of [60,180,232])for(const count of [1,2,3,4,5,6]){
  const old=setup(b,hero,tier,d,count),now=setup(a,hero,tier,d,count),before=fireThrough(b,dt),after=fireThrough(a,dt);
  assert.equal(now.angles.length,count);assert.equal(now.speed.length,count);
  assert(now.speed.every((v,i)=>close(v,old.speed[i])));
  assert.deepEqual(now.damage,old.damage);assert.deepEqual(now.pierce,old.pierce);assert.deepEqual(now.life,old.life);
  if(d===60||count%2){assert(now.angles.every((v,i)=>close(v,(i-(count-1)/2)*.17)));assert.deepEqual(now,old);assert.equal(after,before);}
  else{if(hasBaseline)assert.equal(before,500);assert(after<500);assert(now.angles.some(v=>Math.abs(v)<1e-10));}
  results.push({viewport:viewport.join("x"),hero,tier,dt,d,count,before,after});
 }
 for(const hero of [1,2]){
  // Half-step correction alternates only when needed and does not touch RNG.
  setup(a,hero,0,180,4);const first=JSON.parse(r("JSON.stringify(cast.angles)"));
  r("clearProjectiles();p.cool=0;updateWeapons(.016);var second=shots.map(b=>Math.atan2(b.vy,b.vx));");
  const second=JSON.parse(r("JSON.stringify(second)"));
  assert(first.some(x=>Math.abs(x)<1e-10)&&second.some(x=>Math.abs(x)<1e-10));
  assert(first.every((x,i)=>close(x,-second[first.length-1-i])));
  setup(a,hero,0,180,4);assert.deepEqual(JSON.parse(r("JSON.stringify(cast.angles)")),first);
  // Actual two purchased range cards: stationary selected target at 289,
  // beyond previous 273+10 radius, now reached minimally. No change default.
  let old=setup(b,hero,0,289,1,2),now=setup(a,hero,0,289,1,2);
  if(hasBaseline)assert.equal(old.life[0],1.4);assert(close(now.life[0]*now.speed[0],280));assert.equal(now.reach[0].r2,290*290);
  if(hasBaseline)assert.equal(fireThrough(b,.045),500);assert(fireThrough(a,.045)<500);
  // Return pooled extended shot, later fireball cannot inherit cap.
  r("clearProjectiles();p.fire=1;shootNative(e,true);");
  assert(r("shots[0].kind==='fire'&&!shots[0].basicReach&&shots[0].life===1.4"));
  // A true evolved piercing fan: first centered eligible target is hit, the
  // second large collision body beyond newly purchased center reach is not.
  setup(a,hero,0,80,6,6);
  r("clearProjectiles();p.projectileSpeed=224;p.evoMulti=true;var near={x:p.range-20,y:0,type:0,big:false,hp:500,max:500,dead:false};var beyond={x:p.range+4,y:0,type:0,big:true,hp:500,max:500,dead:false};enemies=[near,beyond];p.cool=0;updateWeapons(.016);for(let i=0;i<180;i++)updatePlayerShots(.045);");
  assert(r("near.hp<500&&beyond.hp===500"));
  // No archer shot passes a real tree even with acquired range; the
  // Necromancer retains existing magic wall traversal, no change to policy.
  setup(a,hero,0,120,2,6);
  r("clearProjectiles();var tree=LocationGeometry.cell(0,1,1).blocks.find(q=>q.kind==='tree');p.x=tree.x-90;p.y=tree.y+tree.h/2;e.x=tree.x+tree.w+120;e.y=p.y;e.hp=500;enemies=[e];p.cool=0;updateWeapons(.016);var incoming=shots.length;for(let i=0;i<180;i++)updatePlayerShots(.045);");
  if(hero===2)assert(r("incoming===0&&e.hp===500"));
  else assert(r("incoming===2&&e.hp<500"));
 }
 // Exact other hero and secondary-fire signatures, including Morbius
 // multiplication order, melee/magic damage, projectile count, lifetime.
 for(let hero=0;hero<10;hero++)for(const fire of [false,true]){
  // TEST.35 deliberately extends primary reach for 3/6/7; honest-range.cjs compares their actual default and upgraded boundaries to TEST.34. Secondary fire remains compared here.
  if([1,2,3,6,7].includes(hero)&&!fire)continue;
  const signature=app=>app.run(`main();hero=${hero};map=0;level=0;save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};start();p.x=p.y=0;p.crit=0;p.multi=4;p.fire=4;p.range=390;enemies=[{x:85,y:0,type:0,big:false,hp:500,max:500,dead:false}];clearProjectiles();shootNative(enemies[0],${fire});JSON.stringify({shots:shots.map(b=>[b.kind,b.vx,b.vy,b.life,b.damage,b.pierce]),hp:enemies[0].hp})`);
  assert.equal(signature(a),signature(b));
 }
 console.log("PASS",viewport.join("x"),"near and odd fans exact, far even central ray, same projectile count/velocity/damage/pierce, deterministic alternating, minimal range, pool reset, original walls and other classes/skills");
}
console.log("PASS",results.length,(hasBaseline?"paired native shot fixtures; all 10 hero/secondary traces unchanged where out of scope":"native shot fixtures; run with exact baseline directory for paired traces"));
console.log(JSON.stringify(results.filter(v=>v.viewport==="2560x1440"&&v.tier===0&&v.dt===.045&&v.d===180)));
