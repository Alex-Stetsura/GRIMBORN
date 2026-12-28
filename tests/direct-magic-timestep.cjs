const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const r=new Function("require","__dirname",harness+";return load;")(require,__dirname)(root).run;
for(const tier of [0,1,2])for(const dt of [.016,.045]){
 r(`main();hero=1;level=${tier};map=0;start();p.x=p.y=0;p.crit=0;p.damage=30;p.projectileSpeed=460;p.multi=1;enemies=[{x:31.05,y:0,type:0,hp:500,max:500,dead:false,big:false}];clearProjectiles();shootNative(enemies[0]);for(let i=0;i<20;i++)updatePlayerShots(${dt});`);
 assert.equal(r("enemies[0].hp"),470,"native necromancer "+tier+"/"+dt);
 r(`main();hero=7;level=${tier};map=0;start();p.x=p.y=0;p.crit=0;p.damage=30;p.projectileSpeed=460;p.multi=1;enemies=[{x:31.05,y:0,type:0,hp:500,max:500,dead:false,big:false}];clearProjectiles();shootNative(enemies[0]);for(let i=0;i<20;i++)updatePlayerShots(${dt});`);
 assert.equal(r("enemies[0].hp"),467,"both native spell hands "+tier+"/"+dt);
}
r('main();hero=1;level=0;map=0;start();p.x=p.y=0;p.crit=0;var mk=(x,y)=>({x,y,type:0,hp:500,max:500,dead:false,big:false});');
for(const kind of ["magic","ashasArc"]){
 r(`clearProjectiles();enemies=[mk(36,0),mk(14,0),mk(60,0)];addShot({x:0,y:0,vx:460,vy:0,life:1,damage:30,pierce:2,hitTargets:[],kind:"${kind}"});for(let i=0;i<15;i++)updatePlayerShots(.045);`);
 assert.equal(r("JSON.stringify(enemies.map(e=>e.hp))"),"[470,470,500]","two ordered hits, pierce cap");
 r(`clearProjectiles();enemies=[mk(22,0)];addShot({x:0,y:0,vx:460,vy:0,life:.01,damage:30,pierce:1,hitTargets:[],kind:"${kind}"});updatePlayerShots(.045);`);
 assert.equal(r("enemies[0].hp"),500,"no hit beyond expiry");
 r(`clearProjectiles();enemies=[mk(31.05,10.01),mk(31.05,9.99)];addShot({x:0,y:0,vx:460,vy:0,life:1,damage:30,pierce:1,hitTargets:[],kind:"${kind}"});for(let i=0;i<10;i++)updatePlayerShots(.045);`);
 assert.equal(r("JSON.stringify(enemies.map(e=>e.hp))"),"[500,470]","original hit radius");
 r(`clearProjectiles();enemies=[{...mk(30,0),type:1,ghostPhase:1},mk(60,0)];addShot({x:0,y:0,vx:460,vy:0,life:1,damage:30,pierce:1,hitTargets:[],kind:"${kind}"});for(let i=0;i<10;i++)updatePlayerShots(.045);`);
 assert.equal(r("JSON.stringify(enemies.map(e=>e.hp))"),"[500,470]","phase unchanged");
 r(`clearProjectiles();var tree=LocationGeometry.cell(0,1,1).blocks.find(q=>q.kind==="tree");p.x=tree.x-50;p.y=tree.y+tree.h/2;enemies=[mk(tree.x+tree.w+50,p.y)];addShot({x:p.x,y:p.y,vx:460,vy:0,life:1,damage:30,pierce:1,hitTargets:[],kind:"${kind}"});for(let i=0;i<20;i++)updatePlayerShots(.045);`);
 assert(r('LocationGeometry.firstBlock(map,p.x,p.y,enemies[0].x-p.x,0,0)'));assert.equal(r("enemies[0].hp"),470,"magic cover policy unchanged");
}
console.log("PASS native Necromancer and twin caster at 16/45 ms, all tiers; ordered pierce, strict expiry, existing hit radius, ghost phase, unchanged magical traversal of solid cover");
