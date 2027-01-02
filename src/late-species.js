// Authored late-map species: bounded physical actions with independent timing.
const LateSpecies=(()=>{
 const R=Object.freeze({ambushLead:60,ambushRadius:25,ambushTravel:.48,carryLife:7,carryMaxDistance:330,gatherLife:.64,gatherCadence:.12,gatherRange:45,gatherMax:5,releaseRange:25,returnProtection:10,chainHalf:48,chainReach:9,chainLife:1.65,guardLife:3.3,guardGap:29,mirrorLife:1.9,mirrorCone:.80,reflectWarn:.52,reflectSpeed:160,reflectOffset:12,reflectRange:140,waveStart:18,waveMax:142,waveSpeed:95,waveWidth:8,waveGap:1.0,barrierRadius:15,barrierLife:5,barrierHits:2,rewindRecord:1.55,rewindSample:.12,rewindBack:.58,rewindRadius:23,crossLead:42,crossSide:34,crossPause:.16,crossRadius:13,crossSpeed:2.7,darkRadius:64,darkLife:3.7,darkExposure:.95,seekWarn:.60,seekSpeed:90,seekLife:2.6,seekTurn:1.55});
 const carrying=new Set();
 function valid(e){return !e.dead&&!e.big&&NightRules.defs[e.type]?.late&&NightRules.areaFor(e.type)===map;}
 function cancel(e){e.lateWarn=0;e.lateMark=null;e.lateTarget=null;e.attackAnim=0;e.lateCD=.9;e.lateChain=null;e.lateGuardTarget=null;e.lateGuard=0;e.lateGuardBraced=false;e.lateMirror=0;e.lateMirrorReady=false;e.lateReflect=null;e.lateWave=null;e.lateBarrierMark=null;e.lateRewind=null;e.lateCross=null;e.lateDarkMark=null;e.lateDark=null;e.lateSeekWarn=0;} 
 // The original gem objects stay in the shared array. No new resource is
 // created by collecting or dropping; held entries bypass ordinary magnet and
 // old-distance/cap pruning until the carrier resolves.
 function release(e,restore=false){const list=e.lateGems;if(!list?.length)return;
  for(const [i,q] of list.entries()){const g=q.g;delete g.lateHolder;if(g.used||!gems.includes(g))continue;
   const a=i*2.399,x=e.x+Math.cos(a)*13,y=e.y+Math.sin(a)*13;
   if(restore||LocationGeometry.blocked(map,x,y,0)){g.x=q.origin.x;g.y=q.origin.y;}else{g.x=x;g.y=y;}
   g.lateReturnUntil=time+R.returnProtection;
  }
  carrying.delete(e);e.lateGems=[];e.lateGem=null;e.lateCarry=0;e.lateGather=0;e.latePickupCD=0;e.lateCD=Math.max(e.lateCD||0,4);e.lateFX=.25;
 }
 function lootEligible(e,g,range){return g&&!g.used&&!g.lateHolder&&!(g.lateReturnUntil>time)&&g.value<14&&dist(g,p)>R.releaseRange&&dist(g,p)<R.carryMaxDistance&&dist(e,g)<=range&&!LocationGeometry.firstBlock(map,e.x,e.y,g.x-e.x,g.y-e.y,0);}
 function claim(e,g){if(!lootEligible(e,g,R.gatherRange))return false;
  e.lateGems=e.lateGems||[];if(e.lateGems.length>=R.gatherMax||carrying.size&&!carrying.has(e))return false;
  e.lateGems.push({g,origin:{x:g.x,y:g.y}});e.lateGem=e.lateGems[0].g;g.lateHolder=true;carrying.add(e);e.lateFX=.2;e.attackAnim=.2;e.attackKind='marsh-scavenge';GameEvents.emit('enemy:loot-carry',{source:e,count:e.lateGems.length,x:g.x,y:g.y});return true;
 }
 function carryPositions(e,dt){for(const [i,q] of (e.lateGems||[]).entries()){const g=q.g,a=i*2.399+time*2,x=e.x+Math.cos(a)*5,y=e.y+Math.sin(a)*5,f=Math.min(1,dt*18);g.x+=(x-g.x)*f;g.y+=(y-g.y)*f;}}
 GameEvents.on('run:beforeStart',()=>{for(const e of carrying)release(e,true);carrying.clear();});
 GameEvents.on('enemy:death',e=>release(e));
 function ambushPoint(e){
  const dx=p.x-e.x,dy=p.y-e.y,n=Math.hypot(dx,dy)||1,mx=p.dx||dx/n,my=p.dy||dy/n,ml=Math.hypot(mx,my)||1;
  const tx=p.x+mx/ml*R.ambushLead,ty=p.y+my/ml*R.ambushLead,ux=tx-e.x,uy=ty-e.y;
  if(Math.hypot(ux,uy)>215||LocationGeometry.blocked(map,tx,ty,12)||LocationGeometry.firstBlock(map,e.x,e.y,ux,uy,11))return null;
  // The prediction has a real lateral walking exit at the lock point.
  const a=Math.atan2(my,mx),len=48;
  if(![-1,1].some(k=>!LocationGeometry.firstBlock(map,p.x,p.y,-Math.sin(a)*len*k,Math.cos(a)*len*k,12)))return null;
  return {x:tx,y:ty};
 }
 function lootTarget(e,range=NightRules.defs[e.type].range){let out=null,best=range;for(const g of gems){if(!lootEligible(e,g,range))continue;const n=dist(e,g);if(n<best){out=g;best=n;}}return out;}
 function chainAim(e){
  const a=Math.atan2(p.y-e.y,p.x-e.x),lead=37,ox=p.x+Math.cos(a)*lead,oy=p.y+Math.sin(a)*lead,b=a+Math.PI/2,dx=Math.cos(b)*R.chainHalf,dy=Math.sin(b)*R.chainHalf;
  if(LocationGeometry.blocked(map,ox,oy,5)||LocationGeometry.firstBlock(map,e.x,e.y,ox-e.x,oy-e.y,0))return null;
  const ends=[-1,1].map(s=>{const x=dx*s,y=dy*s,wall=LocationGeometry.firstBlock(map,ox,oy,x,y,4),f=wall?Math.max(0,wall.t-.025):1;return {x:ox+x*f,y:oy+y*f};});
  if(dist(ends[0],ends[1])<64)return null;
  // Both ends are shown; at least one must have actual walkable space beyond it.
  if(!ends.some((q,i)=>!LocationGeometry.firstBlock(map,q.x,q.y,(i?1:-1)*dx*.6,(i?1:-1)*dy*.6,12)))return null;
  return {a:ends[0],b:ends[1],x:ox,y:oy,hit:false,life:0};
 }
 function chainContact(e){const q=e.lateChain;if(!q||q.hit||q.life<=0)return;const dx=q.b.x-q.a.x,dy=q.b.y-q.a.y,k=clamp(((p.x-q.a.x)*dx+(p.y-q.a.y)*dy)/(dx*dx+dy*dy||1),0,1),x=q.a.x+k*dx,y=q.a.y+k*dy;
  if(Math.hypot(p.x-x,p.y-y)>R.chainReach||LocationGeometry.firstBlock(map,x,y,p.x-x,p.y-y,0)||p.inv>0||p.burst>0)return;
  q.hit=true;takeDamage(e.damage*1.12*nightEnemyDamageFactor(e),{sourceType:e.type,x,y,kind:'fortress-chain'});
 }
 function guardAlly(e,o){return o&&o!==e&&!o.dead&&!o.big&&!o.encounterId&&[26,27].includes(o.type)&&dist(e,o)<=NightRules.defs[e.type].range&&!LocationGeometry.firstBlock(map,e.x,e.y,o.x-e.x,o.y-e.y,0);}
 function guardGoal(e,o){if(!guardAlly(e,o))return null;const dx=p.x-o.x,dy=p.y-o.y,n=Math.hypot(dx,dy)||1;if(n<50)return null;const x=o.x+dx/n*R.guardGap,y=o.y+dy/n*R.guardGap;if(LocationGeometry.blocked(map,x,y,11)||LocationGeometry.firstBlock(map,x,y,o.x-x,o.y-y,0))return null;return {x,y};}
 function mirrorAim(e){return Math.atan2(p.y-e.y,p.x-e.x);}
 function reflectShot(e,b){
  if(!valid(e)||e.type!==49||!e.lateMirrorReady||!(e.lateMirror>0)||e.frozen>0||dist(e,p)<38)return false;
  const n=Math.hypot(b.vx,b.vy);if(n<1||!Number.isFinite(n))return false;
  const ax=Math.cos(e.lateMirrorAngle),ay=Math.sin(e.lateMirrorAngle),vx=b.vx/n,vy=b.vy/n,dot=vx*ax+vy*ay;
  if(dot>-Math.cos(R.mirrorCone))return false;
  const rx=vx-2*dot*ax,ry=vy-2*dot*ay;
  e.lateMirrorReady=false;e.lateReflect={x:e.x,y:e.y,vx:rx,vy:ry,left:R.reflectWarn};e.attackAnim=R.reflectWarn;e.attackKind='glass-reflect';GameEvents.emit('enemy:attack',e);return true;
 }
 function fireReflection(e){const q=e.lateReflect;e.lateReflect=null;if(!q||e.dead)return;const x=e.x+q.vx*R.reflectOffset,y=e.y+q.vy*R.reflectOffset;
  if(LocationGeometry.firstBlock(map,e.x,e.y,x-e.x,y-e.y,1))return;
  addEnemyShot({x,y,vx:q.vx*R.reflectSpeed,vy:q.vy*R.reflectSpeed,life:R.reflectRange/R.reflectSpeed,damage:e.damage*.9,sourceType:49,sourceX:e.x,sourceY:e.y,sourceBig:false,kind:'ranged'});GameEvents.emit('enemy:release-sound',e);
 }
 function angleGap(a,b){return Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));}
 function waveAim(e){const a=Math.atan2(p.y-e.y,p.x-e.x),side=(e.flankLane||0)%2?1:-1;
  for(const s of [side,-side]){const angle=a+s*1.25,dx=Math.cos(angle)*62,dy=Math.sin(angle)*62;if(!LocationGeometry.blocked(map,p.x+dx,p.y+dy,12)&&!LocationGeometry.firstBlock(map,p.x,p.y,dx,dy,12))return {x:e.x,y:e.y,gap:angle,r:R.waveStart,live:false,hit:false};}return null;
 }
 function waveStep(e,dt){const q=e.lateWave,from=q.r;q.r=Math.min(R.waveMax,q.r+dt*R.waveSpeed);const dx=p.x-q.x,dy=p.y-q.y,n=Math.hypot(dx,dy),angle=Math.atan2(dy,dx);
  if(!q.hit&&n>=from-R.waveWidth&&n<=q.r+R.waveWidth&&angleGap(angle,q.gap)>R.waveGap&&!LocationGeometry.firstBlock(map,q.x,q.y,dx,dy,0)&&p.inv<=0&&p.burst<=0){q.hit=true;takeDamage(e.damage*1.10,{sourceType:50,x:q.x,y:q.y,kind:'organ-pulse'});}
  if(q.r>=R.waveMax)e.lateWave=null;
 }
 function barrierAim(e){const dx=p.x-e.x,dy=p.y-e.y,n=Math.hypot(dx,dy)||1,s=Math.min(35,n-18),x=e.x+dx/n*s,y=e.y+dy/n*s;
  if(s<15||LocationGeometry.blocked(map,x,y,R.barrierRadius)||LocationGeometry.firstBlock(map,e.x,e.y,x-e.x,y-e.y,0))return null;return {x,y};}
 function projectileBarrier(x,y,dx,dy,stop){if(map!==6)return null;let out=null,best=stop;
  for(const e of enemies){const q=e.lateBarrier;if(e.dead||e.type!==51||!q||q.life<=0)continue;const t=shotCircleT(x,y,dx,dy,q,R.barrierRadius);if(t<best){best=t;out={e,q,t};}}
  return out;
 }
 function hitBarrier(o,b,x,y,dx,dy){if(!o||o.e.dead||o.e.lateBarrier!==o.q)return false;const q=o.q;q.hits--;b.x=x+dx*o.t;b.y=y+dy*o.t;b.life=0;b.pierce=0;particle(b.x,b.y,'#baae8f',4);GameEvents.emit('enemy:bone-screen-hit',{source:o.e,x:b.x,y:b.y,remaining:q.hits});if(q.hits<=0){o.e.lateBarrier=null;particle(q.x,q.y,'#b3a68a',8);}return true;}
 function rewindLength(q){let n=0;for(let i=1;i<q.points.length;i++)n+=dist(q.points[i],q.points[i-1]);return n;}
 function rewindStep(e,q,dt){let budget=Math.min(dt,q.back)*q.speed;
  while(budget>1e-5&&q.index>=0){const target=q.points[q.index],dx=target.x-e.x,dy=target.y-e.y,n=Math.hypot(dx,dy);if(n<.01){q.index--;continue;}const step=Math.min(n,budget),ox=e.x,oy=e.y;LocationGeometry.move(map,e,dx/n*step,dy/n*step,11);budget-=step;if(Math.hypot(e.x-ox,e.y-oy)<step-.01){q.index=-1;break;}if(step>=n-.01)q.index--;}
  q.back=Math.max(0,q.back-dt);e.nightDash=q.back;
  if(!q.back||q.index<0){e.nightDash=0;e.lateRewind=null;e.lateCD=NightRules.defs[e.type].cool;e.lateFX=.28;e.attackAnim=.28;e.attackKind='sand-rewind-impact';GameEvents.emit('enemy:attack',e);
   if(dist(e,q.origin)<6&&dist(e,p)<R.rewindRadius&&!LocationGeometry.firstBlock(map,e.x,e.y,p.x-e.x,p.y-e.y,0))takeDamage(e.damage*1.12,{sourceType:52,x:e.x,y:e.y,kind:'sand-rewind'});}
 }
 function crossAim(e){if(!(e.lateMotion>.18))return null;const ux=e.lateMoveX,uy=e.lateMoveY,x=p.x+ux*R.crossLead,y=p.y+uy*R.crossLead,side=(e.flankLane||0)%2?1:-1;
  for(const s of [side,-side]){const a={x:x-uy*R.crossSide*s,y:y+ux*R.crossSide*s},b={x:x+uy*R.crossSide*s,y:y-ux*R.crossSide*s};
   if(dist(e,a)>155||LocationGeometry.blocked(map,a.x,a.y,11)||LocationGeometry.blocked(map,b.x,b.y,11)||LocationGeometry.firstBlock(map,e.x,e.y,a.x-e.x,a.y-e.y,11)||LocationGeometry.firstBlock(map,a.x,a.y,b.x-a.x,b.y-a.y,11))continue;
   if(![-1,1].some(k=>!LocationGeometry.firstBlock(map,p.x,p.y,-ux*42-uy*k*22,-uy*42+ux*k*22,12)))continue;
   return {ox:e.x,oy:e.y,points:[a,b],active:false,index:0,pause:0,hit:false};
  }return null;
 }
 function crossStep(e,q,dt){if(q.pause>0){q.pause=Math.max(0,q.pause-dt);return;}const target=q.points[q.index],dx=target.x-e.x,dy=target.y-e.y,n=Math.hypot(dx,dy),step=Math.min(n,e.speed*R.crossSpeed*dt),ox=e.x,oy=e.y;
  if(n>1e-5)LocationGeometry.move(map,e,dx/n*step,dy/n*step,11);
  if(!q.hit&&cavePointSegment(p.x,p.y,ox,oy,e.x,e.y)<=R.crossRadius&&!LocationGeometry.firstBlock(map,e.x,e.y,p.x-e.x,p.y-e.y,0)&&p.inv<=0&&p.burst<=0){q.hit=true;takeDamage(e.damage*1.10,{sourceType:53,x:e.x,y:e.y,kind:'abyss-cross-step'});}
  if(n<=step+.02||Math.hypot(e.x-ox,e.y-oy)<step-.01){if(q.index===0&&dist(e,target)<2){q.index=1;q.pause=R.crossPause;}else{e.lateCross=null;e.nightDash=0;e.lateCD=NightRules.defs[e.type].cool;e.lateFX=.27;e.attackAnim=.27;e.attackKind='cross-step-end';}}
 }
 function darkInside(q){return q&&q.life>0&&dist(p,q)<R.darkRadius&&!LocationGeometry.firstBlock(map,q.x,q.y,p.x-q.x,p.y-q.y,0);}
 function darknessAim(e){if(!OrdinaryAim.reachable(e,p,NightRules.defs[e.type].range)||LocationGeometry.blocked(map,p.x,p.y,4))return null;return {x:p.x,y:p.y};}
 function darkTick(e,dt){const q=e.lateDark;if(!q)return;q.life=Math.max(0,q.life-dt);if(!q.life){e.lateDark=null;e.lateSeekWarn=0;return;}
  const inside=darkInside(q)&&OrdinaryAim.reachable(e,p,170);
  if(q.fired)return;
  if(!inside){q.exposure=0;e.lateSeekWarn=0;return;}
  if(e.lateSeekWarn>0){e.lateSeekWarn=Math.max(0,e.lateSeekWarn-dt);if(!e.lateSeekWarn){const a=e.lateSeekAngle,dx=Math.cos(a),dy=Math.sin(a),x=e.x+dx*12,y=e.y+dy*12;if(!LocationGeometry.firstBlock(map,e.x,e.y,x-e.x,y-e.y,1)){addEnemyShot({x,y,vx:dx*R.seekSpeed,vy:dy*R.seekSpeed,life:R.seekLife,damage:e.damage*1.10,sourceType:54,sourceX:e.x,sourceY:e.y,sourceBig:false,kind:'abyss-seeker'});q.fired=true;e.attackAnim=.3;e.attackKind='light-seeker';GameEvents.emit('enemy:attack',e);}else q.exposure=0;}return;}
  q.exposure=Math.min(R.darkExposure,q.exposure+dt);
  if(q.exposure>=R.darkExposure){e.lateSeekWarn=R.seekWarn;e.lateSeekAngle=Math.atan2(p.y-e.y,p.x-e.x);e.attackAnim=R.seekWarn;e.attackKind='light-seeker-warn';GameEvents.emit('enemy:attack',e);}
 }
 function steerSeeker(b,dt){if(!(b.life>0))return;const a=Math.atan2(b.vy,b.vx),want=Math.atan2(p.y-b.y,p.x-b.x),delta=Math.atan2(Math.sin(want-a),Math.cos(want-a)),step=R.seekTurn*Math.min(dt,b.life),next=a+clamp(delta,-step,step);b.vx=Math.cos(next)*R.seekSpeed;b.vy=Math.sin(next)*R.seekSpeed;}
 function moveTo(e,dt,g,f=1){const dx=g.x-e.x,dy=g.y-e.y,n=Math.hypot(dx,dy)||1,t=Math.min(n,e.speed*dt*f);e.x+=dx/n*t;e.y+=dy/n*t;}
 function tick(e,dt){if(e.type===59){RiftCarrier.tick(e,dt);return;}if(e.type===58){BonePrisoner.tick(e,dt);return;}if(e.type===57){ChoirGate.tick(e,dt);return;}if(e.type===56){ForgePendulum.tick(e,dt);return;}if(e.type===55){SwampBrood.tick(e,dt);return;}if(!valid(e)){release(e,true);return;}
  for(const z of carrying)if(z.dead||!enemies.includes(z))release(z,true);
  e.lateCD=Math.max(0,(e.lateCD??(1.7+(e.shootCD||0)))-dt);e.lateFX=Math.max(0,(e.lateFX||0)-dt);
  if(e.type===51&&e.lateBarrier){e.lateBarrier.life=Math.max(0,e.lateBarrier.life-dt);if(!e.lateBarrier.life)e.lateBarrier=null;}
  if(e.type===52&&e.lateRewind?.stage==='record'){const q=e.lateRewind;q.record=Math.max(0,q.record-dt);q.sample-=dt;if(q.sample<=0){q.points.push({x:e.x,y:e.y});q.sample+=R.rewindSample;}
   if(!q.record){q.points.push({x:e.x,y:e.y});if(rewindLength(q)<18){e.lateRewind=null;e.lateCD=2;}else{q.stage='warn';q.warn=NightRules.defs[e.type].warn;e.attackAnim=q.warn;e.attackKind='sand-rewind-warn';GameEvents.emit('enemy:attack',e);}}}

  if(e.frozen>0){if(e.lateWarn>0||e.lateChain?.life>0||e.lateGuard>0||e.lateMirror>0||e.lateWave||e.lateReflect||e.lateBarrierMark||e.lateRewind||e.lateCross||e.lateDark||e.lateDarkMark)cancel(e);if(e.lateTravel>0||e.type===52||e.type===53){e.lateTravel=0;e.nightDash=0;e.lateMark=null;}release(e);return;}
  if(e.type===47&&e.lateChain?.life>0){e.lateChain.life=Math.max(0,e.lateChain.life-dt);if(e.lateChain.life>0)chainContact(e);else e.lateChain=null;}
  if(e.type===48&&e.lateGuard>0){e.lateGuard=Math.max(0,e.lateGuard-dt);if(!e.lateGuard||!guardGoal(e,e.lateGuardTarget)){e.lateGuard=0;e.lateGuardTarget=null;e.lateGuardBraced=false;e.lateCD=NightRules.defs[e.type].cool;}}
  if(e.type===49){e.lateMirror=Math.max(0,(e.lateMirror||0)-dt);if(e.lateMirror===0)e.lateMirrorReady=false;if(e.lateReflect){e.lateReflect.left=Math.max(0,e.lateReflect.left-dt);if(e.lateReflect.left===0)fireReflection(e);}}
  if(e.type===50&&e.lateWave?.live)waveStep(e,dt);
  if(e.type===53){const dx=p.x-(e.latePlayerX??p.x),dy=p.y-(e.latePlayerY??p.y),n=Math.hypot(dx,dy);e.latePlayerX=p.x;e.latePlayerY=p.y;
   if(n>.035){e.lateMoveX=dx/n;e.lateMoveY=dy/n;e.lateMotion=Math.min(.40,(e.lateMotion||0)+dt);}else e.lateMotion=Math.max(0,(e.lateMotion||0)-dt*2);}
  if(e.type===54&&e.lateDark)darkTick(e,dt);
  if(e.lateGems?.length){
   if(dist(e,p)>R.carryMaxDistance||dist(e,p)<R.releaseRange){release(e,dist(e,p)>R.carryMaxDistance);return;}
   carryPositions(e,dt);
   if(e.lateGather<=0){e.lateCarry=Math.max(0,e.lateCarry-dt);if(e.lateCarry<=0)release(e);}
  }
 }
 function move(e,dt,n,vx,vy){if(e.type===59){RiftCarrier.move(e,dt,n,vx,vy);return;}if(e.type===58){BonePrisoner.move(e,dt,n,vx,vy);return;}if(e.type===57){ChoirGate.move(e,dt,n,vx,vy);return;}if(e.type===56){ForgePendulum.move(e,dt,n,vx,vy);return;}if(e.type===55){SwampBrood.move(e,dt,n,vx,vy);return;}const d=NightRules.defs[e.type];if(!valid(e)){localMove(e,dt,n,vx,vy);return;}
  if(e.type===45){
   if(e.lateTravel>0){
    const q=e.lateMark,left=Math.max(0,e.lateTravel-dt),f=Math.min(1,dt/e.lateTravel),dx=(q.x-e.x)*f,dy=(q.y-e.y)*f;
    LocationGeometry.move(map,e,dx,dy,11);e.lateTravel=left;e.nightDash=left;
    if(left===0){e.lateFX=.30;e.attackAnim=.3;e.attackKind='reed-emerge';GameEvents.emit('enemy:attack',e);
     if(dist(e,q)<8&&dist(e,p)<R.ambushRadius&&!LocationGeometry.firstBlock(map,e.x,e.y,p.x-e.x,p.y-e.y,0))takeDamage(e.damage*1.12,e);
     e.lateCD=d.cool;}
    return;
   }
   if(e.lateWarn>0){if(OrdinaryAim.tracking(e.lateWarn)){const q=ambushPoint(e);if(!q){cancel(e);return;}e.lateMark=q;}
    e.lateWarn=Math.max(0,e.lateWarn-dt);
    if(e.lateWarn===0){e.lateTravel=R.ambushTravel;e.nightDash=e.lateTravel;e.attackAnim=e.lateTravel;}
    return;
   }
   if(e.lateCD<=0&&n>30&&n<d.range&&OrdinaryAim.reachable(e,p,d.range)&&!enemies.some(o=>o!==e&&!o.dead&&o.type===45&&(o.lateWarn>0||o.lateTravel>0))){const q=ambushPoint(e);if(q){e.lateMark=q;e.lateWarn=d.warn;e.attackAnim=d.warn;e.attackKind='reed-ambush';GameEvents.emit('enemy:attack',e);return;}}
   localMove(e,dt,n,vx,vy);return;
  }
  if(e.type===46){
   if(e.lateGather>0){e.lateGather=Math.max(0,e.lateGather-dt);e.latePickupCD-=dt;
    if(e.latePickupCD<=0){const g=lootTarget(e,R.gatherRange);if(g)claim(e,g);e.latePickupCD+=R.gatherCadence;}
    if(!e.lateGather||e.lateGems.length>=R.gatherMax){e.lateGather=0;e.lateCarry=R.carryLife;e.attackAnim=.24;}
    return;
   }
   if(e.lateGems?.length){e.x-=vx*e.speed*dt;e.y-=vy*e.speed*dt;return;}
   if(e.lateWarn>0){const g=e.lateTarget;if(!lootEligible(e,g,22)||carrying.size&&!carrying.has(e)){cancel(e);return;}
    e.lateWarn=Math.max(0,e.lateWarn-dt);if(e.lateWarn===0){e.lateCD=d.cool;if(claim(e,g)){e.lateGather=R.gatherLife;e.latePickupCD=R.gatherCadence;e.lateCarry=R.carryLife;GameEvents.emit('enemy:attack',e);}e.lateTarget=null;}
    return;
   }
   if(e.lateCD<=0&&!carrying.size){const g=lootTarget(e);if(g){if(dist(e,g)>12){moveTo(e,dt,g);return;}e.lateTarget=g;e.lateWarn=d.warn;e.attackAnim=d.warn;e.attackKind='marsh-scavenge-warn';GameEvents.emit('enemy:telegraph',e);return;}}
   localMove(e,dt,n,vx,vy);
  }
  if(e.type===47){
   if(e.lateWarn>0){if(OrdinaryAim.tracking(e.lateWarn)){const q=chainAim(e);if(!q){cancel(e);return;}e.lateChain=q;}
    e.lateWarn=Math.max(0,e.lateWarn-dt);if(e.lateWarn===0){e.lateChain.life=R.chainLife;e.lateCD=d.cool;e.attackAnim=R.chainLife;e.attackKind='fortress-chain';GameEvents.emit('enemy:attack',e);chainContact(e);}return;
   }
   if(e.lateChain?.life>0)return;
   if(e.lateCD<=0&&n>34&&n<d.range&&OrdinaryAim.reachable(e,p,d.range)&&!enemies.some(o=>o!==e&&!o.dead&&o.type===47&&(o.lateWarn>0||o.lateChain?.life>0))){const q=chainAim(e);if(q){e.lateChain=q;e.lateWarn=d.warn;e.attackAnim=d.warn;e.attackKind='fortress-chain-warn';GameEvents.emit('enemy:attack',e);return;}}
   localMove(e,dt,n,vx,vy);return;
  }
  if(e.type===48){
   if(e.lateGuard>0){const goal=guardGoal(e,e.lateGuardTarget);if(goal){e.lateGuardBraced=dist(e,goal)<4;if(!e.lateGuardBraced)moveTo(e,dt,goal);return;}}
   if(e.lateCD<=0&&!enemies.some(o=>o!==e&&!o.dead&&o.type===48&&o.lateGuard>0)){let ally=null,best=Infinity;for(const o of enemies){const goal=guardGoal(e,o);if(goal&&dist(e,goal)<best){ally=o;best=dist(e,goal);}}
    if(ally){e.lateGuardTarget=ally;e.lateGuard=R.guardLife;e.lateCD=d.cool;e.attackKind='pavise-guard';GameEvents.emit('enemy:attack',e);return;}}
   localMove(e,dt,n,vx,vy);
  }  if(e.type===49){
   if(e.lateWarn>0){if(OrdinaryAim.tracking(e.lateWarn)){if(!OrdinaryAim.reachable(e,p,d.range)){cancel(e);return;}e.lateMirrorAngle=mirrorAim(e);}e.lateWarn=Math.max(0,e.lateWarn-dt);
    if(!e.lateWarn){e.lateMirror=R.mirrorLife;e.lateMirrorReady=true;e.lateCD=d.cool;e.attackAnim=R.mirrorLife;e.attackKind='glass-mirror';GameEvents.emit('enemy:attack',e);}return;}
   if(e.lateMirror>0||e.lateReflect)return;
   if(e.lateCD<=0&&n>55&&n<d.range&&OrdinaryAim.reachable(e,p,d.range)&&!enemies.some(o=>o!==e&&!o.dead&&o.type===49&&(o.lateWarn>0||o.lateMirror>0))){e.lateWarn=d.warn;e.lateMirrorAngle=mirrorAim(e);e.attackAnim=d.warn;e.attackKind='glass-mirror-warn';GameEvents.emit('enemy:attack',e);return;}
   localMove(e,dt,n,vx,vy);return;
  }
  if(e.type===50){
   if(e.lateWarn>0){if(OrdinaryAim.tracking(e.lateWarn)){if(!OrdinaryAim.reachable(e,p,d.range)){cancel(e);return;}const q=waveAim(e);if(!q){cancel(e);return;}e.lateWave=q;}e.lateWarn=Math.max(0,e.lateWarn-dt);if(!e.lateWarn){e.lateWave.live=true;e.lateCD=d.cool;e.attackAnim=(R.waveMax-R.waveStart)/R.waveSpeed;e.attackKind='organ-pulse';GameEvents.emit('enemy:attack',e);}return;}
   if(e.lateWave?.live)return;
   if(e.lateCD<=0&&n>34&&n<d.range&&OrdinaryAim.reachable(e,p,d.range)&&!enemies.some(o=>o!==e&&!o.dead&&o.type===50&&(o.lateWarn>0||o.lateWave?.live))){const q=waveAim(e);if(q){e.lateWave=q;e.lateWarn=d.warn;e.attackAnim=d.warn;e.attackKind='organ-pulse-warn';GameEvents.emit('enemy:attack',e);return;}}
   localMove(e,dt,n,vx,vy);
  }
  if(e.type===51){
   if(e.lateWarn>0){if(OrdinaryAim.tracking(e.lateWarn)){if(!OrdinaryAim.reachable(e,p,d.range)){cancel(e);return;}const q=barrierAim(e);if(!q){cancel(e);return;}e.lateBarrierMark=q;}
    e.lateWarn=Math.max(0,e.lateWarn-dt);if(!e.lateWarn){e.lateBarrier={...e.lateBarrierMark,hits:R.barrierHits,life:R.barrierLife};e.lateBarrierMark=null;e.lateCD=d.cool;e.attackAnim=.4;e.attackKind='bone-screen';GameEvents.emit('enemy:attack',e);}return;}
   if(e.lateCD<=0&&!e.lateBarrier&&n>40&&n<d.range&&OrdinaryAim.reachable(e,p,d.range)&&!enemies.some(o=>o!==e&&!o.dead&&o.type===51&&(o.lateWarn>0||o.lateBarrier))){const q=barrierAim(e);if(q){e.lateBarrierMark=q;e.lateWarn=d.warn;e.attackAnim=d.warn;e.attackKind='bone-screen-warn';GameEvents.emit('enemy:attack',e);return;}}
   localMove(e,dt,n,vx,vy);return;
  }
  if(e.type===52){const q=e.lateRewind;
   if(q){if(q.stage==='record'){localMove(e,dt,n,vx,vy);return;}
    if(q.stage==='warn'){q.warn=Math.max(0,q.warn-dt);if(!q.warn){q.stage='back';q.back=R.rewindBack;q.speed=rewindLength(q)/R.rewindBack;q.index=q.points.length-2;e.nightDash=q.back;e.attackAnim=q.back;e.attackKind='sand-rewind';GameEvents.emit('enemy:release-sound',e);}return;}
    if(q.stage==='back'){rewindStep(e,q,dt);return;}}
   if(e.lateCD<=0&&n>50&&n<d.range&&OrdinaryAim.reachable(e,p,d.range)&&!enemies.some(o=>o!==e&&!o.dead&&o.type===52&&o.lateRewind)){const origin={x:e.x,y:e.y};e.lateRewind={origin,stage:'record',record:R.rewindRecord,sample:R.rewindSample,points:[origin]};e.lateCD=d.cool;e.attackKind='sand-record';GameEvents.emit('enemy:attack',e);return;}
   localMove(e,dt,n,vx,vy);return;
  }
  if(e.type===53){const q=e.lateCross;
   if(q?.active){crossStep(e,q,dt);return;}
   if(e.lateWarn>0){if(OrdinaryAim.tracking(e.lateWarn)){if(!OrdinaryAim.reachable(e,p,d.range)){cancel(e);return;}const z=crossAim(e);if(!z){cancel(e);return;}e.lateCross=z;}
    e.lateWarn=Math.max(0,e.lateWarn-dt);if(!e.lateWarn){e.lateCross.active=true;e.nightDash=1;e.attackAnim=1;e.attackKind='abyss-cross-step';GameEvents.emit('enemy:attack',e);}return;}
   if(e.lateCD<=0&&n>40&&n<d.range&&OrdinaryAim.reachable(e,p,d.range)&&!enemies.some(o=>o!==e&&!o.dead&&o.type===53&&o.lateCross)){const z=crossAim(e);if(z){e.lateCross=z;e.lateWarn=d.warn;e.attackAnim=d.warn;e.attackKind='cross-step-warn';GameEvents.emit('enemy:attack',e);return;}}
   localMove(e,dt,n,vx,vy);return;
  }
  if(e.type===54){
   if(e.lateSeekWarn>0)return;
   if(e.lateWarn>0){if(OrdinaryAim.tracking(e.lateWarn)){const q=darknessAim(e);if(!q){cancel(e);return;}e.lateDarkMark=q;}e.lateWarn=Math.max(0,e.lateWarn-dt);if(!e.lateWarn){e.lateDark={...e.lateDarkMark,life:R.darkLife,exposure:0,fired:false};e.lateDarkMark=null;e.lateCD=d.cool;e.attackAnim=.4;e.attackKind='dark-field';GameEvents.emit('enemy:attack',e);}return;}
   if(e.lateCD<=0&&!e.lateDark&&n>38&&n<d.range&&!enemies.some(o=>o!==e&&!o.dead&&o.type===54&&(o.lateWarn>0||o.lateDark))){const q=darknessAim(e);if(q){e.lateDarkMark=q;e.lateWarn=d.warn;e.attackAnim=d.warn;e.attackKind='dark-field-warn';GameEvents.emit('enemy:attack',e);return;}}
   if(e.lateDark&&!e.lateDark.fired&&darkInside(e.lateDark)){const f=n<62?-.65:n>90?.65:0;e.x+=vx*e.speed*dt*f;e.y+=vy*e.speed*dt*f;return;}
   localMove(e,dt,n,vx,vy);
  }

 }
 function drawWarning(e){if(!valid(e))return;if(e.type===59)return;if(e.type===58){BonePrisoner.warning(e);return;}if(e.type===57){ChoirGate.warning(e);return;}if(e.type===56){const x=X(e.x),y=Y(e.y);ForgePendulum.warning(e);ForgePendulum.weapon(e,x,y,true);if(x<-90||x>W+90||y<-90||y>H+65)ForgePendulum.weapon(e,x,y,false);return;}if(e.type===55){SwampBrood.draw(e);return;}
  if(e.type===45&&(e.lateWarn>0||e.lateTravel>0||e.lateFX>0)&&e.lateMark){const q=e.lateMark,x=X(q.x),y=Y(q.y);c.save();c.translate(x,y);c.scale(1,.72);c.strokeStyle='#d5cc92';c.lineWidth=2;c.fillStyle='#6f834b';c.globalAlpha=.22;c.beginPath();c.arc(0,0,R.ambushRadius,0,Math.PI*2);c.fill();c.globalAlpha=.9;if(OrdinaryAim.tracking(e.lateWarn))c.setLineDash([6,4]);c.stroke();c.setLineDash([]);for(let i=0;i<3;i++){const t=((anim*1.6+i/3)%1);c.globalAlpha=(1-t)*.65;c.beginPath();c.arc(0,0,5+t*R.ambushRadius*.8,0,Math.PI*2);c.stroke();}c.restore();}
  if(e.type===47&&e.lateChain&&(e.lateWarn>0||e.lateChain.life>0)){const q=e.lateChain,live=q.life>0,len=dist(q.a,q.b),x=X(q.a.x),y=Y(q.a.y),dx=X(q.b.x)-x,dy=Y(q.b.y)-y;c.save();c.translate(x,y);c.scale(1,.72);c.rotate(Math.atan2(q.b.y-q.a.y,q.b.x-q.a.x));c.fillStyle='#bd8a55';c.globalAlpha=live?.16:.11;c.beginPath();c.moveTo(0,R.chainReach);c.lineTo(len,R.chainReach);c.arc(len,0,R.chainReach,Math.PI/2,-Math.PI/2,true);c.lineTo(0,-R.chainReach);c.arc(0,0,R.chainReach,-Math.PI/2,Math.PI/2,true);c.closePath();c.fill();c.restore();c.save();c.strokeStyle=live?'#dfb678':'#d99151';c.globalAlpha=.88;c.lineWidth=live?4:2;if(!live&&OrdinaryAim.tracking(e.lateWarn))c.setLineDash([6,5]);c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.stroke();c.setLineDash([]);if(live){c.strokeStyle='#372822';c.lineWidth=1.2;const nn=Math.ceil(len/9);for(let i=0;i<nn;i++){c.beginPath();c.ellipse(x+dx*i/nn,y+dy*i/nn,4,2,Math.atan2(dy,dx)+(i%2?.4:-.4),0,6.283);c.stroke();}}for(const k of [q.a,q.b]){c.fillStyle='#be966a';c.fillRect(X(k.x)-2,Y(k.y)-7,4,8);}c.restore();}
  if(e.type===48&&e.lateGuardBraced){const a=Math.atan2(p.y-e.y,p.x-e.x);c.save();c.strokeStyle='#c9ad84';c.lineWidth=1.4;c.globalAlpha=.9;c.translate(X(e.x),Y(e.y));c.scale(1,.72);c.beginPath();c.arc(0,0,13,a-.72,a+.72);c.stroke();c.restore();}
  if(e.type===49&&(e.lateWarn>0||e.lateMirror>0||e.lateReflect)){const a=e.lateMirrorAngle;c.save();c.translate(X(e.x),Y(e.y));c.scale(1,.72);c.strokeStyle=e.lateMirrorReady?'#d4d8ee':'#a0a4bc';c.lineWidth=e.lateMirrorReady?3:1.5;c.globalAlpha=e.lateMirrorReady?.92:.6;if(e.lateWarn>0)c.setLineDash([3,3]);c.beginPath();c.arc(0,0,15,a-R.mirrorCone,a+R.mirrorCone);c.stroke();c.restore();
   if(e.lateReflect){const q=e.lateReflect,reach=R.reflectOffset+R.reflectRange,dx=q.vx*reach,dy=q.vy*reach,wall=LocationGeometry.projectileBlock(map,e.x,e.y,dx,dy,1),f=wall?.t??1;c.save();c.strokeStyle='#c9d5ec';c.lineWidth=1.5;c.globalAlpha=.74;c.setLineDash([6,4]);c.beginPath();c.moveTo(X(e.x),Y(e.y)-9);c.lineTo(X(e.x+dx*f),Y(e.y+dy*f)-9);c.stroke();c.restore();}}
  if(e.type===50&&e.lateWave){const q=e.lateWave,rr=q.live?q.r:R.waveMax,start=q.gap+R.waveGap,end=q.gap+Math.PI*2-R.waveGap;c.save();c.translate(X(q.x),Y(q.y));c.scale(1,.72);c.strokeStyle='#c3bedf';c.globalAlpha=q.live?.24:.28;c.lineWidth=q.live?R.waveWidth*2:2;if(!q.live)c.setLineDash([7,5]);c.beginPath();const count=38;
   // A wall at the outer limit shields only the space behind it, not the
   // earlier part of the expanding wave. On the existing warning, clip its
   // boundary at the first wall instead of deleting the entire sector.
   // Preserve the live wave and the same 38-ray/arc upper budget.
   for(let i=0;i<count;i++){const a=start+(end-start)*i/count,b=start+(end-start)*(i+1)/count,mid=(a+b)/2,wall=LocationGeometry.firstBlock(map,q.x,q.y,Math.cos(mid)*rr,Math.sin(mid)*rr,0);if(q.live&&wall)continue;const reach=wall?rr*wall.t:rr;if(wall&&reach<=R.waveStart-R.waveWidth)continue;c.moveTo(Math.cos(a)*reach,Math.sin(a)*reach);c.arc(0,0,reach,a,b);}
   c.stroke();c.globalAlpha=.78;c.lineWidth=2;c.stroke();c.setLineDash([]);
   if(!q.live){c.strokeStyle='#9293aa';c.globalAlpha=.48;c.setLineDash([5,4]);for(const a of [start,end]){const dx=Math.cos(a)*rr,dy=Math.sin(a)*rr,wall=LocationGeometry.firstBlock(map,q.x,q.y,dx,dy,0),f=wall?.t??1;c.beginPath();c.moveTo(0,0);c.lineTo(dx*f,dy*f);c.stroke();}}c.restore();}

  if(e.type===51){const q=e.lateBarrierMark||e.lateBarrier;if(q){const x=X(q.x),y=Y(q.y);c.save();c.translate(x,y);c.scale(1,.72);c.strokeStyle='#c9b797';c.lineWidth=1.4;c.globalAlpha=e.lateBarrier?.life>0?.8:.6;if(e.lateWarn>0)c.setLineDash([4,3]);c.beginPath();c.arc(0,0,R.barrierRadius,0,Math.PI*2);c.stroke();c.restore();if(e.lateBarrier&&typeof LateSpeciesArt!=="undefined")LateSpeciesArt.drawBarrier(q,x,y);}}
  if(e.type===52&&e.lateRewind){const q=e.lateRewind;c.save();c.strokeStyle='#d2bd94';c.lineWidth=1.3;c.globalAlpha=q.stage==='record'?.46:.8;c.setLineDash([3,5]);c.beginPath();c.moveTo(X(q.origin.x),Y(q.origin.y));for(const p of q.points)c.lineTo(X(p.x),Y(p.y));c.lineTo(X(e.x),Y(e.y));c.stroke();c.setLineDash([]);c.translate(X(q.origin.x),Y(q.origin.y));c.scale(1,.72);c.beginPath();c.arc(0,0,R.rewindRadius,0,6.283);c.stroke();c.beginPath();c.moveTo(-5,-6);c.lineTo(5,-6);c.lineTo(-5,6);c.lineTo(5,6);c.closePath();c.stroke();c.restore();}
  if(e.type===53&&e.lateCross){const q=e.lateCross,points=q.active?[{x:e.x,y:e.y},...q.points.slice(q.index)]:[{x:q.ox,y:q.oy},...q.points];c.save();c.translate(X(0),Y(0));c.scale(1,.72);c.strokeStyle='#c1a8e1';c.globalAlpha=.16;c.lineWidth=R.crossRadius*2;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(points[0].x,points[0].y);for(const p of points.slice(1))c.lineTo(p.x,p.y);c.stroke();c.lineWidth=2;c.globalAlpha=.78;if(e.lateWarn>0&&OrdinaryAim.tracking(e.lateWarn))c.setLineDash([6,4]);c.stroke();c.setLineDash([]);c.restore();}
  if(e.type===54&&e.lateDarkMark){const q=e.lateDarkMark;c.save();c.translate(X(q.x),Y(q.y));c.scale(1,.72);c.strokeStyle='#c7b0df';c.lineWidth=1.5;c.globalAlpha=.72;if(OrdinaryAim.tracking(e.lateWarn))c.setLineDash([6,4]);c.beginPath();c.arc(0,0,R.darkRadius,0,6.283);c.stroke();c.restore();}
  if(e.type===54&&e.lateSeekWarn>0){const a=e.lateSeekAngle,x=X(e.x),y=Y(e.y)-13;c.save();c.strokeStyle='#c5b2e3';c.globalAlpha=.86;c.lineWidth=2;c.setLineDash([4,3]);c.beginPath();c.moveTo(x,y);c.lineTo(X(e.x+Math.cos(a)*62),Y(e.y+Math.sin(a)*62)-13);c.stroke();c.setLineDash([]);c.fillStyle='#d5c7ee';c.beginPath();c.arc(x,y,3.8,0,6.283);c.fill();c.restore();}
  if(e.type===46&&(e.lateWarn>0||e.lateGems?.length)){c.save();const x=X(e.x),y=Y(e.y);c.strokeStyle='#c1c6a9';c.lineWidth=1.2;c.globalAlpha=.76;c.setLineDash([3,3]);
   for(const g of (e.lateTarget?[e.lateTarget]:(e.lateGems||[]).map(q=>q.g))){c.beginPath();c.moveTo(x,y-12);c.lineTo(X(g.x),Y(g.y));c.stroke();}
   c.restore();}
 }
 // This localized terrain-only shadow is drawn before gems, warnings, bodies,
 // UI and the hero, so the spell never conceals a real hit telegraph.
 function drawDarkFields(){if(map!==7)return;for(const e of enemies){const q=e.lateDark;if(e.dead||e.type!==54||!q||q.life<=0)continue;const x=X(q.x),y=Y(q.y),r=R.darkRadius,f=Math.min(1,q.life/.4);c.save();c.translate(x,y);c.scale(1,.72);const g=c.createRadialGradient(0,0,r*.12,0,0,r);g.addColorStop(0,'rgba(14,9,25,.38)');g.addColorStop(.7,'rgba(22,12,34,.31)');g.addColorStop(1,'rgba(36,20,47,.0)');c.globalAlpha=f;c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,6.283);c.fill();c.strokeStyle=q.exposure>0?'#ab91ce':'#745985';c.globalAlpha=.62*f;c.lineWidth=1.4;c.stroke();if(q.exposure>0&&!q.fired){c.strokeStyle='#d4b8ef';c.lineWidth=2;c.beginPath();c.arc(0,0,r,0,Math.PI*2*q.exposure/R.darkExposure);c.stroke();}c.restore();}}
 function drawCarried(e,x,y){if(e.type===56){ForgePendulum.weapon(e,x,y,false);return;}const n=e.lateGems?.length||0;if(e.type!==46||!n||e.dead)return;c.save();c.globalAlpha=.92;c.fillStyle='#252823';c.fillRect(x-14,y-43,28,12);c.strokeStyle='#7898a2';c.lineWidth=.8;c.strokeRect(x-14,y-43,28,12);c.fillStyle='#8bdde7';c.beginPath();c.moveTo(x-9,y-37);c.lineTo(x-5,y-41);c.lineTo(x-1,y-37);c.lineTo(x-5,y-33);c.closePath();c.fill();c.font='bold 9px sans-serif';c.textAlign='left';c.fillStyle='#e2e8d1';c.fillText('×'+n,x+1,y-34);c.restore();

 }
 return Object.freeze({R,move,tick,drawWarning,drawCarried,drawDarkFields,reflectShot,projectileBarrier,hitBarrier,steerSeeker,release});
})();
