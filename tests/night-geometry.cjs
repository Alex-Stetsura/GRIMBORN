const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const context=vm.createContext({});vm.runInContext(fs.readFileSync(path.resolve(__dirname,"../src/location-geometry.js"),"utf8")+";globalThis.G=LocationGeometry",context);
const G=context.G;
let maxCoverage=0,routeCases=0;
for(let m=0;m<8;m++){
 for(let cx=-3;cx<=3;cx++)for(let cy=-3;cy<=3;cy++){
  const cell=G.cell(m,cx,cy),frac=cell.blocks.reduce((a,o)=>a+o.w*o.h,0)/(G.CELL**2);
  maxCoverage=Math.max(maxCoverage,frac);assert(frac<.08,"wide combat clearings");
  const x=cx*800,y=cy*800;
  // Flood fill a 20-unit grid with full-sized boss footprint, from an
  // open road intersection. Every sampled free point must be connected.
  const n=41,free=Array.from({length:n*n},(_,i)=>!G.blocked(m,x+(i%n)*20,y+Math.floor(i/n)*20,24));
  const seen=new Set([0]),queue=[0];for(let z=0;z<queue.length;z++){
   const k=queue[z],a=k%n,b=Math.floor(k/n);for(const [i,j] of [[a+1,b],[a-1,b],[a,b+1],[a,b-1]]){
    const t=j*n+i;if(i<0||j<0||i>=n||j>=n||seen.has(t)||!free[t])continue;
    if(G.firstBlock(m,x+a*20,y+b*20,(i-a)*20,(j-b)*20,24))continue;
    seen.add(t);queue.push(t);
   }
  } assert.equal(seen.size,free.filter(Boolean).length,"no trapped sectors "+[m,cx,cy]);
 }
 for(const o of G.cell(m,1,1).blocks){
  const q=G.free(m,o.x-50,o.y+o.h/2,24),t=G.free(m,o.x+o.w+50,o.y+o.h/2,24);
  // A dash cannot tunnel, even with an arbitrarily large test step.
  const d={x:q.x,y:q.y};G.move(m,d,t.x-q.x,t.y-q.y,24);assert(!G.blocked(m,d.x,d.y,24));assert(Math.hypot(d.x-t.x,d.y-t.y)>1);
  // Mob path around physical obstruction, fixed movement budget every tick.
  for(let i=0;i<2000;i++){
   const v=Math.hypot(t.x-q.x,t.y-q.y);if(v<4)break;
   const before={...q};G.steer(m,q,(t.x-q.x)/v*2,(t.y-q.y)/v*2,24);
   assert(Math.hypot(q.x-before.x,q.y-before.y)<=2.001);assert(!G.blocked(m,q.x,q.y,24));
  }
  assert(Math.hypot(t.x-q.x,t.y-q.y)<4,"boss detours around "+o.kind);routeCases++;
 }
 const crossing=G.cell(m,1,1).objects.find(o=>["bridge","cavePass","villageLane","bogCrossing","fortGate","cathedralAisle","cryptPass","abyssBridge"].includes(o.kind));
 assert(crossing&&!crossing.solid);
 const a={x:crossing.x+crossing.w/2,y:crossing.y+crossing.h/2};
 assert(!G.blocked(m,a.x,a.y,24));
 // Cross the stream in X and cavern walls/village street in Y.
 const q=m===0?{x:a.x-50,y:a.y}:{x:a.x,y:a.y-50};
 const t=m===0?{x:a.x+50,y:a.y}:{x:a.x,y:a.y+50};
 G.move(m,q,t.x-q.x,t.y-q.y,24);assert(Math.hypot(q.x-t.x,q.y-t.y)<.01,"open bridge or tunnel/street");
 for(const [x,y] of [[0,0],[-17000,0]])assert(!G.blocked(m,x,y,170),"spawn/secret arena clear");
}
const saved=JSON.stringify(G.cell(2,-7,11));for(let i=0;i<200;i++)G.cell(2,i,0);assert(G.cacheSize()<=128);assert.equal(JSON.stringify(G.cell(2,-7,11)),saved);
console.log("PASS: 392 deterministic cells, max solid coverage",(maxCoverage*100).toFixed(2)+"%, 24px boss connectivity, "+routeCases+" physical obstacle detours, swept collision, all crossings, spawn/secret safety and cache cap.");
