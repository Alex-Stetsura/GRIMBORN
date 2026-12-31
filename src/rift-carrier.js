// GRIMBORN | The two physical apertures relay ONE actual committed shard.
// A warning is never damage. The emitted shard uses existing swept cover,
// ward and player-body collision; no homing, no duplicate spawn or reward.
const RiftCarrier=(()=>{
 const R=Object.freeze({type:59,minRange:55,range:145,warning:1.16,cooldown:7.6,entryDistance:27,exitDistance:53,lead:11,exitTail:38,entryFlight:.20,transfer:.30,shotSpeed:168,ringSize:37,recover:.32});
 let pair=null;
 const valid=e=>e&&e.type===R.type&&!e.dead&&!e.big&&map===7&&!morbiusFight;
 const at=(o,x,y)=>({x:o.x+x,y:o.y+y});
 const visible=(q,pad=18)=>Math.abs(X(q.x)-W/2)<W/2-pad&&Y(q.y)>pad&&Y(q.y)<H-pad;
 const clear=(q,r=6)=>!LocationGeometry.blocked(map,q.x,q.y,r);
 function plan(e){
  const dx=p.x-e.x,dy=p.y-e.y,n=Math.hypot(dx,dy);if(n<R.minRange||n>R.range||!OrdinaryAim.reachable(e,p,R.range)||!visible(e,26))return null;
  const ux=dx/n,uy=dy/n,a=at(e,ux*R.entryDistance,uy*R.entryDistance);if(!clear(a,8)||!visible(a)||LocationGeometry.projectileBlock(map,e.x,e.y,a.x-e.x,a.y-e.y,1))return null;
  const side=((e.flankLane||0)%2)?1:-1;
  for(const s of [side,-side]){
   const b=at(p,-uy*R.exitDistance*s+ux*R.lead,ux*R.exitDistance*s+uy*R.lead);
   if(!clear(b,8)||!visible(b)||dist(a,b)<35)continue;
   const bx=p.x-b.x,by=p.y-b.y,len=Math.hypot(bx,by),vx=bx/len,vy=by/len,reach=len+R.exitTail,wall=LocationGeometry.projectileBlock(map,b.x,b.y,vx*reach,vy*reach,1),length=reach*(wall?Math.max(0,wall.t-.025):1);
   if(length<len+3)continue;const end=at(b,vx*length,vy*length);if(!visible(end))continue;
   if(![-1,1].some(k=>{const q=at(p,-vy*k*42,vx*k*42);return clear(q,12)&&!LocationGeometry.firstBlock(map,p.x,p.y,q.x-p.x,q.y-p.y,12)&&cavePointSegment(q.x,q.y,b.x,b.y,end.x,end.y)>19;}))continue;
   return {origin:{x:e.x,y:e.y},a,b,end,vx,vy,length,target:{x:p.x,y:p.y}};
  }return null;
 }
 function cancel(){if(!pair)return;const e=pair.owner;e.riftWarn=0;e.riftHolding=false;e.riftCD=OrdinaryAim.retry;e.attackAnim=0;pair=null;}
 function reset(){cancel();if(typeof enemyShots!=='undefined')for(const s of enemyShots)if(s.sourceType===59)s.life=0;}
 function tick(e,dt){
  if(!valid(e)){if(pair?.owner===e)cancel();return;}
  e.riftCD=Math.max(0,(e.riftCD??(2.4+(e.shootCD||0)))-dt);e.riftRecover=Math.max(0,(e.riftRecover||0)-dt);
  if(pair?.owner!==e)return;
  if(e.frozen>0){cancel();return;}
  const q=pair;if(!clear(q.a,8)||!clear(q.b,8)){cancel();return;}
  if(q.stage==='warn')return;
  if(q.stage==='close'){q.left-=dt;if(q.left<=0){e.riftHolding=false;pair=null;}return;}
  if(Math.hypot(e.x-q.origin.x,e.y-q.origin.y)>3){cancel();return;}
  if(q.stage==='entry'&&LocationGeometry.projectileBlock(map,q.origin.x,q.origin.y,q.a.x-q.origin.x,q.a.y-q.origin.y,1)){cancel();return;}
  q.left=Math.max(0,q.left-dt);
  if(q.left>1e-8)return;
  if(q.stage==='entry'){q.stage='transfer';q.left=R.transfer;return;}
  // The committed exit projectile actually starts at the marked second ring.
  // Existing swept projectile code determines the eventual hit, wall, or expiry.
  addEnemyShot({x:q.b.x,y:q.b.y,vx:q.vx*R.shotSpeed,vy:q.vy*R.shotSpeed,life:q.length/R.shotSpeed,damage:e.damage*.93,sourceType:59,sourceX:q.b.x,sourceY:q.b.y,sourceBig:false,kind:'rift-shard'});
  e.riftCD=R.cooldown;e.riftRecover=R.recover;e.attackAnim=R.recover;e.attackKind='rift-emerge';GameEvents.emit('enemy:rift-emerge',{source:e,x:q.b.x,y:q.b.y});
  q.stage='close';q.left=R.recover;
 }
 function move(e,dt,n,vx,vy){
  if(!valid(e)){localMove(e,dt,n,vx,vy);return;}
  if(pair?.owner===e){const q=pair;if(q.stage==='warn'){
    if(OrdinaryAim.tracking(q.left)){const fresh=plan(e);if(!fresh){cancel();return;}Object.assign(q,fresh);e.attackTX=q.a.x;e.attackTY=q.a.y;}
    q.left=Math.max(0,q.left-dt);e.riftWarn=q.left;
    if(!q.left){q.stage='entry';q.left=R.entryFlight;e.riftWarn=0;e.riftHolding=true;e.attackAnim=R.entryFlight+R.transfer;e.attackKind='rift-insert';GameEvents.emit('enemy:attack',e);}
   }return;}
  if(e.riftRecover>0)return;
  if(!pair&&e.riftCD<=0&&n>=R.minRange&&n<=R.range){const q=plan(e);if(q){pair={...q,owner:e,stage:'warn',left:R.warning};e.riftWarn=R.warning;e.attackAnim=R.warning;e.attackTX=q.a.x;e.attackTY=q.a.y;e.attackKind='rift-warn';GameEvents.emit('enemy:telegraph',e);return;}}
  localMove(e,dt,n,vx,vy);
 }
 function sweep(){if(pair&&(!valid(pair.owner)||!enemies.includes(pair.owner)))cancel();}
 function draw(){
  if(map!==7||!pair||typeof RiftCarrierArt==='undefined')return;const q=pair,warning=q.stage==='warn',closed=q.stage==='close';
  c.save();c.lineWidth=1.6;c.strokeStyle='#bca2d8';c.globalAlpha=closed?clamp(q.left/R.recover,0,1):warning&&OrdinaryAim.tracking(q.left)?.60:.90;
  c.setLineDash(warning&&OrdinaryAim.tracking(q.left)?[5,4]:[]);
  c.beginPath();c.moveTo(X(q.b.x),Y(q.b.y));c.lineTo(X(q.end.x),Y(q.end.y));c.stroke();c.setLineDash([]);
  const tx=X(q.end.x),ty=Y(q.end.y),theta=Math.atan2(Y(q.end.y)-Y(q.b.y),X(q.end.x)-X(q.b.x));c.beginPath();c.moveTo(tx,ty);c.lineTo(tx-Math.cos(theta-.47)*7,ty-Math.sin(theta-.47)*7);c.moveTo(tx,ty);c.lineTo(tx-Math.cos(theta+.47)*7,ty-Math.sin(theta+.47)*7);c.stroke();
  for(const [i,p] of [q.a,q.b].entries()){
   const x=X(p.x),y=Y(p.y),body=RiftCarrierArt.prop(i);c.globalAlpha=closed?clamp(q.left/R.recover,0,1):1;
   c.fillStyle='#18141d';c.beginPath();c.ellipse(x,y+3,11,4,0,0,Math.PI*2);c.fill();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(body,x-R.ringSize/2,y-R.ringSize*.78,R.ringSize,R.ringSize);
   if(!warning&&!closed){c.strokeStyle=i?'#bfa3e5':'#c3a16f';c.globalAlpha=.7;c.lineWidth=1.1;c.beginPath();c.ellipse(x,y-10,7,9,0,0,Math.PI*2);c.stroke();}
  }
  if(q.stage==='entry'){const t=1-q.left/R.entryFlight,x=q.origin.x+(q.a.x-q.origin.x)*t,y=q.origin.y+(q.a.y-q.origin.y)*t;c.globalAlpha=1;c.save();c.translate(X(x),Y(y)-10);c.rotate(Math.atan2((q.a.y-q.origin.y)*.72,q.a.x-q.origin.x));c.drawImage(RiftCarrierArt.prop(2),-12,-12,24,24);c.restore();}
  c.restore();
 }
 GameEvents.on('enemy:death',e=>{if(pair?.owner===e)cancel();});GameEvents.on('run:beforeStart',reset);GameEvents.on('guardian:arena',reset);
 return Object.freeze({R,plan,tick,move,sweep,draw,reset,active:()=>pair,holding:e=>pair?.owner===e});
})();
