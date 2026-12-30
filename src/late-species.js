// Authored late-map species: bounded physical actions with independent timing.
const LateSpecies=(()=>{
 const R=Object.freeze({ambushLead:60,ambushRadius:25,ambushTravel:.48,carryLife:7,carryMaxDistance:330,gatherLife:.64,gatherCadence:.12,gatherRange:45,gatherMax:5,releaseRange:25,returnProtection:10,chainHalf:48,chainReach:9,chainLife:1.65,guardLife:3.3,guardGap:29});
 const carrying=new Set();
 function valid(e){return !e.dead&&!e.big&&NightRules.defs[e.type]?.late&&NightRules.areaFor(e.type)===map;}
 function cancel(e){e.lateWarn=0;e.lateMark=null;e.lateTarget=null;e.attackAnim=0;e.lateCD=.9;e.lateChain=null;e.lateGuardTarget=null;e.lateGuard=0;e.lateGuardBraced=false;}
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
  q.hit=true;takeDamage(e.damage*1.12,{sourceType:e.type,x,y,kind:'fortress-chain'});
 }
 function guardAlly(e,o){return o&&o!==e&&!o.dead&&!o.big&&!o.encounterId&&[26,27].includes(o.type)&&dist(e,o)<=NightRules.defs[e.type].range&&!LocationGeometry.firstBlock(map,e.x,e.y,o.x-e.x,o.y-e.y,0);}
 function guardGoal(e,o){if(!guardAlly(e,o))return null;const dx=p.x-o.x,dy=p.y-o.y,n=Math.hypot(dx,dy)||1;if(n<50)return null;const x=o.x+dx/n*R.guardGap,y=o.y+dy/n*R.guardGap;if(LocationGeometry.blocked(map,x,y,11)||LocationGeometry.firstBlock(map,x,y,o.x-x,o.y-y,0))return null;return {x,y};}
 function moveTo(e,dt,g,f=1){const dx=g.x-e.x,dy=g.y-e.y,n=Math.hypot(dx,dy)||1,t=Math.min(n,e.speed*dt*f);e.x+=dx/n*t;e.y+=dy/n*t;}
 function tick(e,dt){if(!valid(e)){release(e,true);return;}
  for(const z of carrying)if(z.dead||!enemies.includes(z))release(z,true);
  e.lateCD=Math.max(0,(e.lateCD??(1.7+(e.shootCD||0)))-dt);e.lateFX=Math.max(0,(e.lateFX||0)-dt);
  if(e.frozen>0){if(e.lateWarn>0||e.lateChain?.life>0||e.lateGuard>0)cancel(e);if(e.lateTravel>0){e.lateTravel=0;e.nightDash=0;e.lateMark=null;}release(e);return;}
  if(e.type===47&&e.lateChain?.life>0){e.lateChain.life=Math.max(0,e.lateChain.life-dt);if(e.lateChain.life>0)chainContact(e);else e.lateChain=null;}
  if(e.type===48&&e.lateGuard>0){e.lateGuard=Math.max(0,e.lateGuard-dt);if(!e.lateGuard||!guardGoal(e,e.lateGuardTarget)){e.lateGuard=0;e.lateGuardTarget=null;e.lateGuardBraced=false;e.lateCD=NightRules.defs[e.type].cool;}}
  if(e.lateGems?.length){
   if(dist(e,p)>R.carryMaxDistance||dist(e,p)<R.releaseRange){release(e,dist(e,p)>R.carryMaxDistance);return;}
   carryPositions(e,dt);
   if(e.lateGather<=0){e.lateCarry=Math.max(0,e.lateCarry-dt);if(e.lateCarry<=0)release(e);}
  }
 }
 function move(e,dt,n,vx,vy){const d=NightRules.defs[e.type];if(!valid(e)){localMove(e,dt,n,vx,vy);return;}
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
   if(e.lateCD<=0&&!carrying.size){const g=lootTarget(e);if(g){if(dist(e,g)>12){moveTo(e,dt,g);return;}e.lateTarget=g;e.lateWarn=d.warn;e.attackAnim=d.warn;e.attackKind='marsh-scavenge-warn';return;}}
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
  }
 }
 function drawWarning(e){if(!valid(e))return;
  if(e.type===45&&(e.lateWarn>0||e.lateTravel>0||e.lateFX>0)&&e.lateMark){const q=e.lateMark,x=X(q.x),y=Y(q.y);c.save();c.translate(x,y);c.scale(1,.72);c.strokeStyle='#d5cc92';c.lineWidth=2;c.fillStyle='#6f834b';c.globalAlpha=.22;c.beginPath();c.arc(0,0,R.ambushRadius,0,Math.PI*2);c.fill();c.globalAlpha=.9;if(OrdinaryAim.tracking(e.lateWarn))c.setLineDash([6,4]);c.stroke();c.setLineDash([]);for(let i=0;i<3;i++){const t=((anim*1.6+i/3)%1);c.globalAlpha=(1-t)*.65;c.beginPath();c.arc(0,0,5+t*R.ambushRadius*.8,0,Math.PI*2);c.stroke();}c.restore();}
  if(e.type===47&&e.lateChain&&(e.lateWarn>0||e.lateChain.life>0)){const q=e.lateChain,live=q.life>0,len=dist(q.a,q.b),x=X(q.a.x),y=Y(q.a.y),dx=X(q.b.x)-x,dy=Y(q.b.y)-y;c.save();c.translate(x,y);c.scale(1,.72);c.rotate(Math.atan2(q.b.y-q.a.y,q.b.x-q.a.x));c.fillStyle='#bd8a55';c.globalAlpha=live?.16:.11;c.beginPath();c.moveTo(0,R.chainReach);c.lineTo(len,R.chainReach);c.arc(len,0,R.chainReach,Math.PI/2,-Math.PI/2,true);c.lineTo(0,-R.chainReach);c.arc(0,0,R.chainReach,-Math.PI/2,Math.PI/2,true);c.closePath();c.fill();c.restore();c.save();c.strokeStyle=live?'#dfb678':'#d99151';c.globalAlpha=.88;c.lineWidth=live?4:2;if(!live&&OrdinaryAim.tracking(e.lateWarn))c.setLineDash([6,5]);c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.stroke();c.setLineDash([]);if(live){c.strokeStyle='#372822';c.lineWidth=1.2;const nn=Math.ceil(len/9);for(let i=0;i<nn;i++){c.beginPath();c.ellipse(x+dx*i/nn,y+dy*i/nn,4,2,Math.atan2(dy,dx)+(i%2?.4:-.4),0,6.283);c.stroke();}}for(const k of [q.a,q.b]){c.fillStyle='#be966a';c.fillRect(X(k.x)-2,Y(k.y)-7,4,8);}c.restore();}
  if(e.type===48&&e.lateGuardBraced){const a=Math.atan2(p.y-e.y,p.x-e.x);c.save();c.strokeStyle='#c9ad84';c.lineWidth=1.4;c.globalAlpha=.9;c.translate(X(e.x),Y(e.y));c.scale(1,.72);c.beginPath();c.arc(0,0,13,a-.72,a+.72);c.stroke();c.restore();}
  if(e.type===46&&(e.lateWarn>0||e.lateGems?.length)){c.save();const x=X(e.x),y=Y(e.y);c.strokeStyle='#c1c6a9';c.lineWidth=1.2;c.globalAlpha=.76;c.setLineDash([3,3]);
   for(const g of (e.lateTarget?[e.lateTarget]:(e.lateGems||[]).map(q=>q.g))){c.beginPath();c.moveTo(x,y-12);c.lineTo(X(g.x),Y(g.y));c.stroke();}
   c.restore();}
 }
 function drawCarried(e,x,y){const n=e.lateGems?.length||0;if(e.type!==46||!n||e.dead)return;c.save();c.globalAlpha=.92;c.fillStyle='#252823';c.fillRect(x-14,y-43,28,12);c.strokeStyle='#7898a2';c.lineWidth=.8;c.strokeRect(x-14,y-43,28,12);c.fillStyle='#8bdde7';c.beginPath();c.moveTo(x-9,y-37);c.lineTo(x-5,y-41);c.lineTo(x-1,y-37);c.lineTo(x-5,y-33);c.closePath();c.fill();c.font='bold 9px sans-serif';c.textAlign='left';c.fillStyle='#e2e8d1';c.fillText('×'+n,x+1,y-34);c.restore();

 }
 return Object.freeze({R,move,tick,drawWarning,drawCarried,release});
})();
