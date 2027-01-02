// GRIMBORN | Mire Broodkeeper. Two physical, independently crawling attack
// bodies, not permanent summons or duplicated enemy rewards. The owner is
// an ordinary enemy; warnings track only until the existing .48s lock.
const SwampBrood=(()=>{
 const R=Object.freeze({type:55,range:145,minRange:40,warning:1.10,cooldown:8.4,speed:112,radius:12,lead:34,side:37,maxLength:220,releaseHold:.35});
 const active=e=>e.broodWarn>0||e.broodLarvae?.some(q=>!q.done);
 const valid=e=>e&&e.type===R.type&&!e.dead&&!e.big&&map===3&&!morbiusFight;
 const point=(x,y)=>({x,y});
 function cancel(e){e.broodWarn=0;e.broodPlan=null;e.broodCD=OrdinaryAim.retry;e.attackAnim=0;}
 function segment(a,b){
  const dx=b.x-a.x,dy=b.y-a.y,n=Math.hypot(dx,dy);if(n<32||LocationGeometry.blocked(map,a.x,a.y,6))return null;
  const f=Math.min(1,R.maxLength/n),wall=LocationGeometry.firstBlock(map,a.x,a.y,dx*f,dy*f,6),k=f*(wall?Math.max(0,wall.t-.025):1),x=a.x+dx*k,y=a.y+dy*k,len=Math.hypot(x-a.x,y-a.y);
  return len>=32?{a,b:point(x,y),length:len}:null;
 }
 function plan(e){
  if(!OrdinaryAim.reachable(e,p,R.range)||dist(e,p)<R.minRange)return null;
  const dx=p.x-e.x,dy=p.y-e.y,n=Math.hypot(dx,dy)||1,ux=dx/n,uy=dy/n,sx=-uy,sy=ux,side=(e.flankLane||0)%2?1:-1;
  const a=point(e.x+sx*12,e.y+sy*12),b=point(e.x-sx*12,e.y-sy*12);
  // One crawler crosses the current position; the other intercepts a
  // lateral continuation. Both use the same fixed paths as their warning.
  const paths=[segment(a,point(p.x+ux*R.lead,p.y+uy*R.lead)),segment(b,point(p.x+ux*R.lead+sx*R.side*side,p.y+uy*R.lead+sy*R.side*side))];
  if(paths.some(q=>!q))return null;
  // At least one real walkable exit away from BOTH committed crawler routes.
  // This is a conservative spatial test, not a homing/inescapable attack.
  const escapes=[-1,1].some(k=>{
   const x=p.x+sx*k*40,y=p.y+sy*k*40;if(LocationGeometry.firstBlock(map,p.x,p.y,x-p.x,y-p.y,12))return false;
   return paths.every(q=>cavePointSegment(x,y,q.a.x,q.a.y,q.b.x,q.b.y)>R.radius+5);
  });
  return escapes?{paths}:null;
 }
 function launch(e){
  const q=e.broodPlan;e.broodPlan=null;e.broodWarn=0;if(!q){cancel(e);return false;}
  e.broodLarvae=q.paths.map(v=>({...v,x:v.a.x,y:v.a.y,elapsed:0,done:false,hit:false,dir:Math.abs(v.b.x-v.a.x)>Math.abs(v.b.y-v.a.y)?(v.b.x>=v.a.x?1:3):(v.b.y>=v.a.y?0:2)}));
  e.broodHold=R.releaseHold;e.broodCD=R.cooldown;e.attackAnim=R.releaseHold;e.attackKind='mire-brood-release';GameEvents.emit('enemy:attack',e);return true;
 }
 function tick(e,dt){
  if(!valid(e)){e.broodWarn=0;e.broodPlan=null;e.broodLarvae=null;return;}
  e.broodCD=Math.max(0,(e.broodCD??(2.4+(e.shootCD||0)))-dt);e.broodHold=Math.max(0,(e.broodHold||0)-dt);
  if(e.frozen>0&&e.broodWarn>0)cancel(e);
  const larvae=e.broodLarvae;if(!larvae)return;
  for(const q of larvae){if(q.done)continue;const old=point(q.x,q.y),elapsed=Math.min(q.length/R.speed,q.elapsed+dt),f=elapsed*R.speed/q.length;
   const next=point(q.a.x+(q.b.x-q.a.x)*f,q.a.y+(q.b.y-q.a.y)*f),wall=LocationGeometry.firstBlock(map,old.x,old.y,next.x-old.x,next.y-old.y,6);
   if(wall){q.done=true;continue;}q.elapsed=elapsed;q.x=next.x;q.y=next.y;
   if(cavePointSegment(p.x,p.y,old.x,old.y,next.x,next.y)<=R.radius&&!LocationGeometry.firstBlock(map,q.x,q.y,p.x-q.x,p.y-q.y,0)){
    q.hit=true;q.done=true;if(p.hp>0&&p.inv<=0&&!(p.burst>0))takeDamage(e.damage*.95,{sourceType:e.type,x:q.x,y:q.y,kind:'mire-brood'});
   }else if(f>=1-1e-8)q.done=true;
  }
  if(larvae.every(q=>q.done))e.broodLarvae=null;
 }
 function move(e,dt,n,vx,vy){
  if(!valid(e)){localMove(e,dt,n,vx,vy);return;}
  if(e.broodWarn>0){if(OrdinaryAim.tracking(e.broodWarn)){const q=plan(e);if(!q){cancel(e);return;}e.broodPlan=q;e.attackTX=p.x;e.attackTY=p.y;}
   e.broodWarn=Math.max(0,e.broodWarn-dt);if(e.broodWarn===0)launch(e);return;}
  if(e.broodHold>0)return;
  if(e.broodCD<=0&&!active(e)&&n>=R.minRange&&n<=R.range&&!enemies.some(o=>o!==e&&valid(o)&&active(o))){const q=plan(e);if(q){e.broodPlan=q;e.broodWarn=R.warning;e.attackAnim=R.warning;e.attackKind='mire-brood-warn';e.attackTX=p.x;e.attackTY=p.y;GameEvents.emit('enemy:telegraph',e);return;}}
  localMove(e,dt,n,vx,vy);
 }
 function draw(e){if(!valid(e))return;
  if(e.broodWarn>0&&e.broodPlan){c.save();c.strokeStyle='#d2ba77';c.lineWidth=1.5;c.globalAlpha=OrdinaryAim.tracking(e.broodWarn)?.62:.88;c.setLineDash(OrdinaryAim.tracking(e.broodWarn)?[5,4]:[]);
   // Each crawler's actual swept contact spans R.radius on both sides
   // of its fixed route, including the ends. Show that existing width
   // under the centreline; do not extend, move or invent a damage zone.
   c.save();c.scale(1,.72);c.setLineDash([]);c.lineCap='round';c.lineWidth=R.radius*2;c.globalAlpha=OrdinaryAim.tracking(e.broodWarn)?.10:.16;
   c.beginPath();for(const q of e.broodPlan.paths){c.moveTo(X(q.a.x),Y(q.a.y)/.72);c.lineTo(X(q.b.x),Y(q.b.y)/.72);}c.stroke();c.restore();
   for(const q of e.broodPlan.paths){c.beginPath();c.moveTo(X(q.a.x),Y(q.a.y));c.lineTo(X(q.b.x),Y(q.b.y));c.stroke();c.beginPath();c.ellipse(X(q.b.x),Y(q.b.y),R.radius,R.radius*.72,0,0,Math.PI*2);c.stroke();}c.restore();}
  if(e.broodLarvae&&typeof SwampBroodArt!=='undefined')for(const q of e.broodLarvae){if(q.done)continue;const x=X(q.x),y=Y(q.y);if(x<-25||x>W+25||y<-25||y>H+25)continue;const body=SwampBroodArt.larva(q.dir,Math.floor(q.elapsed*11)%4);if(!body)continue;
   c.save();c.globalAlpha=.6;c.fillStyle='#171715';c.beginPath();c.ellipse(x,y,7,3,0,0,Math.PI*2);c.fill();c.globalAlpha=1;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(body,x-11.5,y-22,23,23);c.restore();}
 }
 return Object.freeze({R,plan,tick,move,draw});
})();
