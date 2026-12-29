const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const r=new Function("require","__dirname",harness+";return load;")(require,__dirname)(root).run;
r('var mkq=(x,y)=>({x,y,type:0,hp:500,max:500,dead:false,big:false});');
for(const tier of [0,1,2])for(const dt of [.016,.045]){
 r(`main();save.challengeHeroes={6:true};hero=6;level=${tier};map=0;start();p.x=p.y=0;p.crit=0;p.damage=30;p.projectileSpeed=460;p.multi=1;enemies=[mkq(31.05,0),mkq(31.05,20),mkq(31.05,40)];clearProjectiles();shootNative(enemies[0]);for(let i=0;i<20;i++)updatePlayerShots(${dt});`);
 assert.equal(r("JSON.stringify(enemies.map(e=>e.hp))"),"[470,489.5,500]","native witch impact and 35% splash, exact radius");
 assert.equal(r("p.classTrait.impact"),2,"two unique curse targets");
 r(`main();save.morbiusHero=true;hero=3;level=${tier};map=0;start();p.x=p.y=0;p.crit=0;p.damage=30;p.projectileSpeed=460;p.multi=1;enemies=[mkq(34.776,0)];clearProjectiles();shootNative(enemies[0]);for(let i=0;i<20;i++)updatePlayerShots(${dt});`);
 assert(Math.abs(r("enemies[0].hp")-467.6)<1e-8,"native bat "+tier+"/"+dt);
}
// Two overlapping foes in the same frame used to take both full bat hits
// even when the projectile's pierce budget was one. Nearest actual impact first.
r('main();save.morbiusHero=true;hero=3;level=0;map=0;start();p.x=p.y=0;p.crit=0;p.damage=30;p.projectileSpeed=460;p.multi=1;enemies=[mkq(27,0),mkq(22,0)];clearProjectiles();shootNative(enemies[1]);updatePlayerShots(.045)');
assert.equal(r("JSON.stringify(enemies.map(e=>e.hp))"),"[500,467.6]");assert.equal(r("shots[0].pierce"),0);
r('clearProjectiles();enemies=[mkq(27,0),mkq(22,0),mkq(50,0)];p.evoMulti=true;shootNative(enemies[1]);for(let i=0;i<10;i++)updatePlayerShots(.045)');
assert(r('enemies[0].hp<500&&enemies[1].hp<500&&enemies[2].hp===500&&shots[0].pierce===0'),"evolved two hits allowed");
for(const kind of ["bat","hex"]){
 r(`clearProjectiles();enemies=[mkq(22,0)];addShot({x:0,y:0,vx:460,vy:0,life:.01,damage:30,pierce:1,hitTargets:[],kind:"${kind}"});updatePlayerShots(.045);`);
 assert.equal(r("enemies[0].hp"),500,"strict lifetime");
 r(`clearProjectiles();var tree=LocationGeometry.cell(0,1,1).blocks.find(q=>q.kind==="tree");p.x=tree.x-50;p.y=tree.y+tree.h/2;enemies=[mkq(tree.x+tree.w+50,p.y)];addShot({x:p.x,y:p.y,vx:460,vy:0,life:1,damage:30,pierce:1,hitTargets:[],kind:"${kind}"});for(let i=0;i<20;i++)updatePlayerShots(.045);`);
 assert(r('LocationGeometry.firstBlock(map,p.x,p.y,enemies[0].x-p.x,0,0)'));assert.equal(r("enemies[0].hp"),470,"existing magic cover policy");
}
console.log("PASS actual Witch curse, splash and two distinct targets plus Morbius bat at both engine timesteps on three difficulties; one/two real pierce budgets, expiry, original terrain traversal");
