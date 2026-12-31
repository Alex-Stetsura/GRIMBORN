/* GRIMBORN | Run-local distant crystal field. Exact uncollected gems sleep
 * outside the old live radius and reappear at their actual positions when
 * the player returns. No currency, saved loot, automatic XP, or new drops. */
const GemField=(()=>{
 const CELL=320,PARK=900,RESTORE=680,MAX=1200,ACTIVE_MAX=350,RESTORE_BATCH=48,INTERVAL=.15;
 const buckets=new Map(),fifo=new Map();let dormantRaw=0,stored=0,storedRaw=0,restored=0,restoredRaw=0,evicted=0,evictedRaw=0,next=0;
 const index=(x,y)=>Math.floor(x/CELL)+':'+Math.floor(y/CELL);
 function reset(){buckets.clear();fifo.clear();dormantRaw=stored=storedRaw=restored=restoredRaw=evicted=evictedRaw=next=0;}
 function remove(g,key){const b=buckets.get(key);b?.delete(g);if(b&&!b.size)buckets.delete(key);if(!fifo.delete(g))return false;dormantRaw-=g.value;return true;}
 function park(g){
  if(g.used||g.lateHolder||fifo.has(g)||!Number.isFinite(g.x)||!Number.isFinite(g.y)||!Number.isFinite(g.value)||g.value<=0)return false;
  const key=index(g.x,g.y);if(!buckets.has(key))buckets.set(key,new Set());buckets.get(key).add(g);fifo.set(g,key);dormantRaw+=g.value;stored++;storedRaw+=g.value;
  while(fifo.size>MAX){const [old,k]=fifo.entries().next().value;if(remove(old,k)){evicted++;evictedRaw+=old.value;}}
  return true;
 }
 function prune(active,player,at){
  // Preserve the original live radius and exact existing carried / returned
  // crystal protections. Used crystals cannot become dormant.
  return active.filter(g=>{
   if(g.used)return false;
   if(g.lateHolder||g.lateReturnUntil>at||dist(player,g)<PARK)return true;
   park(g);return false;
  });
 }
 function restore(active,player,at){
  if(!fifo.size||active.length>=ACTIVE_MAX||at<next)return 0;
  next=at+INTERVAL;
  const px=player.x,py=player.y,r2=RESTORE*RESTORE,found=[];
  for(let ix=Math.floor((px-RESTORE)/CELL);ix<=Math.floor((px+RESTORE)/CELL);ix++)
   for(let iy=Math.floor((py-RESTORE)/CELL);iy<=Math.floor((py+RESTORE)/CELL);iy++){
    const key=ix+':'+iy,b=buckets.get(key);if(!b)continue;
    for(const g of b){const dx=g.x-px,dy=g.y-py,d2=dx*dx+dy*dy;if(d2<r2)found.push({g,key,d2});}
   }
  found.sort((a,b)=>a.d2-b.d2);
  let count=0;const limit=Math.min(RESTORE_BATCH,ACTIVE_MAX-active.length);
  for(const {g,key} of found){
   if(count>=limit)break;
   // Same object moves atomically, never a cloned/aggregated reward.
   if(!remove(g,key))continue;
   if(g.used||g.lateHolder){evicted++;evictedRaw+=g.value;continue;}
   active.push(g);count++;restored++;restoredRaw+=g.value;
  }
  return count;
 }
 function snapshot(){return {dormantCount:fifo.size,dormantRaw,buckets:buckets.size,stored,storedRaw,restored,restoredRaw,evicted,evictedRaw};}
 GameEvents.on('run:beforeStart',reset);
 return Object.freeze({reset,prune,restore,snapshot,limits:Object.freeze({park:PARK,restore:RESTORE,dormant:MAX,active:ACTIVE_MAX,interval:INTERVAL,batch:RESTORE_BATCH})});
})();
