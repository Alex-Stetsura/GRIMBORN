// GRIMBORN | deterministic world geometry, independent of player/renderer.
// Future host can use this module with explicit mapId and coordinates.
const LocationGeometry=(()=>{
 const CELL=800, MAX_CELLS=128, cache=new Map(),routeMemo=new WeakMap();
 const spawnSafe=[{x:0,y:0,r:300},{x:-17000,y:0,r:300}];
 function hash(a,b,c){let n=Math.imul(a|0,73856093)^Math.imul(b|0,19349663)^Math.imul(c|0,83492791);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296;}
 function cell(mapId,cx,cy){
  const key=mapId+":"+cx+":"+cy;if(cache.has(key)){const q=cache.get(key);cache.delete(key);cache.set(key,q);return q;}
  const x=cx*CELL,y=cy*CELL,objects=[],blocks=[],j=Math.floor(hash(cx,cy,mapId)*32)-16;
  function add(kind,l,t,w,h,solid=true){
   const o=Object.freeze({id:key+":"+objects.length,kind,x:x+l,y:y+t,w,h,solid,map:mapId,variant:Math.floor(hash(cx,cy,objects.length+17)*4)});
   if(spawnSafe.some(q=>Math.hypot(Math.max(o.x-q.x,0,q.x-o.x-o.w),Math.max(o.y-q.y,0,q.y-o.y-o.h))<q.r))return;
   objects.push(o);if(solid)blocks.push(o);
  }
  if(mapId===0){
   // A narrow river with a real, wide wooden crossing and open ends.
   add("stream",373+j,165,54,170);
   add("bridge",373+j,335,54,130,false);
   add("stream",373+j,465,54,170);
   add("tree",213,245+j,38,34);add("tree",558,234-j,40,36);
   add("tree",248+j,544,42,38);add("tree",565,561+j,36,32);
   add("fallenLog",492,390+j,68,24);
  }else if(mapId===1){
   // Speleothem curtains make an organic corridor within an open chamber.
   // The pass is genuinely open, wide enough for a full boss footprint.
   add("caveWall",165,342+j,160,52);
   add("cavePass",325,342+j,150,52,false);
   add("caveWall",475,342+j,160,52);
   add("stalagmite",222+j,215,42,38);
   add("crystalClump",555-j,215,42,38);
   add("caveWall",570+j,500,40,120);
   add("stalagmite",260,548+j,45,42);
   add("dripPool",380,530+j,70,44,false);
   add("minersLantern",395,310+j,14,16,false);
  }else if(mapId===2){
   // Abandoned infected houses leave a generous cobbled village street.
   // All houses are solid footprints, not enterable faux doors.
   add("plagueHouse",170,318+j,130,86);
   add("villageLane",300,318+j,188,86,false);
   add("plagueHouse",488,303+j,130,101);
   add("villageWell",225+j,212,42,40);
   add("brokenCart",520,525+j,52,30);
   add("villageFence",225,555+j,118,22);
   add("bloodStain",405,504+j,50,36,false);
   add("villageCandle",390,276+j,13,14,false);
  }else if(mapId===3){
   add("bogPool",170,210+j,154,70);add("bogPool",476,210+j,154,70);add("bogCrossing",324,210+j,152,70,false);
   add("deadRoot",218,498+j,42,38);add("bogMonolith",552,480-j,44,48);add("bogReeds",380,462,72,48,false);add("bogPool",468,585,100,45);
  }else if(mapId===4){
   add("fortWall",150,300+j,168,38);add("fortGate",318,300+j,164,38,false);add("fortWall",482,300+j,168,38);
   add("fortTower",206,510+j,68,60);add("siegeDebris",532,520-j,62,38);add("fortBanner",396,266+j,20,20,false);
  }else if(mapId===5){
   add("cathedralWall",170,284+j,150,40);add("cathedralAisle",320,284+j,160,40,false);add("cathedralWall",480,284+j,150,40);
   add("cathedralPillar",235,500+j,48,48);add("cathedralPillar",537,500-j,48,48);add("brokenPew",220,616,96,24);add("cathedralCandle",390,244+j,20,20,false);
  }else if(mapId===6){
   add("cryptWall",160,280+j,160,44);add("cryptPass",320,280+j,160,44,false);add("cryptWall",480,280+j,160,44);
   add("sarcophagus",210,484+j,72,48);add("sarcophagus",520,484-j,72,48);add("burialObelisk",395,620,42,42);add("graveSeal",392,382,60,54,false);
  }else if(mapId===7){
   add("abyssRift",165,265+j,155,64);add("abyssBridge",320,265+j,160,64,false);add("abyssRift",480,265+j,155,64);
   add("abyssColumn",226,490+j,50,48);add("voidObelisk",530,480-j,48,52);add("voidRune",365,480,80,54,false);
  }
  const result=Object.freeze({objects:Object.freeze(objects),blocks:Object.freeze(blocks)});cache.set(key,result);
  if(cache.size>MAX_CELLS)cache.delete(cache.keys().next().value);return result;
 }
 function query(mapId,x1,y1,x2,y2,solid=true){
  const list=[];
  for(let cy=Math.floor(y1/CELL);cy<=Math.floor(y2/CELL);cy++)for(let cx=Math.floor(x1/CELL);cx<=Math.floor(x2/CELL);cx++){
   for(const o of (solid?cell(mapId,cx,cy).blocks:cell(mapId,cx,cy).objects))if(o.x<=x2&&o.x+o.w>=x1&&o.y<=y2&&o.y+o.h>=y1)list.push(o);
  }
  if(solid&&mapId===2&&typeof VillageSpecials!=="undefined")for(const o of VillageSpecials.coverObjects())if(o.x<=x2&&o.x+o.w>=x1&&o.y<=y2&&o.y+o.h>=y1)list.push(o);
  if(solid&&mapId===6&&typeof NecropolisShift!=="undefined")for(const o of NecropolisShift.obstacles())if(o.x<=x2&&o.x+o.w>=x1&&o.y<=y2&&o.y+o.h>=y1)list.push(o);
  if(solid&&mapId===6&&typeof CryptRecurringTurns!=="undefined")for(const o of CryptRecurringTurns.obstacles())if(o.x<=x2&&o.x+o.w>=x1&&o.y<=y2&&o.y+o.h>=y1)list.push(o);
  if(solid&&mapId===5&&typeof ChoirGate!=="undefined")for(const o of ChoirGate.obstacles())if(o.x<=x2&&o.x+o.w>=x1&&o.y<=y2&&o.y+o.h>=y1)list.push(o);
  return list;
 }
 function overlaps(o,x,y,r){return x>o.x-r&&x<o.x+o.w+r&&y>o.y-r&&y<o.y+o.h+r;}
 function blocked(mapId,x,y,r=12){const nearby=query(mapId,x-r,y-r,x+r,y+r);return nearby.some(o=>overlaps(o,x,y,r));}
 // Slab intersection with inflated box: exact continuous collision, including
 // a long dash/knockback, and deterministic corner behavior.
 function intersection(o,x,y,dx,dy,r){
  let a=0,b=1;for(const [v,d,min,max] of [[x,dx,o.x-r,o.x+o.w+r],[y,dy,o.y-r,o.y+o.h+r]]){
   if(Math.abs(d)<1e-10){if(v<=min||v>=max)return null;continue;}
   const q=(min-v)/d,t=(max-v)/d;a=Math.max(a,Math.min(q,t));b=Math.min(b,Math.max(q,t));if(a>=b)return null;
  }
  return a<1&&b>0?a:null;
 }
 function firstBlock(mapId,x,y,dx,dy,r,filter=null){
  let best=null,at=1;
  for(const o of query(mapId,Math.min(x,x+dx)-r,Math.min(y,y+dy)-r,Math.max(x,x+dx)+r,Math.max(y,y+dy)+r)){
   if(filter&&!filter(o))continue;
   const t=intersection(o,x,y,dx,dy,r);if(t!==null&&t<at){best=o;at=t;}
  }return best?{o:best,t:at}:null;
 }
 // Solid cover stops direct arrows and spears, but a river, bog and abyss
 // are ground-only obstacles; a shot can fly over these gaps.
 const airGaps=new Set(["stream","bogPool","abyssRift"]);
 const projectileCover=o=>!airGaps.has(o.kind);
 function projectileBlock(mapId,x,y,dx,dy,r=1){return firstBlock(mapId,x,y,dx,dy,r,projectileCover);}
 function free(mapId,x,y,r=12){
  if(!blocked(mapId,x,y,r))return {x,y};
  let best=null,dist=Infinity;
  for(const o of query(mapId,x-r,y-r,x+r,y+r))if(overlaps(o,x,y,r)){
   for(const q of [{x:o.x-r-1,y},{x:o.x+o.w+r+1,y},{x,y:o.y-r-1},{x,y:o.y+o.h+r+1}]){
    const d=Math.hypot(q.x-x,q.y-y);if(d<dist&&!blocked(mapId,q.x,q.y,r)){best=q;dist=d;}
   }
  }
  if(best)return best;
  // Sparse deterministic search; outer road intersections always offer space.
  for(let d=20;d<=CELL*2;d+=20)for(let i=0;i<16;i++){
   const a=i*Math.PI/8,q={x:x+Math.cos(a)*d,y:y+Math.sin(a)*d};if(!blocked(mapId,q.x,q.y,r))return q;
  }return {x:Math.round(x/CELL)*CELL,y:Math.round(y/CELL)*CELL};
 }
 function slide(mapId,x,y,dx,dy,r){
  const clear=firstBlock(mapId,x,y,dx,dy,r);if(!clear)return {x:x+dx,y:y+dy};
  const t=Math.max(0,clear.t-.0001),ax=x+dx*t,ay=y+dy*t;
  const rx=dx*(1-t),ry=dy*(1-t),hitX=firstBlock(mapId,ax,ay,rx,0,r),hitY=firstBlock(mapId,ax,ay,0,ry,r);
  // Slide along whichever unblocked axis retains the greater distance.
  const xx=rx*(hitX?Math.max(0,hitX.t-.0001):1),yy=ry*(hitY?Math.max(0,hitY.t-.0001):1);
  return Math.abs(xx)>Math.abs(yy)?{x:ax+xx,y:ay}:{x:ax,y:ay+yy};
 }
 function move(mapId,entity,dx,dy,r=12){
  if(!Number.isFinite(dx)||!Number.isFinite(dy))return;
  const xy=blocked(mapId,entity.x,entity.y,r)?free(mapId,entity.x,entity.y,r):entity;
  const p=slide(mapId,xy.x,xy.y,dx,dy,r);entity.x=p.x;entity.y=p.y;
 }
 // A tiny local visibility graph routes around the blocking rectangle via
 // its expanded corners. A complete corner sequence prevents oscillation at
 // the first corner. No per-mob global grid or pathfinding allocations on a
 // clear approach; only an obstructed movement computes routes.
 function detour(mapId,x,y,ux,uy,o,r,bias=0){
  const m=r+4,projection=Math.max(o.w,o.h)+100;
  const target=free(mapId,x+ux*projection,y+uy*projection,r);
  const corners=q=>[{x:q.x-m,y:q.y-m},{x:q.x+q.w+m,y:q.y-m},{x:q.x-m,y:q.y+q.h+m},{x:q.x+q.w+m,y:q.y+q.h+m}];
  const pts=[{x,y},...corners(o)];
  // Adjacent obstacles can overlap at boss-radius even when the scenery is
  // separate. Include those corners so the route goes around the cluster.
  for(const q of query(mapId,o.x-105,o.y-105,o.x+o.w+105,o.y+o.h+105)){
   if(q.id!==o.id&&pts.length<28)pts.push(...corners(q));
  }
  pts.push(target);
  const n=pts.length,dist=Array(n).fill(Infinity),prev=Array(n).fill(-1),visited=Array(n).fill(false);dist[0]=0;
  for(let turn=0;turn<n;turn++){
   let at=-1;for(let i=0;i<n;i++)if(!visited[i]&&(at<0||dist[i]<dist[at]))at=i;
   if(at<0||!Number.isFinite(dist[at]))break;visited[at]=true;if(at===n-1)break;
   const a=pts[at];for(let i=1;i<n;i++){if(visited[i])continue;const b=pts[i],dx=b.x-a.x,dy=b.y-a.y;if(blocked(mapId,b.x,b.y,r)||firstBlock(mapId,a.x,a.y,dx,dy,r))continue;
    const side=(b.x-x)*-uy+(b.y-y)*ux;const penalty=bias&&side*bias<0?Math.min(40,Math.abs(side)*.22):0;
    const d=dist[at]+Math.hypot(dx,dy)+penalty;if(d<dist[i]){dist[i]=d;prev[i]=at;}
   }
  }
  if(prev[n-1]>=0){const points=[];for(let j=prev[n-1];j>0;j=prev[j])points.unshift(pts[j]);if(points.length)return points;}
  // If a second obstacle masks the distant target, first go around a visible
  // side of this obstacle and replan there. Always choose two adjacent corners.
  let best=null,score=Infinity;
  for(const [a,b] of [[1,2],[2,1],[1,3],[3,1],[2,4],[4,2],[3,4],[4,3]]){
   const q=pts[a],z=pts[b];if(Math.hypot(q.x-x,q.y-y)<2)continue;
   if(firstBlock(mapId,x,y,q.x-x,q.y-y,r)||firstBlock(mapId,q.x,q.y,z.x-q.x,z.y-q.y,r))continue;
   const side=(z.x-x)*-uy+(z.y-y)*ux;const penalty=bias&&side*bias<0?Math.min(80,Math.abs(side)*.40):0;
   const cost=Math.hypot(q.x-x,q.y-y)+Math.hypot(z.x-q.x,z.y-q.y)+Math.hypot(target.x-z.x,target.y-z.y)+penalty;
   if(cost<score){score=cost;best=[q,z];}
  }
  return best;
 }
 function steer(mapId,entity,dx,dy,r=12,bias=0){
  const budget=Math.hypot(dx,dy);if(budget<1e-7)return;
  if(blocked(mapId,entity.x,entity.y,r)){const q=free(mapId,entity.x,entity.y,r);entity.x=q.x;entity.y=q.y;}
  const x=entity.x,y=entity.y,ux=dx/budget,uy=dy/budget;
  let route=routeMemo.get(entity);
  if(route&&route.map!==mapId)route=null;
  if(route&&mapId===5&&route.points.length&&typeof ChoirGate!=="undefined"&&ChoirGate.obstacles().length){const q=route.points[0],hit=firstBlock(mapId,x,y,q.x-x,q.y-y,r);if(hit?.o?.choirGate)route=null;}
  // A moving crypt can invalidate a previously legal waypoint. Discard only
  // a genuinely blocked dynamic detour, then replan via actual new corners.
  if(route&&mapId===6&&route.points.length&&((typeof NecropolisShift!=="undefined"&&NecropolisShift.obstacles().length)||(typeof CryptRecurringTurns!=="undefined"&&CryptRecurringTurns.obstacles().length))){
   const q=route.points[0],hit=firstBlock(mapId,x,y,q.x-x,q.y-y,r);
   if(hit?.o?.movingCrypt||hit?.o?.recurringLid)route=null;
  }
  // A moving target may have rounded the obstacle while a pursuer was
  // following the old route. Release a stale detour once its current line
  // is genuinely clear, rather than following an obsolete long corridor.
  if(bias&&route&&route.ux*ux+route.uy*uy<.45&&!firstBlock(mapId,x,y,ux*85,uy*85,r))route=null;
  if(route){while(route.points.length&&Math.hypot(route.points[0].x-x,route.points[0].y-y)<2.5)route.points.shift();if(!route.points.length)route=null;}
  if(!route){
   const hit=firstBlock(mapId,x,y,dx,dy,r)||firstBlock(mapId,x,y,ux*25,uy*25,r);
   if(hit){const points=detour(mapId,x,y,ux,uy,hit.o,r,bias);if(points)route={map:mapId,points,ux,uy};}
  }
  if(route){
   routeMemo.set(entity,route);const q=route.points[0],vx=q.x-x,vy=q.y-y,n=Math.hypot(vx,vy),step=Math.min(budget,n);
   if(n>0){move(mapId,entity,vx/n*step,vy/n*step,r);return;}
  }
  routeMemo.delete(entity);move(mapId,entity,dx,dy,r);
 }
 // Place an arena or interactable in permanently clear geometry, never remove
 // obstacles dynamically. Roads/cleared intersections offer a deterministic fallback.
 function clearing(mapId,x,y,r=130){
  if(!blocked(mapId,x,y,r))return {x,y};
  const q=free(mapId,x,y,r);if(!blocked(mapId,q.x,q.y,r))return q;
  return {x:Math.round(x/CELL)*CELL,y:Math.round(y/CELL)*CELL};
 }
 return Object.freeze({CELL,cell,query,blocked,move,steer,free,clearing,firstBlock,projectileBlock,cacheSize:()=>cache.size});
})();
