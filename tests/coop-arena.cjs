const assert=require("node:assert/strict"),A=require("../src/coop-arena.js"),C=require("../src/coop-transport.js");
const still={x:0,y:0};
let w=A.makeWorld();
assert(A.worldOk(w));assert.equal(w.host.hp,100);assert.equal(w.guest.hp,100);
// Hero cannot walk through a tomb column. Start just to its left at the same y.
w.host={...w.host,x:125,y:110};
for(let i=0;i<8;i++)w=A.stepWorld(w,{x:1,y:0},still);
assert(w.host.x<=133);assert(A.worldOk(w));
// Auto-attacks, enemy contact and team damage are computed internally, not by peers.
w=A.makeWorld();w.spawned=1;w.enemies=[{id:1,kind:0,x:320,y:202,hp:30,cool:0,hit:0}];
const before=JSON.stringify(w);let hit=A.stepWorld(w,still,still);
assert.equal(JSON.stringify(w),before,"pure immutable transition");
assert.equal(hit.killed,1);assert.equal(hit.enemies.length,0);assert(hit.host.attack>0&&hit.guest.attack>0);
w=A.makeWorld();w.spawned=1;w.host.cool=15;w.guest.cool=15;
w.enemies=[{id:1,kind:2,x:w.host.x+13,y:w.host.y,hp:58,cool:0,hit:0}];
let damaged=A.stepWorld(w,still,still);
assert.equal(damaged.host.hp,86);assert.equal(damaged.guest.hp,100);assert(damaged.enemies[0].cool>0);
// Downed ally proximity revive has exactly 75 steps; both down ends round.
w=A.makeWorld();w.host.hp=0;w.host.x=w.guest.x-20;
w.phase="rest";w.spawned=w.killed=A.WAVE_TOTALS[0];w.tick=180;w.waveTick=0;
for(let i=1;i<A.REVIVE_TICKS;i++){w=A.stepWorld(w,still,still);assert.equal(w.host.hp,0);}
w=A.stepWorld(w,still,still);assert.equal(w.host.hp,45);assert.equal(w.host.inv,60);assert(A.worldOk(w));
w=A.makeWorld();w.host.hp=0;w.guest.hp=0;w=A.stepWorld(w,still,still);assert.equal(w.phase,"lost");assert.equal(A.stepWorld(w,still,still),w);
w=A.makeWorld();w.wave=3;w.spawned=A.TOTAL;w.killed=A.TOTAL-1;w.enemies=[{id:A.TOTAL,kind:0,x:w.host.x+30,y:w.host.y,hp:1,cool:0,hit:0}];w.tick=500;
w=A.stepWorld(w,still,still);assert.equal(w.phase,"won");assert.equal(w.killed,A.TOTAL);assert(A.worldOk(w));assert.equal(A.stepWorld(w,still,still),w);
// A repeatable movement strategy completes all three waves and uses the same AI companion.
function run(){
 let state=A.makeWorld(),max=0,damage=false,rest=false;
 for(let i=0;i<A.MAX_TICKS;i++){
  const move=[{x:1,y:0},{x:0,y:1},{x:-1,y:0},{x:0,y:-1}][Math.floor(i/50)%4];
  state=A.stepWorld(state,move,A.practiceIntent(state));
  assert(A.worldOk(state));max=Math.max(max,state.enemies.length);damage||=state.host.hp<100||state.guest.hp<100;rest||=state.phase==="rest";
  if(state.phase==="won"||state.phase==="lost")break;
 }
 return {state,max,damage,rest};
}
const a=run(),b=run();assert.deepEqual(a,b);assert.equal(a.state.phase,"won");assert.equal(a.state.killed,48);assert(a.damage&&a.rest);assert(a.max<=A.MAX_ENEMIES);
const maxWorld={...A.makeWorld(),wave:2,spawned:22,killed:10,enemies:Array.from({length:12},(_,i)=>({id:i+11,kind:i%3,x:100+i*30,y:100,hp:10,cool:0,hit:0}))};
assert(A.worldOk(maxWorld));
const payload=JSON.stringify({version:C.VERSION,scene:C.SCENE,session:"0123456789abcdef0123456789abcdef",type:"snapshot",seq:1,world:maxWorld});
assert(payload.length<C.MAX_PACKET);
assert(A.worldOk(JSON.parse(payload).world));
assert(!A.worldOk({...maxWorld,enemies:maxWorld.enemies.map((e,i)=>i===1?{...e,id:11}:e)}));
assert(!A.worldOk({...maxWorld,enemies:maxWorld.enemies.map((e,i)=>i===1?{...e,hp:9999}:e)}));
console.log("Coop arena: immutable deterministic combat, columns, auto-attacks, bounded waves, damage, revive, loss/win, full 48-enemy practice victory, snapshot limits PASS; ticks="+a.state.tick);
