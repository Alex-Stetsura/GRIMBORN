"use strict";
const assert=require("node:assert/strict");const A=require("../src/coop-native-engine.js");
const ZERO=A.ZERO,d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const check=w=>assert(A.worldOk(w),JSON.stringify({tick:w.tick,map:w.map,phase:w.phase,host:w.host,guest:w.guest,enemies:w.enemies.slice(0,2)}));
assert.equal(A.HEROES.length,10);assert.equal(A.MAPS.length,2);
assert(A.moveOk(ZERO)&&A.moveOk({x:0,y:0})&&!A.moveOk({x:2,y:0})&&!A.moveOk({x:0,y:0,dash:2})&&!A.moveOk({x:0,y:0,hp:999}));
for(let map=0;map<2;map++)for(let hero=0;hero<10;hero++){
 let w=A.makeWorld(map,hero,9-hero,hero%3);check(w);
 assert.equal(w.host.max,A.HEROES[hero].hp);
 const prev=w;
 w=A.stepWorld(w,{x:1,y:0,dash:true,upgrade:-1},ZERO);check(w);assert.equal(prev.tick,0);
 assert(w.host.x>prev.host.x);assert(w.host.dash>2.9);
 for(let i=0;i<180;i++){w=A.stepWorld(w,{x:1,y:0,dash:i%40===0,upgrade:-1},{x:-1,y:0,dash:i%40===0,upgrade:-1});check(w);assert(d(w.host,w.guest)<=A.TETHER+.001);}
 assert(Math.abs(d(w.host,w.guest)-A.TETHER)<.1||w.phase==="lost");
 const x0=w.host.x,x1=w.guest.x;
 for(let i=0;i<40;i++){w=A.stepWorld(w,{x:0,y:1,dash:false,upgrade:-1},{x:0,y:1,dash:false,upgrade:-1});check(w);}
 assert(Math.abs(w.host.x-x0)<.1&&Math.abs(w.guest.x-x1)<.1);
}
// Actual original obstacle: x=0 y=0 is clear; tree in cell (0,0).
for(let map=0;map<2;map++){
 const block=A.Geometry.cell(map,0,0).blocks[0],x=block.x-20,y=block.y+block.h/2;
 let w=A.makeWorld(map,0,2,0);w.host.x=x;w.host.y=y;w.guest.x=x-32;w.guest.y=y;
 for(let i=0;i<55;i++){w=A.stepWorld(w,{x:1,y:0,dash:i===0,upgrade:-1},ZERO);check(w);assert(!A.Geometry.blocked(map,w.host.x,w.host.y,12));}
 assert(w.host.x<=block.x-11.99,JSON.stringify({map,x:w.host.x,wall:block.x}));
}
// Upgrade actually changes server stats; revival requires a nearby living mate.
let w=A.makeWorld();w.host.pending=true;w.host.pendingCount=1;w.host.hp=80;
let n=A.stepWorld(w,{x:0,y:0,dash:false,upgrade:2},ZERO);
assert.equal(n.host.max,191);assert.equal(n.host.hp,108);assert.equal(n.host.pending,false);
n.host.hp=0;n.host.x=0;n.host.y=0;n.guest.x=32;n.guest.y=0;n.nextSpawn=99999;
for(let i=0;i<76;i++)n=A.stepWorld(n,ZERO,ZERO);
assert(n.host.hp>0);
const b=A.makeWorld(1);const c=A.makeWorld(1);for(let i=0;i<180;i++){const m={x:i%70<35?1:-1,y:0,dash:i%30===0,upgrade:-1};Object.assign(b,A.stepWorld(b,m,ZERO));Object.assign(c,A.stepWorld(c,m,ZERO));}
assert.deepEqual(b,c);
console.log("PASS 10 heroes, 2 maps, 3 tiers, original geometry collisions, 300-unit tether, dash cooldown, genuine upgrade/revival, deterministic fixed step");
function intent(w,p,mate,style,i){
 let x=0,y=0,dash=false;
 if(style===0){ // passive pair: tests damage and eventual attrition
 }else if(!mate.hp&&p.hp){x=Math.sign(mate.x-p.x);y=Math.sign(mate.y-p.y);}
 else{
  const nearest=w.enemies.slice().sort((a,b)=>d(a,p)-d(b,p))[0],gem=w.gems.slice().sort((a,b)=>d(a,p)-d(b,p))[0];
  const danger=w.hazards.find(h=>h.kind!=="heal"&&h.kind!=="aim"&&d(p,h)<h.r+20&&h.warn<.55);
  const desired=A.HEROES[p.hero].range*.67;
  if(danger){x=Math.sign(p.x-danger.x)||1;y=Math.sign(p.y-danger.y)||1;dash=p.dash<=0;}
  else if(d(p,mate)>180){x=Math.abs(mate.x-p.x)>15?Math.sign(mate.x-p.x):0;y=Math.abs(mate.y-p.y)>15?Math.sign(mate.y-p.y):0;}
  else if(gem&&d(p,gem)<125&&(!nearest||d(p,nearest)>desired+20)){x=Math.abs(gem.x-p.x)>5?Math.sign(gem.x-p.x):0;y=Math.abs(gem.y-p.y)>5?Math.sign(gem.y-p.y):0;}
  else if(nearest){let range=d(p,nearest);if(range>desired+10){x=Math.abs(nearest.x-p.x)>10?Math.sign(nearest.x-p.x):0;y=Math.abs(nearest.y-p.y)>10?Math.sign(nearest.y-p.y):0;}
   else if(range<28){x=Math.sign(p.x-nearest.x);y=Math.sign(p.y-nearest.y);}}
 }
 return {x,y,dash,upgrade:p.pending?(style===0?2:(p.hp<p.max*.5?2:(p.lv%2?0:1))):-1};
}
function run(map,hero,friend,style,diff){
 const start=Date.now();let w=A.makeWorld(map,hero,friend,diff),maxJSON=0,maxEnemies=0,steps=0;
 while(!["won","lost"].includes(w.phase)){w=A.stepWorld(w,intent(w,w.host,w.guest,style,steps),intent(w,w.guest,w.host,style,steps));steps++;
 if(steps%30===0){check(w);maxJSON=Math.max(maxJSON,JSON.stringify(w).length);maxEnemies=Math.max(maxEnemies,w.enemies.length);}
 }
 check(w);return {map,hero,friend,difficulty:diff,style,result:w.phase,sec:Math.round(w.tick/30),kills:w.killed,level:w.level,hp:[Math.round(w.host.hp),Math.round(w.guest.hp)],peakEnemies:maxEnemies,peakBytes:maxJSON,msPerTick:+((Date.now()-start)/steps).toFixed(3)};
}
for(let map=0;map<2;map++){
 const results=[[0,2,1,0],[1,5,1,0],[7,4,1,0],[8,9,1,0],[0,2,0,1]].map(([h,g,s,t])=>run(map,h,g,s,t));console.log(JSON.stringify(results));
 assert(results.every(x=>x.peakBytes<40000&&x.peakEnemies<=28));
}
