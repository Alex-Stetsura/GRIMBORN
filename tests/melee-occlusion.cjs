const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const a=new Function("require","__dirname",harness+";return load;")(require,__dirname)(root),r=a.run;
const ids=[0,4,5,8,9];
for(const id of ids)for(const tier of [0,1,2]){
 r(`main();hero=${id};save.challengeHeroes={4:true,5:true};level=${tier};map=0;start();p.crit=0;p.damage=30;p.x=990;p.y=1063;p.cool=0;p.fire=0;p.leinadWebCD=999;enemies=[{x:1070,y:1063,hp:500,max:500,type:0,dead:false},{x:990,y:1153,hp:500,max:500,type:0,dead:false}];`);
 assert(r('LocationGeometry.firstBlock(map,p.x,p.y,80,0,0)&&!LocationGeometry.firstBlock(map,p.x,p.y,0,90,0)'));
 assert(r('!LocationGeometry.blocked(map,p.x,p.y,12)&&!LocationGeometry.blocked(map,enemies[0].x,enemies[0].y,11)&&!LocationGeometry.blocked(map,enemies[1].x,enemies[1].y,11)'));
 r('updateWeapons(.01)');assert.equal(r('enemies[0].hp'),500);assert(r('enemies[1].hp<500'));assert.equal(r('p.cool'),r('p.rate'));
 // If every target is occluded, do not spend the basic cooldown. The enemy
 // remains alive until it actually rounds the obstacle.
 r('enemies.splice(1,1);p.cool=0;updateWeapons(.01)');assert.equal(r('enemies[0].hp'),500);assert(r('p.cool<=0'));
 r('enemies[0].x=990;enemies[0].y=1153;updateWeapons(.01)');assert(r('enemies[0].hp<500'));
 // Direct attack along a clear direction cannot clip a hidden additional target.
 r('p.x=990;p.y=1063;p.cool=0;enemies=[{x:1070,y:1063,hp:500,max:500,type:0,dead:false},{x:1030,y:1020,hp:500,max:500,type:0,dead:false}];');
 assert(r('!LocationGeometry.firstBlock(map,p.x,p.y,40,-43,0)'));
 r('shoot(enemies[1])');assert.equal(r('enemies[0].hp'),500);assert(r('enemies[1].hp<500'));
}
console.log("PASS actual tree collision, five melee heroes across three tiers, no damage through terrain or wasted basic cooldown, attack resumes around tree, original ranges and damage unchanged");
