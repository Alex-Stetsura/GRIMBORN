// GRIMBORN | One entity, one reward, two physically distinct forms.
const BonePrisoner=(()=>{
 const R=Object.freeze({type:58,threshold:.45,breakWarning:.78,speedFactor:1.35,range:128,minRange:40,warning:1.02,lead:18,dashSpeed:182,hitRadius:14,cooldown:5.8,recover:.35,shellLife:1.65});
 const shells=[];
 const valid=e=>e&&e.type===58&&!e.dead&&!e.big&&map===6&&!morbiusFight;
 const active=e=>e.prisonWarn>0||!!e.prisonDash;
 function reset(){shells.length=0;}
 // A real force can displace the body after the line is committed. Never
 // snap back to an old warning or turn that correction into a damage sweep.
 function displaced(e,q,f=0){return Math.hypot(e.x-(q.a.x+(q.b.x-q.a.x)*f),e.y-(q.a.y+(q.b.y-q.a.y)*f))>1e-4;}
 function cancel(e){e.prisonWarn=0;e.prisonPlan=e.prisonDash=null;e.nightDash=0;e.prisonCD=OrdinaryAim.retry;e.attackAnim=0;}
 function plan(e){
  if(!OrdinaryAim.reachable(e,p,R.range))return null;
  const dx=p.x-e.x,dy=p.y-e.y,n=Math.hypot(dx,dy);if(n<R.minRange)return null;
  const ux=dx/n,uy=dy/n,reach=Math.min(R.range+R.lead,n+R.lead),wall=LocationGeometry.firstBlock(map,e.x,e.y,ux*reach,uy*reach,11),len=reach*(wall?Math.max(0,wall.t-.025):1);
  if(len<n+2)return null;const end={x:e.x+ux*len,y:e.y+uy*len};
  // Require a true walking exit from the committed physical body path.
  if(![-1,1].some(k=>{const x=p.x-uy*k*43,y=p.y+ux*k*43;return !LocationGeometry.firstBlock(map,p.x,p.y,x-p.x,y-p.y,12)&&cavePointSegment(x,y,e.x,e.y,end.x,end.y)>R.hitRadius+5;}))return null;
  return {a:{x:e.x,y:e.y},b:end,length:len,targetX:p.x,targetY:p.y};
 }
 function free(e){
  e.prisonFreed=true;e.prisonBreak=0;e.prisonCD=1.35;e.prisonRecover=.25;e.speed*=R.speedFactor;e.attackAnim=.25;e.attackKind='prisoner-break';
  if(shells.length>=6)shells.shift();shells.push({x:e.x,y:e.y,at:time,end:time+R.shellLife,dir:e.flankLane||0});GameEvents.emit('enemy:attack',e);
 }
 function tick(e,dt){
  if(!valid(e)){e.prisonWarn=0;e.prisonPlan=e.prisonDash=null;return;}
  if(!e.prisonFreed){
   if(e.prisonBreak>0){if(e.frozen>0)return;e.prisonBreak=Math.max(0,e.prisonBreak-dt);if(!e.prisonBreak)free(e);return;}
   if(e.hp>0&&e.hp<=e.max*R.threshold&&!(e.frozen>0)){
    e.prisonBreak=R.breakWarning;e.attackAnim=R.breakWarning;e.attackKind='prisoner-crack-warn';GameEvents.emit('enemy:telegraph',e);
   }return;
  }
  e.prisonCD=Math.max(0,(e.prisonCD||0)-dt);e.prisonRecover=Math.max(0,(e.prisonRecover||0)-dt);
  if(e.frozen>0&&active(e))cancel(e);
 }
 function launch(e){
  const q=e.prisonPlan;e.prisonPlan=null;e.prisonWarn=0;if(!q){cancel(e);return;}
  e.prisonDash={...q,elapsed:0,hit:false};e.nightDash=q.length/R.dashSpeed;e.prisonCD=R.cooldown;e.attackAnim=e.nightDash;e.attackKind='prisoner-lunge';GameEvents.emit('enemy:attack',e);
 }
 function move(e,dt,n,vx,vy){
  if(!valid(e)){localMove(e,dt,n,vx,vy);return;}
  if(!e.prisonFreed){if(e.prisonBreak>0)return;localMove(e,dt,n,vx,vy);return;}
  const q=e.prisonDash;
  if(q){
   if(displaced(e,q,q.elapsed*R.dashSpeed/q.length)){cancel(e);e.prisonRecover=R.recover;return;}
   const old={x:e.x,y:e.y},elapsed=Math.min(q.length/R.dashSpeed,q.elapsed+dt),f=elapsed*R.dashSpeed/q.length,x=q.a.x+(q.b.x-q.a.x)*f,y=q.a.y+(q.b.y-q.a.y)*f;
   if(LocationGeometry.firstBlock(map,old.x,old.y,x-old.x,y-old.y,11)){cancel(e);e.prisonRecover=R.recover;return;}
   LocationGeometry.move(map,e,x-old.x,y-old.y,11);q.elapsed=elapsed;e.nightDash=Math.max(0,q.length/R.dashSpeed-elapsed);
   if(!q.hit&&cavePointSegment(p.x,p.y,old.x,old.y,e.x,e.y)<=R.hitRadius&&!LocationGeometry.firstBlock(map,e.x,e.y,p.x-e.x,p.y-e.y,0)){
    q.hit=true;if(p.hp>0&&p.inv<=0&&!(p.burst>0))takeDamage(e.damage*1.05,{sourceType:e.type,x:e.x,y:e.y,kind:'prisoner-lunge'});
   }
   if(f>=1-1e-8){e.prisonDash=null;e.nightDash=0;e.prisonRecover=R.recover;e.attackAnim=R.recover;}return;
  }
  if(e.prisonWarn>0){if(OrdinaryAim.tracking(e.prisonWarn)){const planNow=plan(e);if(!planNow){cancel(e);return;}e.prisonPlan=planNow;e.attackTX=p.x;e.attackTY=p.y;}
   else if(!e.prisonPlan||displaced(e,e.prisonPlan)){cancel(e);e.prisonRecover=R.recover;return;}
   e.prisonWarn=Math.max(0,e.prisonWarn-dt);if(!e.prisonWarn)launch(e);return;}
  if(e.prisonRecover>0)return;
  if(e.prisonCD<=0&&n>=R.minRange&&n<=R.range&&!enemies.some(o=>o!==e&&valid(o)&&active(o))){
   const q=plan(e);if(q){e.prisonWarn=R.warning;e.prisonPlan=q;e.attackAnim=R.warning;e.attackKind='prisoner-lunge-warn';e.attackTX=p.x;e.attackTY=p.y;GameEvents.emit('enemy:telegraph',e);return;}}
  localMove(e,dt,n,vx,vy);
 }
 function warning(e){
  if(!valid(e)||!(e.prisonWarn>0)||!e.prisonPlan)return;const q=e.prisonPlan;
  c.save();c.lineWidth=1.5;c.strokeStyle='#cbb494';c.globalAlpha=OrdinaryAim.tracking(e.prisonWarn)?.62:.92;c.setLineDash(OrdinaryAim.tracking(e.prisonWarn)?[5,4]:[]);
  c.beginPath();c.moveTo(X(q.a.x),Y(q.a.y));c.lineTo(X(q.b.x),Y(q.b.y));c.stroke();c.setLineDash([]);c.beginPath();c.ellipse(X(q.b.x),Y(q.b.y),R.hitRadius,R.hitRadius*.72,0,0,Math.PI*2);c.stroke();c.restore();
 }
 function drawShells(){
  if(map!==6||typeof BonePrisonerArt==='undefined')return;
  for(const s of shells){if(time>=s.end)continue;const x=X(s.x),y=Y(s.y);if(x<-35||x>W+35||y<-35||y>H+35)continue;const tile=BonePrisonerArt.shell();if(!tile)continue;
   c.save();c.globalAlpha=clamp((s.end-time)/.42,0,1);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(tile,x-20,y-37.5,40,40);c.restore();
  }
 }
 function sweep(){while(shells.length&&shells[0].end<=time)shells.shift();}
 GameEvents.on('enemy:death',e=>{if(e.type===58){e.prisonWarn=0;e.prisonPlan=e.prisonDash=null;e.nightDash=0;}});
 GameEvents.on('run:beforeStart',reset);GameEvents.on('guardian:arena',reset);
 return Object.freeze({R,plan,tick,move,warning,drawShells,sweep,reset,shellCount:()=>shells.length});
})();
