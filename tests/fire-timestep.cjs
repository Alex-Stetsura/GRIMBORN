const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const r=new Function("require","__dirname",harness+";return load;")(require,__dirname)(root).run;
r('var mkfire=(x,y)=>({x,y,type:0,hp:500,max:500,dead:false,big:false});');
for(const tier of [0,1,2])for(const dt of [.016,.045])for(const evolved of [false,true]){
 r(`main();hero=1;level=${tier};map=0;start();p.x=p.y=0;p.crit=0;p.damage=30;p.projectileSpeed=460;p.multi=1;p.fire=1;p.evoFire=${evolved};enemies=[mkfire(31.05,0),mkfire(31.05,20),mkfire(31.05,60)];clearProjectiles();shootNative(enemies[0],true);for(let i=0;i<20;i++)updatePlayerShots(${dt});`);
 assert.equal(r("JSON.stringify(enemies.map(e=>e.hp))"),evolved?"[446,459.5,500]":"[459.5,479.75,500]","native fire impact, splash and range "+tier+"/"+dt+"/"+evolved);
}
r('clearProjectiles();enemies=[mkfire(22,0)];addShot({x:0,y:0,vx:460,vy:0,life:.01,damage:30,pierce:1,hitTargets:[],kind:"fire",fire:true});updatePlayerShots(.045);');
assert.equal(r("enemies[0].hp"),500,"strict lifetime");
r('main();hero=1;level=0;map=0;start();p.x=p.y=0;p.crit=0;p.damage=30;p.projectileSpeed=460;p.fire=1;clearProjectiles();enemies=[mkfire(26,0),mkfire(22,0)];p.evoFire=false;p.evoMulti=false;shootNative(enemies[1],true);updatePlayerShots(.045);');
assert.equal(r("JSON.stringify(enemies.map(e=>e.hp))"),"[479.75,459.5]","nearest real target and one splash; no duplicate full hit");
r('clearProjectiles();var tree=LocationGeometry.cell(0,1,1).blocks.find(q=>q.kind==="tree");p.x=tree.x-50;p.y=tree.y+tree.h/2;enemies=[mkfire(tree.x+tree.w+50,p.y)];shootNative(enemies[0],true);for(let i=0;i<20;i++)updatePlayerShots(.045);');
assert(r('LocationGeometry.firstBlock(map,p.x,p.y,enemies[0].x-p.x,0,0)'));assert.equal(r("enemies[0].hp"),459.5,"existing magic cover policy");
console.log("PASS fireball native regular/evolved direct and splash at 16/45 ms, three difficulties, expiry, nearest hit, original magic cover");
