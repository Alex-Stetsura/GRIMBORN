const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
function fresh(viewport=[390,844]){
 const app=load(root,viewport),r=app.run;
 r('hero=2;level=0;map=0;start();p.x=0;p.y=0;p.damage=30;p.crit=0;p.cool=1e9;p.need=1e9;spawnCD=1e9;nextBoss=1e9;enemies=[];let dragonCasts=[],dragonDamage=[];GameEvents.on("weapon:cast",e=>{if(e.kind==="dragon")dragonCasts.push(e)});GameEvents.on("analytics:damage-dealt",e=>{if(e.kind==="dragon")dragonDamage.push(e)});function mob(x,y,props={}){return {x,y,hp:5000,max:5000,type:0,dead:false,big:false,speed:0,damage:0,inv:0,hit:0,attackAnim:0,...props};}function evolve(){p.dragon=5;p.execution=3;if(!evolveRunWeapon("dragon"))throw Error("evolution refused");}');
 return r;
}
let r=fresh();
assert.equal(r('DragonCompanion.view()'),null);
for(let rank=1;rank<=5;rank++){
 r('start();p.x=p.y=0;p.damage=30;p.crit=0;enemies=[mob(75,0)];dragonCasts=[];dragonDamage=[];p.dragon='+rank);
 assert(r('DragonCompanion.fire()'));assert.equal(r('DragonCompanion.view().rank'),rank);
 assert.equal(r('shots.length'),1);assert.equal(r('shots[0].pierce'),1);
 assert.equal(r('shots[0].damage'),30*.65*(1+rank*.18));assert.equal(r('p.dragonCD'),Math.max(.8,2.8-rank*.22));assert(r('shots[0].x===DragonCompanion.view().x&&shots[0].y===DragonCompanion.view().y&&dragonCasts.length===1'));
 r('shots[0].x=75;shots[0].y=0;updatePlayerShots(0)');assert(r('enemies[0].hp<5000&&dragonDamage.length===1&&!dragonDamage[0].evolution&&shots[0].life===0'));
}
r=fresh();r('p.dragon=4;p.execution=3');assert(!r('canEvolveWeapon("dragon")'));r('p.dragon=5;p.execution=2');assert(!r('canEvolveWeapon("dragon")'));r('p.execution=3');assert(r('canEvolveWeapon("dragon")'));r('evolve()');
r('p.ritualRank=4;enemies=[mob(75,0),mob(80,0),mob(85,0),mob(90,0),mob(95,0),mob(100,0),mob(285,0),mob(78,2,{type:1,ghostPhase:1}),mob(78,3,{immortalBy:mob(0,0)})];updateWeapons(.01)');
assert(r('shots.length===0&&dragonCasts.length===1&&DragonCompanion.view().phase==="outbound"&&enemies.every(e=>e.hp===5000)'));
assert(Math.abs(r('p.dragonCD')-1.36)<1e-10);
const startX=r('DragonCompanion.view().x');
r('DragonCompanion.update(.2)');assert(r('DragonCompanion.view().x')>startX);assert(!r('DragonCompanion.fire()'));
r('DragonCompanion.update(.20)');assert(r('DragonCompanion.view().phase==="breath"&&DragonCompanion.view().attack>0&&enemies.every(e=>e.hp===5000)'));
r('DragonCompanion.update(.08)');assert.equal(r('dragonDamage.length'),5);
assert(r('dragonDamage.every(d=>d.evolution&&d.kind==="dragon")&&enemies[0].hp===5000-67.5&&enemies[1].hp===5000-22.5&&enemies.slice(5).every(e=>e.hp===5000)'));
assert.equal(r('dragonDamage.reduce((n,d)=>n+d.appliedDamage,0)'),157.5);
r('DragonCompanion.update(.5)');assert(r('DragonCompanion.view().phase==="return"&&dragonDamage.length===5&&dragonCasts.length===1'));
r('p.x=25;DragonCompanion.update(.3)');assert(r('DragonCompanion.view().phase==="orbit"&&DragonCompanion.view().x===p.x+Math.cos(time*1.8)*35'));
r('updateWeapons(.2)');assert.equal(r('dragonCasts.length'),1);
assert.equal(r('p.damage'),30);
r('start()');assert.equal(r('DragonCompanion.view()'),null);
r=fresh([844,390]);r('evolve();enemies=[mob(80,0)];DragonCompanion.fire();enemies[0].x=220;DragonCompanion.update(.6)');
assert.equal(r('enemies[0].hp'),5000);assert.equal(r('dragonDamage.length'),0);
r('main()');assert.equal(r('DragonCompanion.view()'),null);
r('start();evolve();p.cool=999;enemies=[mob(75,0)];DragonCompanion.fire();finish(false)');assert.equal(r('DragonCompanion.view()'),null);
r=fresh();r('evolve();enemies=[mob(240,0)];assertTerrain=LocationGeometry.query(0,0,0,800,800).find(o=>o.kind==="stream");p.x=assertTerrain.x-25;p.y=assertTerrain.y+20;enemies=[mob(assertTerrain.x+assertTerrain.w+25,p.y)];');
assert(!r('DragonCompanion.fire()'));r('p.x=assertTerrain.x-30;enemies.unshift(mob(p.x,p.y+5));DragonCompanion.fire();DragonCompanion.update(.6)');
assert(r('enemies[0].hp<5000&&enemies[1].hp===5000'));
r=fresh();r('evolve();enemies=[mob(80,0,{big:true})];DragonCompanion.fire();p.x=5000;DragonCompanion.update(.6)');assert(r('DragonCompanion.view().phase==="orbit"&&enemies[0].hp===5000'));
console.log("PASS native dragon ranks 1–5, same one-hit projectile and cooldown, actual one-cast timed evolution and damage budget, cap 5, ghost/immortal, terrain/target lock, no drift, desktop/mobile VM and run/finish reset");
